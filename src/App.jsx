import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Menu from './pages/Menu';
import LevelSelect from './pages/LevelSelect';
import Game from './pages/Game';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta principal (Home) */}
        <Route path="/" element={<Menu />} />
        
        {/* Resto de pantallas */}
        <Route path="/levels" element={<LevelSelect />} />
        <Route path="/game" element={<Game />} />
        {/* 2.C4: partida de un nivel concreto. ":id" es una parte variable de la URL */}
        <Route path="/play/:id" element={<Game />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </BrowserRouter>
  );
}