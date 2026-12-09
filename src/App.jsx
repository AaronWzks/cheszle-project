import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import Menu from './pages/Menu';
import LevelSelect from './pages/LevelSelect';
import Game from './pages/Game';
import Settings from './pages/Settings';
import { useEffect } from 'react';
import { loadProgress } from './services/storage';

export default function App() {
  useEffect(function () {
    const settings = loadProgress().settings;
    document.body.classList.toggle('sin-animaciones', !settings.animations);

    return function () {
      document.body.classList.remove('sin-animaciones');
    };
  }, []);
  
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
        {/* 4.B3: cualquier otra URL lleva al menú */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
