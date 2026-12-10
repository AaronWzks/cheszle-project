/**
 * CONTRATO DEL MOTOR
 *
 * Estas son las únicas funciones que la interfaz (state/, components/, pages/)
 * puede pedirle al motor. Si cambia el motor, solo cambia lo de dentro de cada
 * función, no cómo se llama.
 *
 * Regla de oro: este archivo (y toda la carpeta engine/) NO importa nada de React.
 * Todas las funciones son puras: nunca modifican el estado que reciben.
 *
 * Tipos (GameState, Position, Move...): ver ./mockState.js y docs/estado.md.
 */
import levels from './levels.json';
import { createBoard, getPiece, movePiece, setPiece } from './board';
import {
  getLegalMoves as rulesGetLegalMoves,
  isLegalMove,
  isCheckmate,
  hasAnyLegalMove,
} from './rules';
import { isObjectiveMet } from './objectives';
import { createObstacles } from './obstacles';

import { chooseMove } from './ai/chooseMove';
import { DEPTH, RANDOM_MOVE_CHANCE } from './ai/config';

export { isInCheck, isCheckmate, hasAnyLegalMove, leavesKingInCheck } from './rules';

/** @typedef {import('./mockState').GameState} GameState */
/** @typedef {import('./mockState').Position} Position */
/** @typedef {import('./mockState').Move} Move */
/** @typedef {import('./mockState').Status} Status */
/** @typedef {'easy' | 'medium' | 'hard'} Difficulty */

/**
 * Crea una partida nueva a partir de un nivel de levels.json (ver docs/niveles.md).
 * Los obstáculos se colocan al azar, sin hacer imposible el nivel (docs/obstaculos.md).
 * Cada llamada devuelve datos independientes: nunca comparte objetos con el nivel.
 * @param {string} levelId Ej.: 'easy-1'
 * @returns {GameState} Estado inicial de la partida.
 * @throws {RangeError} Si no existe ningún nivel con ese id.
 */
export function createGame(levelId) {
  const level = levels.find(({ id }) => id === levelId);
  if (!level) throw new RangeError(`Nivel desconocido: ${levelId}.`);

  let board = createBoard(level.size.width, level.size.height);
  for (const { x, y, ...piece } of level.pieces) {
    board = setPiece(board, { x, y }, piece);
  }

  return {
    levelId,
    board,
    obstacles: createObstacles(board, level.obstacles.count, level.objective),
    turn: 'white',
    objective: structuredClone(level.objective),
    moveCount: 0,
    maxMoves: level.maxMoves,
    history: [],
    status: 'playing',
  };
}

/**
 * Casillas a las que puede moverse legalmente la pieza que está en `from`.
 * @param {GameState} state
 * @param {Position} from
 * @returns {Position[]} Lista vacía si no hay pieza o no tiene movimientos.
 */
export function getLegalMoves(state, from) {
  return rulesGetLegalMoves(state, from);
}

/**
 * Aplica una jugada y devuelve un estado NUEVO (no modifica el que recibe):
 * mueve la pieza, cambia el turno, suma la jugada y la guarda en el historial.
 * Si un peón llega a la última fila corona en dama (conserva su id).
 *
 * Si las negras se quedan sin jugadas en un nivel reachSquare, pasan: el turno
 * sigue siendo de las blancas. En los niveles checkmate no pasan, porque ahí la
 * partida termina (ver checkStatus).
 *
 * Si la jugada no es válida (no hay pieza, no es su turno o no es legal)
 * devuelve el MISMO estado sin cambios, para que la UI no se rompa.
 * @param {GameState} state
 * @param {Move} move
 * @returns {GameState}
 */
export function applyMove(state, move) {
  const { from, to } = move;
  const piece = getPiece(state.board, from);
  if (!piece || piece.color !== state.turn || !isLegalMove(state, move)) return state;

  let board = movePiece(state.board, from, to);
  const lastRow = piece.color === 'white' ? board.length - 1 : 0;
  if (piece.type === 'pawn' && to.y === lastRow) {
    board = setPiece(board, to, { ...piece, type: 'queen' });
  }

  const blackPasses =
    state.turn === 'white' &&
    state.objective.type === 'reachSquare' &&
    !hasAnyLegalMove({ ...state, board }, 'black');

  return {
    ...state,
    board,
    turn: state.turn === 'white' && !blackPasses ? 'black' : 'white',
    moveCount: state.turn === 'white' ? state.moveCount + 1 : state.moveCount,
    history: [...state.history, { from, to }],
  };
}

/**
 * Comprueba cómo va la partida. Cumplir el objetivo tiene prioridad.
 * El mate y la falta de jugadas del jugador se comprueban en su turno.
 * En los niveles checkmate, dejar a las negras sin jugadas y sin mate es perder.
 * El límite solo se supera cuando moveCount es mayor que maxMoves.
 * @param {GameState} state
 * @returns {Status} 'playing' | 'won' | 'lost'
 */
export function checkStatus(state) {
  if (isObjectiveMet(state)) {
    return 'won';
  }

  if (state.turn === 'white') {
    if (isCheckmate(state, 'white')) {
      return 'lost';
    }

    if (!hasAnyLegalMove(state, 'white')) {
      return 'lost';
    }
  } else if (state.objective.type === 'checkmate' && !hasAnyLegalMove(state, 'black')) {
    return 'lost';
  }

  // Si ya has gastado todas tus jugadas (moveCount llega a maxMoves)
  // y no has cumplido el objetivo (eso se comprobó arriba), pierdes.
  // ">=" significa "mayor o igual que".
  if (state.moveCount >= state.maxMoves) {
    return 'lost';
  }
  return 'playing';
}

/**
 * Pide a la IA (negras) su jugada. La IA piensa en un Web Worker (otro hilo)
 * para que la pantalla no se congele mientras calcula.
 *
 * @param {GameState} state Estado actual (solo datos simples: se copia al Worker).
 * @param {Difficulty} difficulty 'easy' | 'medium' | 'hard' → profundidad de DEPTH
 *   y probabilidad de jugar al azar de RANDOM_MOVE_CHANCE (ver ai/config.js).
 * @param {AbortSignal} [signal] Opcional. Si se cancela (p. ej. el jugador sale
 *   de la partida), se termina el Worker y la Promise devuelve null.
 * @returns {Promise<Move | null>} null si la IA no tiene jugada o se canceló.
 */
export function getAIMove(state, difficulty, signal) {
  const depth = DEPTH[difficulty] ?? DEPTH.easy; // dificultad desconocida → fácil
  // 2.C3: probabilidad de jugar al azar (0.3 en fácil, 0 en el resto).
  const randomChance = RANDOM_MOVE_CHANCE[difficulty] ?? RANDOM_MOVE_CHANCE.easy;

  // Si ya nos cancelaron antes de empezar, no calculamos ninguna jugada.
  if (signal?.aborted) return Promise.resolve(null);

  // En los tests (jsdom) no existe Worker: calculamos aquí mismo.
  if (typeof Worker === 'undefined') {
    return Promise.resolve(chooseMove(state, depth, randomChance));
  }

  return new Promise((resolve, reject) => {
    // new URL(..., import.meta.url) es la forma que entiende Vite para
    // empaquetar el worker. type: 'module' permite usar import dentro de él.
    const worker = new Worker(new URL('./ai/ai.worker.js', import.meta.url), {
      type: 'module',
    });

    // Cancelación: matamos el hilo al momento, aunque esté a mitad de cálculo.
    const onAbort = () => {
      worker.terminate();
      resolve(null);
    };
    signal?.addEventListener('abort', onAbort, { once: true });

    // Respuesta del Worker: la devolvemos y cerramos el hilo (ya no sirve).
    worker.onmessage = (e) => {
      signal?.removeEventListener('abort', onAbort);
      worker.terminate();
      resolve(e.data);
    };

    // Si el Worker falla (error de código, import roto...), no dejamos la
    // Promise colgada para siempre: la rechazamos para que la UI lo sepa.
    worker.onerror = (err) => {
      signal?.removeEventListener('abort', onAbort);
      worker.terminate();
      reject(err);
    };

    worker.postMessage({ state, depth, randomChance }); // ¡a pensar!
  });
}
