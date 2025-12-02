import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { escucharSala, activarModoArriesgar, enviarRespuesta, verificarYProcesarRonda } from '../services/gameService';
import { categorias } from '../data/categorias';

export default function GameEntraNoEntra() {
  const { idSala } = useParams();
  const navigate = useNavigate();
  const [sala, setSala] = useState(null);
  const [playerId, setPlayerId] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [categoriasFiltradas, setCategoriasFiltradas] = useState([]);
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
  const [miRespuestaEnviada, setMiRespuestaEnviada] = useState(false);
  const [mostrarPantallaCarga, setMostrarPantallaCarga] = useState(false);

  useEffect(() => {
  const id = localStorage.getItem('playerId');
  if (!id) {
    navigate('/');
    return;
  }
  setPlayerId(id);

  const unsubscribe = escucharSala(idSala, async (salaData) => {
    if (!salaData) {
      navigate('/');
      return;
    }
    
    // Detectar cuando se empiezan a mostrar resultados
    if (salaData.rondaActual?.mostrandoResultados && !sala?.rondaActual?.mostrandoResultados) {
      setMostrarPantallaCarga(true);
      // Esperar 4 segundos y luego ocultar la pantalla de carga
      setTimeout(() => {
        setMostrarPantallaCarga(false);
      }, 4000);
    }
    
    setSala(salaData);
    
    // Resetear estado cuando empieza nueva ronda
    if (salaData.rondaActual && !salaData.rondaActual.modoArriesgar) {
      setMiRespuestaEnviada(false);
      setBusqueda('');
    }

    // Verificar si ambos están listos para procesar
    const respuestas = salaData.rondaActual?.respuestas || {};
    const jugadoresIds = Object.keys(salaData.jugadores);
    const ambosListos = jugadoresIds.every(jId => respuestas[jId]?.listo);
    
    if (ambosListos && salaData.rondaActual?.modoArriesgar && !salaData.rondaActual?.procesando) {
      // Procesar resultados
      await verificarYProcesarRonda(idSala);
    }
  });

  return () => unsubscribe();
}, [idSala, navigate, sala]);

    useEffect(() => {
    if (busqueda.trim()) {
      const filtradas = categorias.filter(cat =>
        cat.nombre.toLowerCase().includes(busqueda.toLowerCase())
      );
      setCategoriasFiltradas(filtradas);
      // Solo mostrar sugerencias si hay más de 1 resultado
      setMostrarSugerencias(filtradas.length > 1);
    } else {
      setCategoriasFiltradas([]);
      setMostrarSugerencias(false);
    }
  }, [busqueda]);

  if (!sala || !sala.rondaActual) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 to-blue-600 flex items-center justify-center">
      <div className="text-white text-2xl">Cargando juego...</div>
    </div>
  );
}

  

  const jugadores = Object.entries(sala.jugadores);
  const miInfo = sala.jugadores[playerId];
  const [rivalId] = jugadores.find(([id]) => id !== playerId) || [];
  const rivalInfo = sala.jugadores[rivalId];

  // Cada jugador ve la categoría del RIVAL
  const categoriaQueVeo = sala.rondaActual.categorias[rivalId];
  const categoriaObj = categorias.find(c => c.id === categoriaQueVeo);

  const modoArriesgar = sala.rondaActual.modoArriesgar;
  const respuestas = sala.rondaActual.respuestas || {};
  const rivalListo = respuestas[rivalId]?.listo || false;
  const mostrandoResultados = sala.rondaActual.mostrandoResultados;
  const resultadosRonda = sala.rondaActual.resultadosRonda;

  const handleActivarArriesgar = async () => {
    try {
      await activarModoArriesgar(idSala, playerId);
    } catch (error) {
      console.error(error);
    }
  };

  const handleEnviarRespuesta = async () => {
    if (!busqueda.trim()) return;
    
    try {
      await enviarRespuesta(idSala, playerId, busqueda);
      setMiRespuestaEnviada(true);
      setMostrarSugerencias(false);
    } catch (error) {
      console.error(error);
    }
  };

  const seleccionarCategoria = (categoria) => {
    setBusqueda(categoria.nombre);
    setMostrarSugerencias(false);
    setCategoriasFiltradas([]); // Limpiar las categorías filtradas
  };
  // Si el juego terminó
  if (sala.estado === 'finalizado') {
    const gane = sala.ganador === playerId;
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center p-8">
        <div className="bg-white rounded-2xl shadow-2xl p-12 max-w-2xl text-center">
          <div className="text-8xl mb-6">{gane ? '🏆' : '😢'}</div>
          <h1 className="text-5xl font-bold mb-4">
            {gane ? '¡GANASTE!' : 'Perdiste'}
          </h1>
          <p className="text-2xl text-gray-700 mb-8">
            {gane ? `¡Felicitaciones ${miInfo.nombre}!` : `Ganó ${rivalInfo.nombre}`}
          </p>
          
          <div className="bg-gray-100 rounded-xl p-6 mb-8">
            <h3 className="text-xl font-bold mb-4">Resultado Final</h3>
            <div className="flex justify-around">
              <div>
                <p className="text-gray-600">{miInfo.nombre}</p>
                <p className="text-4xl font-bold text-green-600">{miInfo.puntos}</p>
              </div>
              <div className="text-3xl">-</div>
              <div>
                <p className="text-gray-600">{rivalInfo.nombre}</p>
                <p className="text-4xl font-bold text-blue-600">{rivalInfo.puntos}</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('/')}
            className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-4 rounded-xl font-bold text-xl hover:from-green-600 hover:to-emerald-700"
          >
            🏠 Volver al Inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 to-blue-600 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Marcador */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6">
          <div className="flex justify-between items-center">
            <div className="text-center flex-1">
              <p className="text-gray-600 font-semibold">{miInfo.nombre}</p>
              <p className="text-5xl font-bold text-green-600">{miInfo.puntos}</p>
              {miRespuestaEnviada && modoArriesgar && (
                <p className="text-sm text-green-600 mt-2">✅ Listo</p>
              )}
            </div>
            
            <div className="text-3xl font-bold text-gray-400">VS</div>
            
            <div className="text-center flex-1">
              <p className="text-gray-600 font-semibold">{rivalInfo.nombre}</p>
              <p className="text-5xl font-bold text-blue-600">{rivalInfo.puntos}</p>
              {rivalListo && modoArriesgar && (
                <p className="text-sm text-blue-600 mt-2">✅ Listo</p>
              )}
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-500">
              Primero en llegar a {sala.config.puntosParaGanar} puntos | Ronda {sala.rondaActual.numero}
            </p>
          </div>
        </div>

        {/* Mostrar resultados de la ronda */}
        {mostrandoResultados && resultadosRonda && (
          <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6 animate-pulse">
            <h2 className="text-2xl font-bold text-center mb-6">📊 Resultados de la Ronda</h2>
            <div className="grid grid-cols-2 gap-6">
              <div className={`p-6 rounded-xl text-center ${resultadosRonda[playerId]?.correcto ? 'bg-green-100 border-2 border-green-500' : 'bg-red-100 border-2 border-red-500'}`}>
                <p className="font-bold text-lg mb-2">{miInfo.nombre}</p>
                <p className="text-3xl mb-2">{resultadosRonda[playerId]?.correcto ? '✅' : '❌'}</p>
                <p className="text-sm text-gray-700">
                  Tu categoría: <strong>{resultadosRonda[playerId]?.categoria}</strong>
                </p>
              </div>
              <div className={`p-6 rounded-xl text-center ${resultadosRonda[rivalId]?.correcto ? 'bg-green-100 border-2 border-green-500' : 'bg-red-100 border-2 border-red-500'}`}>
                <p className="font-bold text-lg mb-2">{rivalInfo.nombre}</p>
                <p className="text-3xl mb-2">{resultadosRonda[rivalId]?.correcto ? '✅' : '❌'}</p>
                <p className="text-sm text-gray-700">
                  Su categoría: <strong>{resultadosRonda[rivalId]?.categoria}</strong>
                </p>
              </div>
            </div>
            <p className="text-center text-gray-600 mt-4 font-semibold">
              Nueva ronda en un momento...
            </p>
          </div>
        )}

        {/* Categoría del rival */}
        {!mostrandoResultados && (
          <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-center mb-4 text-gray-700">
              La categoría de <span className="text-blue-600">{rivalInfo.nombre}</span> es:
            </h2>
            <div className="bg-gradient-to-r from-blue-500 to-cyan-600 rounded-xl p-6">
              <p className="text-3xl md:text-5xl font-bold text-center text-white">
                {categoriaObj?.nombre || 'Cargando...'}
              </p>
            </div>
            <p className="text-center text-gray-600 mt-4 text-sm md:text-base">
              💡 Preguntale por jugadores para adivinar tu categoría
            </p>
          </div>
        )}

        {/* Interfaz de juego */}
        {!mostrandoResultados && (
          <div className="bg-white rounded-2xl shadow-2xl p-6">
            {!modoArriesgar ? (
              // Botón para activar modo arriesgar
              <div className="text-center">
                <h3 className="text-xl font-bold mb-4">
                  ¿Ya están listos para arriesgar?
                </h3>
                <p className="text-gray-600 mb-6">
                  Cuando estén listos, uno de los dos presione el botón.
                </p>
                <button
                  onClick={handleActivarArriesgar}
                  className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-8 py-4 rounded-xl font-bold text-xl hover:from-orange-600 hover:to-red-700 shadow-lg"
                >
                  🎯 Arriesgar
                </button>
              </div>
            ) : (
              // Modo arriesgar activado
              <>
                <h3 className="text-xl font-bold mb-4 text-center">
                  🎯 ¡Elegi una categoria!
                </h3>
                
                {miRespuestaEnviada ? (
                  <div className="bg-green-100 border-2 border-green-400 rounded-xl p-6 text-center">
                    <p className="text-green-800 font-semibold text-lg mb-2">
                      ✅ Tu respuesta fue enviada
                    </p>
                    {!rivalListo ? (
                      <p className="text-gray-700">
                        Esperando a que <strong>{rivalInfo.nombre}</strong> termine...
                      </p>
                    ) : (
                      <p className="text-green-600 font-bold">
                        ¡{rivalInfo.nombre} también terminó! Calculando resultados...
                      </p>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="relative mb-4">
                        <input
                          type="text"
                          value={busqueda}
                          onChange={(e) => setBusqueda(e.target.value)}
                          placeholder="Escribí el nombre de tu categoría..."
                          className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none text-lg"
                        />
                        
                        {/* Sugerencias */}
                        {mostrarSugerencias && categoriasFiltradas.length > 0 && (
                          <div className="absolute z-10 w-full bg-white border-2 border-gray-300 rounded-lg mt-1 max-h-60 overflow-y-auto shadow-xl">
                            {categoriasFiltradas.map((cat) => (
                              <div
                                key={cat.id}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  seleccionarCategoria(cat);
                                }}
                                className="w-full text-left p-3 hover:bg-green-100 transition cursor-pointer"
                              >
                                {cat.nombre}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    <button
                      onClick={handleEnviarRespuesta}
                      disabled={!busqueda.trim()}
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-lg font-bold text-lg hover:from-green-600 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition shadow-lg"
                    >
                      ✅ Listo!
                    </button>

                    <p className="text-sm text-gray-600 mt-4 text-center">
                      💡 Escribí tu respuesta y apreta "Listo". Cuando ambos terminen se mostrarán los resultados.
                    </p>
                  </>
                )}
              </>
            )}
          </div>
        )}

        {/* Botón salir */}
        <button
          onClick={() => navigate('/')}
          className="w-full mt-6 py-3 bg-white/20 backdrop-blur text-white rounded-xl font-bold hover:bg-white/30 transition"
        >
          🚪 Salir del juego
        </button>
      </div>
    </div>
  );
}