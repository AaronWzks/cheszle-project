import { jump } from './slide.js';

const OFFSETS = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];

/** Caballo: salta en «L»; las piezas y los obstáculos intermedios no le afectan. */
export const getMoves = (board, from, piece, obstacles) =>
  jump(board, from, piece, OFFSETS, obstacles);
