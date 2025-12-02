import { useState } from 'react';

export default function CreateRoomModal({ isOpen, onClose, onCreateRoom, onJoinRoom, error }) {
  const [modo, setModo] = useState('crear'); // 'crear' o 'unirse'
  const [nombreJugador, setNombreJugador] = useState('');
  const [puntosParaGanar, setPuntosParaGanar] = useState(5);
  const [codigoSala, setCodigoSala] = useState('');

  if (!isOpen) return null;

  const handleCrearSala = () => {
    if (nombreJugador.trim()) {
      onCreateRoom(nombreJugador, puntosParaGanar);
    }
  };

  const handleUnirse = () => {
    if (nombreJugador.trim() && codigoSala.trim()) {
      onJoinRoom(codigoSala, nombreJugador);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-white">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">⚽ ¿Entra o No Entra?</h2>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center transition"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          <button
            onClick={() => setModo('crear')}
            className={`flex-1 py-4 font-semibold transition ${
              modo === 'crear'
                ? 'bg-green-50 text-green-600 border-b-2 border-green-600'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            🎮 Crear Sala
          </button>
          <button
            onClick={() => setModo('unirse')}
            className={`flex-1 py-4 font-semibold transition ${
              modo === 'unirse'
                ? 'bg-green-50 text-green-600 border-b-2 border-green-600'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            🚪 Unirse a Sala
          </button>
        </div>

        {/* Contenido */}
        <div className="p-6">
          {/* Input de nombre (común para ambos) */}
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">
              Tu nombre
            </label>
            <input
              type="text"
              value={nombreJugador}
              onChange={(e) => setNombreJugador(e.target.value)}
              placeholder="Ej: Lionel"
              className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none transition"
              maxLength={20}
            />
          </div>

          {modo === 'crear' ? (
            // Modo: Crear Sala
            <>
              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">
                  Puntos para ganar
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[3, 5, 7, 10].map((puntos) => (
                    <button
                      key={puntos}
                      onClick={() => setPuntosParaGanar(puntos)}
                      className={`py-3 rounded-lg font-bold transition ${
                        puntosParaGanar === puntos
                          ? 'bg-green-500 text-white shadow-lg'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {puntos}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleCrearSala}
                disabled={!nombreJugador.trim()}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-lg font-bold text-lg hover:from-green-600 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition shadow-lg"
              >
                Crear Sala
              </button>
            </>
          ) : (
            // Modo: Unirse a Sala
            <>
              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">
                  Código de sala
                </label>
                <input
                  type="text"
                  value={codigoSala}
                  onChange={(e) => setCodigoSala(e.target.value.toUpperCase())}
                  placeholder="Ej: ABC123"
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none transition text-center text-2xl font-bold tracking-wider"
                  maxLength={6}
                />
              </div>

              <button
                onClick={handleUnirse}
                disabled={!nombreJugador.trim() || !codigoSala.trim()}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white py-4 rounded-lg font-bold text-lg hover:from-blue-600 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition shadow-lg"
              >
                Unirse
              </button>
            </>
          )}
          {/* Mostrar errores */}
            {error && (
            <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                {error}
            </div>
            )}
        </div>
      </div>
    </div>
  );
}