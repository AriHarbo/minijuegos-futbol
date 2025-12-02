import { ref, set, get, onValue, update } from 'firebase/database';
import { database } from './firebase';
import { categorias } from '../data/categorias';

// Generar ID único para la sala
export const generarIdSala = () => {
  return Math.random().toString(36).substr(2, 6).toUpperCase();
};

// Generar ID único para el jugador
export const generarIdJugador = () => {
  return Math.random().toString(36).substr(2, 9);
};

// Crear una nueva sala
export const crearSala = async (nombreJugador, puntosParaGanar) => {
  const idSala = generarIdSala();
  const playerId = generarIdJugador();
  
  const salaData = {
    host: playerId,
    config: {
      puntosParaGanar
    },
    estado: "esperando", // esperando, jugando, finalizado
    jugadores: {
      [playerId]: {
        nombre: nombreJugador,
        puntos: 0,
        listo: false
      }
    },
    createdAt: Date.now()
  };

  try {
    await set(ref(database, `salas/${idSala}`), salaData);
    return { idSala, playerId };
  } catch (error) {
    console.error('Error al crear sala:', error);
    throw error;
  }
};

// Unirse a una sala existente
export const unirseASala = async (idSala, nombreJugador) => {
  try {
    const salaRef = ref(database, `salas/${idSala}`);
    const snapshot = await get(salaRef);
    
    if (!snapshot.exists()) {
      throw new Error('La sala no existe');
    }

    const sala = snapshot.val();
    
    // Verificar que no haya más de 2 jugadores
    const cantidadJugadores = Object.keys(sala.jugadores || {}).length;
    if (cantidadJugadores >= 2) {
      throw new Error('La sala está llena');
    }

    const playerId = generarIdJugador();
    
    // Agregar el nuevo jugador
    await update(ref(database, `salas/${idSala}/jugadores/${playerId}`), {
      nombre: nombreJugador,
      puntos: 0,
      listo: false
    });

    return playerId;
  } catch (error) {
    console.error('Error al unirse a sala:', error);
    throw error;
  }
};

// Escuchar cambios en la sala
export const escucharSala = (idSala, callback) => {
  const salaRef = ref(database, `salas/${idSala}`);
  return onValue(salaRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val());
    } else {
      callback(null);
    }
  });
};

// Iniciar el juego (asignar categorías)
export const iniciarJuego = async (idSala) => {
  try {
    const salaRef = ref(database, `salas/${idSala}`);
    const snapshot = await get(salaRef);
    
    if (!snapshot.exists()) {
      throw new Error('La sala no existe');
    }

    const sala = snapshot.val();
    const jugadoresIds = Object.keys(sala.jugadores);

    if (jugadoresIds.length !== 2) {
      throw new Error('Se necesitan 2 jugadores para iniciar');
    }

    // Elegir 2 categorías random diferentes
    const categoriasDisponibles = [...categorias];
    const cat1Index = Math.floor(Math.random() * categoriasDisponibles.length);
    const cat1 = categoriasDisponibles[cat1Index];
    
    categoriasDisponibles.splice(cat1Index, 1);
    const cat2Index = Math.floor(Math.random() * categoriasDisponibles.length);
    const cat2 = categoriasDisponibles[cat2Index];

    // Actualizar el estado de la sala
    await update(ref(database, `salas/${idSala}`), {
      estado: 'jugando',
      categoriasUsadas: [cat1.id, cat2.id],
      rondaActual: {
        numero: 1,
        categorias: {
          [jugadoresIds[0]]: cat1.id,
          [jugadoresIds[1]]: cat2.id
        },
        modoArriesgar: false,
        procesando: false,
        mostrandoResultados: false,
        respuestas: {}
      }
    });

    return true;
  } catch (error) {
    console.error('Error al iniciar juego:', error);
    throw error;
  }
};

// Marcar que un jugador quiere arriesgar (activar modo arriesgar)
export const activarModoArriesgar = async (idSala, playerId) => {
  try {
    await update(ref(database, `salas/${idSala}/rondaActual`), {
      modoArriesgar: true,
      quienActivo: playerId
    });
  } catch (error) {
    console.error('Error al activar modo arriesgar:', error);
    throw error;
  }
};

// Enviar respuesta del jugador
export const enviarRespuesta = async (idSala, playerId, respuesta) => {
  try {
    await update(ref(database, `salas/${idSala}/rondaActual/respuestas/${playerId}`), {
      texto: respuesta,
      listo: true
    });
  } catch (error) {
    console.error('Error al enviar respuesta:', error);
    throw error;
  }
};

// Verificar si ambos están listos y procesar resultados
export const verificarYProcesarRonda = async (idSala) => {
  try {
    const salaRef = ref(database, `salas/${idSala}`);
    const snapshot = await get(salaRef);
    
    if (!snapshot.exists()) {
      throw new Error('La sala no existe');
    }

    const sala = snapshot.val();
    const respuestas = sala.rondaActual.respuestas || {};
    const jugadoresIds = Object.keys(sala.jugadores);

    // Verificar que ambos estén listos
    const ambosListos = jugadoresIds.every(id => respuestas[id]?.listo);
    
    if (!ambosListos) {
      return false;
    }

    // Marcar que se están procesando resultados
    await update(ref(database, `salas/${idSala}/rondaActual`), {
      procesando: true
    });

    // Pequeña pausa para que se vea el feedback
    await new Promise(resolve => setTimeout(resolve, 500));

    // Verificar respuestas y actualizar puntos
    const resultados = {};
    
    for (const jugadorId of jugadoresIds) {
      const miCategoria = categorias.find(
        c => c.id === sala.rondaActual.categorias[jugadorId]
      );
      
      const respuestaJugador = respuestas[jugadorId].texto;
      const esCorrecta = miCategoria.nombre.toLowerCase().trim() === respuestaJugador.toLowerCase().trim();
      
      resultados[jugadorId] = {
        correcto: esCorrecta,
        categoria: miCategoria.nombre
      };

      if (esCorrecta) {
        const puntosActuales = sala.jugadores[jugadorId].puntos;
        const nuevosPuntos = puntosActuales + 1;
        
        await update(ref(database, `salas/${idSala}/jugadores/${jugadorId}`), {
          puntos: nuevosPuntos
        });

        // Verificar si ganó
        if (nuevosPuntos >= sala.config.puntosParaGanar) {
          await update(ref(database, `salas/${idSala}`), {
            estado: 'finalizado',
            ganador: jugadorId,
            resultadosRonda: resultados
          });
          return true;
        }
      }
    }

    // Guardar resultados temporalmente para mostrarlos
    await update(ref(database, `salas/${idSala}/rondaActual`), {
      resultadosRonda: resultados,
      mostrandoResultados: true
    });

    // Esperar 3 segundos para mostrar resultados
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Iniciar nueva ronda
    await nuevaRonda(idSala, sala);

    return true;
  } catch (error) {
    console.error('Error al procesar ronda:', error);
    throw error;
  }
};

// Iniciar nueva ronda
// Iniciar nueva ronda
const nuevaRonda = async (idSala, sala) => {
  const jugadoresIds = Object.keys(sala.jugadores);
  
  // Marcar que se está cargando nueva ronda
  await update(ref(database, `salas/${idSala}/rondaActual`), {
    cargandoNuevaRonda: true
  });
  
  // Obtener categorías ya usadas
  const categoriasUsadas = sala.categoriasUsadas || [];
  
  // Filtrar categorías disponibles
  let categoriasDisponibles = categorias.filter(
    cat => !categoriasUsadas.includes(cat.id)
  );
  
  // Si quedan menos de 2 categorías, reiniciar el pool
  let nuevasCategoriasUsadas = [...categoriasUsadas];
  if (categoriasDisponibles.length < 2) {
    categoriasDisponibles = [...categorias];
    nuevasCategoriasUsadas = [];
  }
  
  // Elegir 2 categorías random diferentes
  const cat1Index = Math.floor(Math.random() * categoriasDisponibles.length);
  const cat1 = categoriasDisponibles[cat1Index];
  
  categoriasDisponibles.splice(cat1Index, 1);
  const cat2Index = Math.floor(Math.random() * categoriasDisponibles.length);
  const cat2 = categoriasDisponibles[cat2Index];

  // Actualizar categorías usadas
  nuevasCategoriasUsadas.push(cat1.id, cat2.id);

  // Actualizar TODO de una vez
  await update(ref(database, `salas/${idSala}`), {
    rondaActual: {
      numero: (sala.rondaActual?.numero || 0) + 1,
      categorias: {
        [jugadoresIds[0]]: cat1.id,
        [jugadoresIds[1]]: cat2.id
      },
      modoArriesgar: false,
      procesando: false,
      mostrandoResultados: false,
      cargandoNuevaRonda: false,
      respuestas: {}
    },
    categoriasUsadas: nuevasCategoriasUsadas
  });
};