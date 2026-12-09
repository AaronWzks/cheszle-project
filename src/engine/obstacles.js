/**
 * Obstáculos: casillas bloqueadas que se colocan al azar al crear cada partida.
 * Cómo afectan al movimiento de las piezas está en pieces/ (ver isBlocked en board.js).
 * Explicación completa en docs/obstaculos.md.
 *
 * @typedef {import('./mockState.js').Objective} Objective
 * @typedef {import('./mockState.js').Position} Position
 * @typedef {import('./board.js').Board} Board
 */
import { findPiece, isBlocked, isInside } from './board.js';
import { DIAGONAL, ORTHOGONAL } from './pieces/slide.js';

/** Veces que se intenta encontrar una colocación válida antes de jugar sin obstáculos. */
export const MAX_ATTEMPTS = 50;

/**
 * Casillas vecinas (las 8 direcciones) dentro del tablero y sin obstáculo.
 * @param {Board} board
 * @param {Position[]} obstacles
 * @param {Position} pos
 * @returns {Position[]}
 */
function openNeighbours(board, obstacles, { x, y }) {
  return [...ORTHOGONAL, ...DIAGONAL]
    .map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
    .filter((pos) => isInside(board, pos) && !isBlocked(obstacles, pos));
}

/**
 * Casillas donde no puede haber obstáculos: la casilla objetivo (si el nivel la
 * tiene) y las que rodean al rey blanco, para que el jugador siempre pueda empezar.
 * Puede incluir casillas de fuera del tablero: no afectan.
 * @param {Board} board
 * @param {Objective} objective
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

/**
 * ¿Puede un rey ir de `from` a `to` sin pisar obstáculos? Búsqueda en anchura (BFS):
 * explora las casillas vecinas, luego las vecinas de esas… hasta llegar o agotarlas.
 * Solo mira los obstáculos: las piezas se mueven, así que no cierran el paso.
 * @param {{ board: Board, obstacles: Position[] }} state
 * @param {Position} from
 * @param {Position} to
 * @returns {boolean}
 */
export function isReachable({ board, obstacles }, from, to) {
  const visited = new Set([`${from.x},${from.y}`]);
  const queue = [from];

  while (queue.length > 0) {
    const current = queue.shift();
    if (current.x === to.x && current.y === to.y) return true;

    for (const next of openNeighbours(board, obstacles, current)) {
      const key = `${next.x},${next.y}`;
      if (visited.has(key)) continue;
      visited.add(key);
      queue.push(next);
    }
  }
  return false;
}

/**
 * ¿Dejan los obstáculos que se pueda cumplir el objetivo?
 * - reachSquare: el rey blanco tiene un camino hasta la casilla objetivo.
 * - checkmate: el rey negro (si lo hay) no está encerrado del todo por obstáculos.
 * @param {{ board: Board, obstacles: Position[], objective: Objective }} state
 * @returns {boolean}
 */
export function isPlayable({ board, obstacles, objective }) {
  const color = objective.type === 'reachSquare' ? 'white' : 'black';
  const king = findPiece(board, (p) => p.type === 'king' && p.color === color);

  if (objective.type === 'reachSquare') {
    return king !== null && isReachable({ board, obstacles }, king, objective.target);
  }
  return king === null || openNeighbours(board, obstacles, king).length > 0;
}

/**
 * Obstáculos de una partida nueva: los genera al azar y, si hacen imposible el
 * nivel, vuelve a probar. Si tras MAX_ATTEMPTS no lo consigue, no pone ninguno.
 * @param {Board} board Tablero con las piezas ya colocadas.
 * @param {number} count
 * @param {Objective} objective
 * @param {() => number} [random=Math.random] Solo se cambia en los tests.
 * @returns {Position[]}
 */
export function createObstacles(board, count, objective, random = Math.random) {
  const forbidden = getForbiddenSquares(board, objective);

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const obstacles = generateObstacles(board, count, forbidden, random);
    if (isPlayable({ board, obstacles, objective })) return obstacles;
  }
  return [];
}
