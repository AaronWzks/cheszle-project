import { createContext, useContext, useReducer, useState } from 'react';
import { loadProgress } from '../services/storage';
import { gameReducer, createInitialState } from './gameReducer';

const GameContext = createContext(null);

/**
 * Pone el estado de la partida a disposición de toda la app.
 * @param {{ children: import('react').ReactNode, initial?: object }} props
 * `initial` permite arrancar con una partida concreta (por ejemplo, en tests).
 */
export function GameProvider({ children, initial }) {
  const [state, dispatch] = useReducer(gameReducer, initial, createInitialState);
  // Las preferencias se comparten con el tablero sin cambiar la partida ni el turno de la IA.
  const [settings, setSettings] = useState(() => loadProgress().settings);

  return (
    <GameContext.Provider value={{ state, dispatch, settings, setSettings }}>
      {children}
    </GameContext.Provider>
  );
}

/** @returns {{ state: object, dispatch: functio, settings: object, setSettings: function  }} */
// eslint-disable-next-line react-refresh/only-export-components
export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame debe usarse dentro de <GameProvider>');
  return context;
}
