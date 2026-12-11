/**
 * Metal, colores y nombre del trofeo según la dificultad ("difficulty" de levels.json).
 */
export const TROPHIES = {
  easy: {
    name: 'bronce',
    light: '#f0b27a',
    base: '#cd7f32',
    dark: '#8a4f1c',
    label: 'Trofeo de bronce: niveles fáciles completados',
  },
  medium: {
    name: 'plata',
    light: '#ffffff',
    base: '#c0c8d0',
    dark: '#7d8a96',
    label: 'Trofeo de plata: niveles medios completados',
  },
  hard: {
    name: 'oro',
    light: '#fff1b8',
    base: '#f2b63c',
    dark: '#b07a12',
    label: 'Trofeo de oro: niveles difíciles completados',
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

/**
 * ¿Es este nivel el último de su grupo de dificultad (fácil, medio o difícil)?
 * El trofeo solo se gana al superar ese nivel. Se sigue el orden de levels.json.
 * @param {Array<{ id: string, difficulty: string }>} levels Catálogo de niveles.
 * @param {string} levelId
 * @returns {boolean}
 */
export function isLastLevelOfGroup(levels, levelId) {
  const level = levels.find((candidate) => candidate.id === levelId);

  if (!level) {
    return false;
  }

  const group = levels.filter((candidate) => candidate.difficulty === level.difficulty);

  return group[group.length - 1].id === levelId;
}
