/**
 * Obstáculos: casillas bloqueadas que se colocan al azar al crear cada partida.
 * Cómo afectan al movimiento de las piezas está en pieces/ (ver isBlocked en board.js).
 *
 * @typedef {import('./mockState.js').Position} Position
 * @typedef {import('./board.js').Board} Board
 */
import { findPiece, isBlocked } from './board.js';

/**
 * Casillas donde no puede haber obstáculos: la casilla objetivo (si el nivel la
 * tiene) y las que rodean al rey blanco, para que el jugador siempre pueda empezar.
 * Puede incluir casillas de fuera del tablero: no afectan.
 * @param {Board} board
 * @param {import('./mockState.js').Objective} objective
 * @returns {Position[]}
 */
export function getForbiddenSquares(board, objective) {
  const forbidden = objective.type === 'reachSquare' ? [objective.target] : [];

  const king = findPiece(board, (p) => p.type === 'king' && p.color === 'white');
  if (king) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) forbidden.push({ x: king.x + dx, y: king.y + dy });
    }
  }

  return forbidden;
}

/**
 * Elige al azar `count` casillas vacías, distintas y que no estén en `forbidden`.
 * @param {Board} board Tablero con las piezas ya colocadas.
 * @param {number} count
 * @param {Position[]} [forbidden=[]]
 * @param {() => number} [random=Math.random] Solo se cambia en los tests.
 * @returns {Position[]} Menos de `count` si no hay suficientes casillas libres.
 */
export function generateObstacles(board, count, forbidden = [], random = Math.random) {
  const free = [];
  for (let y = 0; y < board.length; y += 1) {
    for (let x = 0; x < board[y].length; x += 1) {
      if (board[y][x] === null && !isBlocked(forbidden, { x, y })) free.push({ x, y });
    }
  }

  const obstacles = [];
  while (obstacles.length < count && free.length > 0) {
    // Sacamos la casilla elegida de la lista: así no puede repetirse.
    const [square] = free.splice(Math.floor(random() * free.length), 1);
    obstacles.push(square);
  }
  return obstacles;
}
