/**
 * Progreso del jugador, independiente del estado de una partida.
 * @typedef {object} Progress
 * @property {string[]} unlocked Identificadores de los niveles desbloqueados.
 * @property {string[]} completed Identificadores de los niveles superados.
 * @property {Record<string, number>} crowns Mejor número de coronas por nivel.
 * @property {{ sound: boolean, music: boolean, hints: boolean, animations: boolean }} settings Ajustes del jugador.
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
    crowns: {},
    settings: {
      sound: true,
      music: true,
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

    if (
      savedProgress === null ||
      typeof savedProgress !== 'object' ||
      Array.isArray(savedProgress)
    ) {
      return defaultProgress;
    }

    const completed = Array.isArray(savedProgress.completed)
      ? savedProgress.completed
      : defaultProgress.completed;

    const unlocked = Array.isArray(savedProgress.unlocked)
      ? savedProgress.unlocked
      : defaultProgress.unlocked;

    const savedCrowns = savedProgress.crowns ?? {};

    const crowns = Object.fromEntries(
      completed.map((levelId) => {
        const value = savedCrowns[levelId];

        const validCrowns = Number.isInteger(value) && value >= 1 && value <= 3;

        return [levelId, validCrowns ? value : 1];
      }),
    );

    return {
      ...defaultProgress,
      ...savedProgress,
      unlocked,
      completed,
      crowns,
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

/**
 * Registra una victoria y conserva el mejor resultado.
 *
 * @param {string} levelId Nivel superado.
 * @param {string | null} nextLevelId Siguiente nivel.
 * @param {number} earnedCrowns Coronas obtenidas.
 * @returns {Progress}
 */
export function recordLevelVictory(levelId, nextLevelId, earnedCrowns) {
  const progress = loadProgress();

  if (!Number.isInteger(earnedCrowns) || earnedCrowns < 1 || earnedCrowns > 3) {
    return progress;
  }

  const previousCrowns = progress.crowns[levelId] ?? 0;

  progress.crowns[levelId] = Math.max(previousCrowns, earnedCrowns);

  if (!progress.completed.includes(levelId)) {
    progress.completed.push(levelId);
  }

  if (nextLevelId !== null && !progress.unlocked.includes(nextLevelId)) {
    progress.unlocked.push(nextLevelId);
  }

  saveProgress(progress);

  return progress;
}
