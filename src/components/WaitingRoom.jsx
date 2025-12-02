import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { escucharSala, iniciarJuego } from '../services/gameService';

export default function WaitingRoom() {
  const { idSala } = useParams();
  const navigate = useNavigate();
  const [sala, setSala] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const [playerId, setPlayerId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Obtener el ID del jugador desde localStorage
    const id = localStorage.getItem('playerId');
    if (!id) {
      navigate('/');
      return;
    }
    setPlayerId(id);

    // Escuchar cambios en la sala
    const unsubscribe = escucharSala(idSala, (salaData) => {
      if (!salaData) {
        setError('La sala no existe');
        return;
      }
      setSala(salaData);

      // Si el juego ya empezó, ir a la pantalla de juego
      if (salaData.estado === 'jugando') {
        navigate(`/juego/${idSala}`);
      }
    });

    return () => unsubscribe();
  }, [idSala, navigate]);

  const copiarLink = () => {
    const link = `${window.location.origin}/sala/${idSala}`;
    navigator.clipboard.writeText(link);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const handleIniciarJuego = async () => {
    try {
      await iniciarJuego(idSala);
    } catch (error) {
      setError(error.message);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center p-8">
        <div className="bg-white rounded-2xl p-8 max-w-md text-center">
          <h2 className="text-3xl font-bold text-red-600 mb-4">❌ Error</h2>
          <p className="text-gray-700 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="bg-red-500 text-white px-6 py-3 rounded-lg font-bold hover:bg-red-600"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  if (!sala) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
        <div className="text-white text-2xl">Cargando...</div>
      </div>
    );
  }

  const jugadores = Object.entries(sala.jugadores || {});
  const esHost = sala.host === playerId;
  const hayDosJugadores = jugadores.length === 2;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 to-emerald-600 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">
            ⚽ Sala de Espera
          </h1>
          <p className="text-xl text-white/80">¿Entra o No Entra?</p>
        </div>

        {/* Código de sala */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          <h2 className="text-2xl font-bold text-center mb-4">Código de Sala</h2>
          <div className="flex items-center gap-4">
            <div className="flex-1 bg-gray-100 rounded-lg p-4 text-center">
              <p className="text-4xl font-bold text-green-600 tracking-wider">
                {idSala}
              </p>
            </div>
            <button
              onClick={copiarLink}
              className="bg-green-500 text-white px-6 py-4 rounded-lg font-bold hover:bg-green-600 transition"
            >
              {copiado ? '✓ Copiado' : '📋 Copiar Link'}
            </button>
          </div>
          <p className="text-center text-gray-600 mt-4">
            Compartí este código o link con tu amigo
          </p>
        </div>

        {/* Jugadores */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          <h2 className="text-2xl font-bold text-center mb-6">
            Jugadores ({jugadores.length}/2)
          </h2>
          
          <div className="grid grid-cols-2 gap-6">
            {jugadores.map(([id, jugador], index) => (
              <div
                key={id}
                className="bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl p-6 text-center"
              >
                <div className="text-4xl mb-2">
                  {index === 0 ? '👤' : '👥'}
                </div>
                <p className="text-xl font-bold text-gray-800">{jugador.nombre}</p>
                {id === playerId && (
                  <p className="text-sm text-green-600 mt-2 font-semibold">(Vos)</p>
                )}
                {id === sala.host && (
                  <p className="text-sm text-blue-600 mt-1">👑 Host</p>
                )}
              </div>
            ))}

            {/* Slot vacío */}
            {jugadores.length < 2 && (
              <div className="bg-gray-100 rounded-xl p-6 text-center border-2 border-dashed border-gray-300">
                <div className="text-4xl mb-2 opacity-50">⏳</div>
                <p className="text-gray-500">Esperando jugador...</p>
              </div>
            )}
          </div>
        </div>

        {/* Configuración del juego */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          <h3 className="text-xl font-bold mb-4">⚙️ Configuración</h3>
          <div className="flex items-center justify-between">
            <span className="text-gray-700">Puntos para ganar:</span>
            <span className="text-2xl font-bold text-green-600">
              {sala.config.puntosParaGanar}
            </span>
          </div>
        </div>

        {/* Botón de iniciar */}
        {esHost ? (
          <button
            onClick={handleIniciarJuego}
            disabled={!hayDosJugadores}
            className={`w-full py-4 rounded-xl font-bold text-xl transition shadow-lg ${
              hayDosJugadores
                ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700'
                : 'bg-gray-400 text-gray-200 cursor-not-allowed'
            }`}
          >
            {hayDosJugadores ? '🎮 Iniciar Juego' : '⏳ Esperando al otro jugador...'}
          </button>
        ) : (
          <div className="bg-blue-100 border-2 border-blue-400 rounded-xl p-4 text-center">
            <p className="text-blue-800 font-semibold">
              ⏳ Esperando a que el host inicie el juego...
            </p>
          </div>
        )}

        {/* Botón volver */}
        <button
          onClick={() => navigate('/')}
          className="w-full mt-4 py-3 bg-white text-gray-700 rounded-xl font-bold hover:bg-gray-100 transition"
        >
          ← Volver al inicio
        </button>
      </div>
    </div>
  );
}