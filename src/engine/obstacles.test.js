import { describe, it, expect, vi } from 'vitest';
import { createBoard, setPiece } from './board';
import { createGame } from './index';
import {
  MAX_ATTEMPTS,
  createObstacles,
  generateObstacles,
  getForbiddenSquares,
  isPlayable,
  isReachable,
} from './obstacles';

const key = ({ x, y }) => `${x},${y}`;
const W_KING = { id: 'w-king', type: 'king', color: 'white' };
const B_KING = { id: 'b-king', type: 'king', color: 'black' };
const at = (x, y) => ({ x, y });

/** Números «aleatorios» con semilla: la misma secuencia en cada ejecución. */
function seeded(seed) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

describe('generateObstacles', () => {
  it('devuelve casillas distintas, vacías y no prohibidas', () => {
    // 3×3 con una pieza y dos prohibidas: quedan exactamente 6 casillas.
    const board = setPiece(createBoard(3, 3), { x: 1, y: 1 }, W_KING);
    const forbidden = [
      { x: 0, y: 0 },
      { x: 2, y: 2 },
    ];
    const obstacles = generateObstacles(board, 6, forbidden);
    expect(obstacles.map(key).sort()).toEqual(['0,1', '0,2', '1,0', '1,2', '2,0', '2,1']);
  });

  it('si no hay casillas suficientes, coloca las que caben', () => {
    expect(generateObstacles(createBoard(2, 2), 10)).toHaveLength(4);
  });

  it('con count 0 no coloca ninguno', () => {
    expect(generateObstacles(createBoard(8, 8), 0)).toEqual([]);
  });

  it('la posición depende del azar', () => {
    const board = createBoard(8, 8);
    expect(generateObstacles(board, 1, [], () => 0)).toEqual([{ x: 0, y: 0 }]);
    expect(generateObstacles(board, 1, [], () => 0.999)).toEqual([{ x: 7, y: 7 }]);
  });
});

describe('getForbiddenSquares', () => {
  const board = setPiece(createBoard(8, 8), { x: 4, y: 3 }, W_KING);

  it('incluye la casilla objetivo y las que rodean al rey blanco', () => {
    const squares = getForbiddenSquares(board, {
      type: 'reachSquare',
      target: { x: 0, y: 7 },
    }).map(key);
    expect(squares).toHaveLength(1 + 9);
    expect(squares).toEqual(expect.arrayContaining(['0,7', '3,2', '5,4']));
  });

  it('en los niveles de jaque mate solo protege las casillas del rey', () => {
    expect(getForbiddenSquares(board, { type: 'checkmate' })).toHaveLength(9);
  });
});

describe('isReachable', () => {
  const board = createBoard(4, 4);
  const row = [at(0, 2), at(1, 2), at(2, 2), at(3, 2)]; // muro de lado a lado

  it('encuentra el camino si lo hay, aunque haya que rodear', () => {
    expect(isReachable({ board, obstacles: [] }, at(0, 0), at(3, 3))).toBe(true);
    expect(isReachable({ board, obstacles: row.slice(0, 3) }, at(0, 0), at(0, 3))).toBe(true);
  });

  it('devuelve false si un muro corta el tablero', () => {
    expect(isReachable({ board, obstacles: row }, at(0, 0), at(0, 3))).toBe(false);
  });

  it('puede pasar en diagonal entre dos obstáculos, como el rey', () => {
    const obstacles = [at(1, 0), at(0, 1)];
    expect(isReachable({ board, obstacles }, at(0, 0), at(3, 3))).toBe(true);
  });

  it('las piezas no cierran el paso', () => {
    let corridor = createBoard(1, 4);
    corridor = setPiece(corridor, at(0, 2), B_KING);
    expect(isReachable({ board: corridor, obstacles: [] }, at(0, 0), at(0, 3))).toBe(true);
  });
});

describe('isPlayable en niveles de jaque mate', () => {
  const objective = { type: 'checkmate' };
  const board = setPiece(createBoard(4, 4), at(3, 3), B_KING);
  const around = [at(2, 2), at(3, 2), at(2, 3)];

  it('el rey negro no puede quedar encerrado del todo', () => {
    expect(isPlayable({ board, objective, obstacles: around })).toBe(false);
    expect(isPlayable({ board, objective, obstacles: around.slice(1) })).toBe(true);
  });
});

describe('createObstacles', () => {
  // Tablero 5×5 con muchos obstáculos: al azar, a menudo queda sin salida.
  const board = setPiece(createBoard(5, 5), at(0, 0), W_KING);
  const objective = { type: 'reachSquare', target: at(4, 4) };
  const COUNT = 10;

  it('200 partidas seguidas son alcanzables y tienen todos sus obstáculos', () => {
    const random = seeded(1);
    for (let i = 0; i < 200; i += 1) {
      const obstacles = createObstacles(board, COUNT, objective, random);
      expect(obstacles).toHaveLength(COUNT);
      expect(isReachable({ board, obstacles }, at(0, 0), at(4, 4))).toBe(true);
    }
  });

  it('sin la comprobación, algunas de esas partidas serían imposibles', () => {
    const random = seeded(1);
    const forbidden = getForbiddenSquares(board, objective);
    const results = Array.from({ length: 200 }, () =>
      isPlayable({
        board,
        objective,
        obstacles: generateObstacles(board, COUNT, forbidden, random),
      }),
    );
    expect(results).toContain(false);
  });

  it('si ninguna colocación sirve, lo deja tras MAX_ATTEMPTS y no pone obstáculos', () => {
    // Pasillo de una columna: cualquier obstáculo corta el camino.
    const corridor = setPiece(createBoard(1, 5), at(0, 0), W_KING);
    const random = vi.fn(() => 0);
    const target = { type: 'reachSquare', target: at(0, 4) };
    expect(createObstacles(corridor, 1, target, random)).toEqual([]);
    expect(random).toHaveBeenCalledTimes(MAX_ATTEMPTS);
  });
});

describe('obstáculos en createGame', () => {
  it('coloca los que pide el nivel, nunca en piezas, objetivo o junto al rey', () => {
    const layouts = new Set();
    for (let i = 0; i < 200; i += 1) {
      const { board, obstacles, objective } = createGame('easy-1');
      expect(isPlayable({ board, obstacles, objective })).toBe(true);
      expect(new Set(obstacles.map(key)).size).toBe(3);
      for (const { x, y } of obstacles) {
        expect(board[y][x]).toBe(null);
        expect({ x, y }).not.toEqual(objective.target);
        expect(Math.max(Math.abs(x - 4), Math.abs(y - 0))).toBeGreaterThan(1); // rey en (4,0)
      }
      layouts.add(obstacles.map(key).sort().join(' '));
    }
    expect(layouts.size).toBeGreaterThan(1); // cambian de una partida a otra
  });
});
