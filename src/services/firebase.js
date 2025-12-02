import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyA-FcOMcUDiNOHQdY3WP_ANuVglXhk8L2s",
  authDomain: "minijuegos-futbol.firebaseapp.com",
  databaseURL: "https://minijuegos-futbol-default-rtdb.firebaseio.com/",
  projectId: "minijuegos-futbol",
  storageBucket: "minijuegos-futbol.firebasestorage.app",
  messagingSenderId: "822229285220",
  appId: "1:822229285220:web:ef38d748238a3be7fea271"
};


// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar Realtime Database
export const database = getDatabase(app);