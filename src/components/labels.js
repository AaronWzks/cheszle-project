// 4.B2 · Textos que leen los lectores de pantalla.

// Las piezas femeninas llevan «blanca/negra» en vez de «blanco/negro».
const PIECE_NAMES = {
  king: { name: 'rey', feminine: false },
  queen: { name: 'reina', feminine: true },
  rook: { name: 'torre', feminine: true },
  bishop: { name: 'alfil', feminine: false },
  knight: { name: 'caballo', feminine: false },
  pawn: { name: 'peón', feminine: false },
};

/**
 * Nombre de una pieza en castellano, por ejemplo «torre negra».
 * @param {string} type
 * @param {'white' | 'black'} color
 * @returns {string}
 */
export function getPieceName(type, color) {
  const { name, feminine } = PIECE_NAMES[type];
  const root = color === 'white' ? 'blanc' : 'negr';
  return `${name} ${root}${feminine ? 'a' : 'o'}`;
}

/**
 * Nombre de una casilla en notación de ajedrez: la columna es una letra y las
 * filas se cuentan desde abajo. En un tablero de 8 filas, (0, 7) es «a1».
 * @param {number} x
 * @param {number} y
 * @param {number} height Número de filas del tablero.
 * @returns {string}
 */
export function getSquareName(x, y, height) {
  return `${String.fromCharCode('a'.charCodeAt(0) + x)}${height - y}`;
}
