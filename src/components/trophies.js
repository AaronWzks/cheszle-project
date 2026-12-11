/**
 * Metal, colores y nombre del trofeo según la dificultad ("difficulty" de levels.json).
 */
export const TROPHIES = {
  easy: {
    name: 'bronce',
    light: '#f0b27a',
    base: '#cd7f32',
    dark: '#8a4f1c',
    label: 'Trofeo de bronce: nivel fácil superado',
  },
  medium: {
    name: 'plata',
    light: '#ffffff',
    base: '#c0c8d0',
    dark: '#7d8a96',
    label: 'Trofeo de plata: nivel medio superado',
  },
  hard: {
    name: 'oro',
    light: '#fff1b8',
    base: '#f2b63c',
    dark: '#b07a12',
    label: 'Trofeo de oro: nivel difícil superado',
  },
};

/**
 * Devuelve los datos del trofeo de una dificultad (bronce si no se conoce).
 * @param {string} difficulty
 */
export function getTrophy(difficulty) {
  return TROPHIES[difficulty] ?? TROPHIES.easy;
}

/** La ventana tarda 200 ms en aparecer y la celebración del trofeo dura 2 s. */
export const CELEBRATION_MS = 2200;
