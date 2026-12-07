import { describe, it, expect } from 'vitest';
import { createBoard, setPiece } from './board';
import { createGame } from './index';
import { generateObstacles, getForbiddenSquares } from './obstacles';

const key = ({ x, y }) => `${x},${y}`;
const W_KING = { id: 'w-king', type: 'king', color: 'white' };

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

describe('obstáculos en createGame', () => {
  it('coloca los que pide el nivel, nunca en piezas, objetivo o junto al rey', () => {
    const layouts = new Set();
    for (let i = 0; i < 200; i += 1) {
      const { board, obstacles, objective } = createGame('easy-1');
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
