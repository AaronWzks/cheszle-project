/**
 * Progreso del jugador, independiente del estado de una partida.
 * @typedef {object} Progress
 * @property {string[]} unlocked Identificadores de los niveles desbloqueados.
 * @property {string[]} completed Identificadores de los niveles superados.
 * @property {{ sound: boolean, hints: boolean, animations: boolean }} settings Ajustes del jugador.
 */

const STORAGE_KEY = 'chess-progress-v1';

/**
 * Crea un progreso inicial con arrays y ajustes independientes.
 * @returns {Progress}
 */
function createDefaultProgress() {
  return {
    unlocked: ['easy-1'],
    completed: [],
    settings: {
      sound: true,
      hints: true,
      animations: true,
    },
  };
}

/**
 * Carga el progreso guardado y completa los campos que falten.
 * @returns {Progress} Progreso guardado o inicial si la lectura falla.
 */
export function loadProgress() {
  const defaultProgress = createDefaultProgress();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (raw === null) {
      return defaultProgress;
    }

    const savedProgress = JSON.parse(raw);

    return {
      ...defaultProgress,
      ...savedProgress,
      settings: {
        ...defaultProgress.settings,
        ...savedProgress.settings,
      },
    };
  } catch {
    return defaultProgress;
  }
}

/**
 * Guarda el progreso como JSON. Un fallo no interrumpe el juego.
 * @param {Progress} progress
 * @returns {void}
 */
export function saveProgress(progress) {
  try {
    const raw = JSON.stringify(progress);
    localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // El juego puede continuar aunque no se pueda guardar el progreso.
  }
}

/**
 * Borra el progreso guardado; si tiene éxito, la siguiente carga devolverá el inicial.
 * @returns {void}
 */
export function resetProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Un fallo al borrar el progreso no interrumpe el juego.
  }
}