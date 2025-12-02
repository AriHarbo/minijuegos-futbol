import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CreateRoomModal from './CreateRoomModal';
import { crearSala, unirseASala } from '../services/gameService';

export default function Home() {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const minijuegos = [
    {
      id: 1,
      nombre: "¿Entra o No Entra?",
      descripcion: "Adiviná la categoría de tu rival preguntando por jugadores",
      color: "from-green-500 to-emerald-600",
      disponible: true
    },
    {
      id: 2,
      nombre: "Adivina el Jugador",
      descripcion: "Descubrí quién es el jugador con pistas",
      color: "from-blue-500 to-cyan-600",
      disponible: false
    },
    {
      id: 3,
      nombre: "Impostor Futbolero",
      descripcion: "Encontrá al impostor entre los jugadores",
      color: "from-purple-500 to-pink-600",
      disponible: false
    }
  ];

  const handleJugar = (juego) => {
    if (juego.disponible) {
      setModalAbierto(true);
      setError('');
    }
  };

  const handleCrearSala = async (nombreJugador, puntosParaGanar) => {
    try {
      const { idSala, playerId } = await crearSala(nombreJugador, puntosParaGanar);
      
      // Guardar datos en localStorage
      localStorage.setItem('playerId', playerId);
      localStorage.setItem('playerName', nombreJugador);
      
      // Navegar a la sala
      navigate(`/sala/${idSala}`);
    } catch (error) {
      setError('Error al crear la sala. Intentá de nuevo.');
      console.error(error);
    }
  };

  const handleUnirseASala = async (codigoSala, nombreJugador) => {
    try {
      const playerId = await unirseASala(codigoSala, nombreJugador);
      
      // Guardar datos en localStorage
      localStorage.setItem('playerId', playerId);
      localStorage.setItem('playerName', nombreJugador);
      
      // Navegar a la sala
      navigate(`/sala/${codigoSala}`);
    } catch (error) {
      if (error.message === 'La sala no existe') {
        setError('Ese código de sala no existe.');
      } else if (error.message === 'La sala está llena') {
        setError('La sala está llena (máximo 2 jugadores).');
      } else {
        setError('Error al unirse. Intentá de nuevo.');
      }
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-white mb-4">
            ⚽ Minijuegos Futboleros
          </h1>
          <p className="text-xl text-gray-300">
            Jugá online con tus amigos y demostrá quién sabe más de fútbol
          </p>
        </div>

        {/* Grid de minijuegos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {minijuegos.map((juego) => (
            <div
              key={juego.id}
              className="bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-3xl"
            >
              {/* Header de la card */}
              <div className={`bg-gradient-to-r ${juego.color} p-6 text-white`}>
                <h2 className="text-2xl font-bold mb-2">{juego.nombre}</h2>
                <p className="text-sm opacity-90">{juego.descripcion}</p>
              </div>

              {/* Body de la card */}
              <div className="p-6">
                <button
                  onClick={() => handleJugar(juego)}
                  disabled={!juego.disponible}
                  className={`w-full py-3 rounded-lg font-bold text-white transition-all duration-300 ${
                    juego.disponible
                      ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl'
                      : 'bg-gray-400 cursor-not-allowed'
                  }`}
                >
                  {juego.disponible ? '🎮 Jugar' : '🔒 Próximamente'}
                </button>

                {juego.disponible && (
                  <div className="mt-4 text-center">
                    <p className="text-sm text-gray-600">
                      👥 Modo: 1 vs 1
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer con info */}
        <div className="mt-16 text-center">
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 inline-block">
            <p className="text-white text-lg mb-2">
              💡 <strong>Cómo funciona:</strong>
            </p>
            <p className="text-gray-300">
              Creá una sala, compartí el link con tu amigo y empezá a jugar
            </p>
          </div>
        </div>
      </div>

      {/* Modal */}
      <CreateRoomModal
        isOpen={modalAbierto}
        onClose={() => {
          setModalAbierto(false);
          setError('');
        }}
        onCreateRoom={handleCrearSala}
        onJoinRoom={handleUnirseASala}
        error={error}
      />
    </div>
  );
}