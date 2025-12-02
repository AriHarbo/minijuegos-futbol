import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import WaitingRoom from './components/WaitingRoom';
import GameEntraNoEntra from './components/GameEntraNoEntra';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sala/:idSala" element={<WaitingRoom />} />
          <Route path="/juego/:idSala" element={<GameEntraNoEntra />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;