/**
 * Reglas del ajedrez clásico: movimientos legales, jaque, jaque mate y ahogado.
 *
 * Un movimiento es «legal» si la pieza puede hacerlo (pieces/) y además no deja
 * a su propio rey en jaque. Los niveles pueden no tener rey de algún color: en
 * ese caso ese color nunca está en jaque.
 *
 * Los obstáculos (state.obstacles) bloquean el paso, así que también tapan jaques.
 * No hay enroque ni captura al paso.
 *
 * @typedef {import('./mockState.js').Color} Color
 * @typedef {import('./mockState.js').GameState} GameState
 * @typedef {import('./mockState.js').Position} Position
 * @typedef {import('./board.js').Board} Board
 */
import { findPiece, getPiece, movePiece, isInside, isBlocked } from './board.js';
import { PIECES } from './pieces/index.js';

/** @param {Color} color */
export const opponent = (color) => (color === 'white' ? 'black' : 'white');

/**
 * ¿Alguna pieza de `byColor` puede moverse a `target`?
 * Sirve para saber si una casilla está atacada.
 * @param {Board} board
 * @param {Position} target
 * @param {Color} byColor
 * @param {Position[]} [obstacles=[]] Casillas bloqueadas.
 * @returns {boolean}
 */
export function isAttacked(board, target, byColor, obstacles = []) {
  if (!isInside(board, target) || isBlocked(obstacles, target)) {
    return false;
  }
  for (let y = 0; y < board.length; y += 1) {
    for (let x = 0; x < board[y].length; x += 1) {
      const piece = board[y][x];
      if (!piece || piece.color !== byColor) continue;
      if (piece.type === 'pawn') {
        const dy = piece.color === 'white' ? 1 : -1;

        if (target.y === y + dy && Math.abs(target.x - x) === 1) {
          return true;
        }

        continue;
      }
      const moves = PIECES[piece.type].getMoves(board, { x, y }, piece, obstacles);
      if (moves.some((m) => m.x === target.x && m.y === target.y)) return true;
    }
  }
  return false;
}

/**
 * ¿Está en jaque el rey de `color`? false si ese color no tiene rey.
 * @param {Board} board
 * @param {Color} color
 * @param {Position[]} [obstacles=[]] Casillas bloqueadas.
 * @returns {boolean}
 */
export function isInCheck(board, color, obstacles = []) {
  const king = findPiece(board, (p) => p.type === 'king' && p.color === color);
  if (!king) return false;
  return isAttacked(board, king, opponent(color), obstacles);
}

/**
 * Casillas a las que la pieza de `from` puede moverse sin dejar a su rey en jaque.
 * No comprueba el turno: también lo usa la IA para calcular jugadas de las negras.
 * @param {GameState} state
 * @param {Position} from
 * @returns {Position[]} [] si la casilla está vacía o fuera del tablero.
 */
export function getLegalMoves(state, from) {
  const piece = getPiece(state.board, from);
  if (!piece) return [];
  const candidates = PIECES[piece.type].getMoves(state.board, from, piece, state.obstacles);
  return candidates.filter((to) => {
    // 4.A2: el rey nunca se captura. Si el rey enemigo está atacado en nuestro
    // turno (p. ej. las negras pasaron estando en mate en un nivel reachSquare),
    // su casilla no es un destino válido.
    if (getPiece(state.board, to)?.type === 'king') return false;
    // 4.A2: el rey blanco puede alcanzar la casilla objetivo aunque
    // esté atacada, ya que la partida termina inmediatamente con victoria.
    if (
      state.objective.type === 'reachSquare' &&
      state.turn === 'white' &&
      piece.color === 'white' &&
      piece.type === 'king' &&
      to.x === state.objective.target.x &&
      to.y === state.objective.target.y
    ) {
      return true;
    }
    const after = movePiece(state.board, from, to); // simulamos la jugada
    return !isInCheck(after, piece.color, state.obstacles); // ¿mi rey queda en jaque?
  });
}

/**
 * ¿Es legal la jugada? (la pieza existe y el destino está entre sus movimientos legales)
 * @param {GameState} state
 * @param {{ from: Position, to: Position }} move
 * @returns {boolean}
 */
export function isLegalMove(state, { from, to }) {
  return getLegalMoves(state, from).some((m) => m.x === to.x && m.y === to.y);
}

/**
 * ¿La jugada no vale solo porque dejaría al propio rey en jaque?
 * La interfaz lo usa para explicar por qué no se puede hacer (4.B3, P9).
 * @param {GameState} state
 * @param {{ from: Position, to: Position }} move
 * @returns {boolean} false si la jugada es legal o si la pieza no llega a esa casilla.
 */
export function leavesKingInCheck(state, { from, to }) {
  const piece = getPiece(state.board, from);
  // La casilla de un rey tampoco es un destino válido, pero por otro motivo.
  if (!piece || getPiece(state.board, to)?.type === 'king') return false;
  const candidates = PIECES[piece.type].getMoves(state.board, from, piece, state.obstacles);
  const canReach = candidates.some((m) => m.x === to.x && m.y === to.y);
  return canReach && !isLegalMove(state, { from, to });
}

/**
 * Todas las jugadas legales de `color`, recorriendo sus piezas fila a fila.
 * La usa la IA (minimax) para generar las jugadas de cada nodo.
 * @param {GameState} state
 * @param {Color} color
 * @returns {{ from: Position, to: Position }[]} [] si no tiene ninguna.
 */
export function getAllLegalMoves(state, color) {
  const moves = [];
  for (let y = 0; y < state.board.length; y += 1) {
    for (let x = 0; x < state.board[y].length; x += 1) {
      if (state.board[y][x]?.color !== color) continue;
      const from = { x, y };
      for (const to of getLegalMoves(state, from)) moves.push({ from, to });
    }
  }
  return moves;
}

/**
 * ¿Tiene `color` al menos un movimiento legal con alguna pieza?
 * @param {GameState} state
 * @param {Color} color
 * @returns {boolean}
 */
export function hasAnyLegalMove(state, color) {
  for (let y = 0; y < state.board.length; y += 1) {
    for (let x = 0; x < state.board[y].length; x += 1) {
      const piece = state.board[y][x];
      if (piece?.color === color && getLegalMoves(state, { x, y }).length > 0) return true;
    }
  }
  return false;
}

/**
 * Jaque mate: está en jaque y no tiene ningún movimiento legal.
 * @param {GameState} state
 * @param {Color} color
 * @returns {boolean}
 */
export function isCheckmate(state, color) {
  return isInCheck(state.board, color, state.obstacles) && !hasAnyLegalMove(state, color);
}

/**
 * Ahogado: NO está en jaque pero no tiene ningún movimiento legal.
 * @param {GameState} state
 * @param {Color} color
 * @returns {boolean}
 */
export function isStalemate(state, color) {
  return !isInCheck(state.board, color, state.obstacles) && !hasAnyLegalMove(state, color);
}
