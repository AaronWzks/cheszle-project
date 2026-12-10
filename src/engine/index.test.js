import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createGame, getLegalMoves, applyMove, checkStatus, getAIMove } from './index';
import levels from './levels.json';
import { createMockState } from './mockState';
import { createBoard } from './board';
import { hasAnyLegalMove } from './rules';
import { MOCK_STATE } from './mockState.js';

// Nivel distinto de easy-1 en todo: tamaño no cuadrado, piezas, objetivo y límite.
const TEST_LEVEL = {
  id: 'medium-test',
  name: 'Nivel de prueba',
  difficulty: 'medium',
  size: { width: 6, height: 5 },
  objective: { type: 'checkmate' },
  pieces: [
    { id: 'w-king', type: 'king', color: 'white', x: 0, y: 0 },
    { id: 'w-queen', type: 'queen', color: 'white', x: 5, y: 1 },
    { id: 'b-king', type: 'king', color: 'black', x: 3, y: 4 },
  ],
  obstacles: { count: 2 },
  maxMoves: 7,
};

describe('createGame', () => {
  const originalLevelCount = levels.length;

  beforeEach(() => {
    levels.push(structuredClone(TEST_LEVEL));
  });

  afterEach(() => {
    levels.splice(originalLevelCount);
  });

  it('crea la partida con los datos del nivel pedido', () => {
    const board = createBoard(6, 5);
    board[0][0] = { id: 'w-king', type: 'king', color: 'white' };
    board[1][5] = { id: 'w-queen', type: 'queen', color: 'white' };
    board[4][3] = { id: 'b-king', type: 'king', color: 'black' };

    expect(createGame('medium-test')).toEqual({
      levelId: 'medium-test',
      board,
      obstacles: [expect.any(Object), expect.any(Object)], // al azar: ver obstacles.test.js
      turn: 'white',
      objective: { type: 'checkmate' },
      moveCount: 0,
      maxMoves: 7,
      history: [],
      status: 'playing',
    });
  });

  it('easy-1 coincide con el estado de ejemplo, salvo los obstáculos (al azar)', () => {
    expect(createGame('easy-1')).toEqual({
      ...createMockState(),
      obstacles: expect.any(Array),
    });
  });

  it.each(['no-existe', undefined])('lanza un error claro si el nivel es %s', (levelId) => {
    expect(() => createGame(levelId)).toThrow(RangeError);
    expect(() => createGame(levelId)).toThrow(`Nivel desconocido: ${levelId}.`);
  });

  it('modificar una partida no afecta al nivel ni a otras partidas', () => {
    const snapshot = structuredClone(levels);
    const game = createGame('easy-1');
    game.board[0][4].type = 'queen';
    game.board[0][0] = { id: 'x', type: 'pawn', color: 'white' };
    game.objective.target.x = 0;

    expect(levels).toEqual(snapshot);
    expect(createGame('easy-1')).toEqual({
      ...createMockState(),
      obstacles: expect.any(Array),
    });
  });
});

describe('contrato del motor', () => {
  it('createGame devuelve un estado con la forma acordada', () => {
    const state = createGame('easy-1');
    expect(state).toMatchObject({
      levelId: 'easy-1',
      turn: 'white',
      moveCount: 0,
      history: [],
      status: 'playing',
    });
    expect(state.board).toHaveLength(8);
    state.board.forEach((row) => expect(row).toHaveLength(8));
    expect(Array.isArray(state.obstacles)).toBe(true);
    expect(state.objective.type).toBe('reachSquare');
  });

  it('getLegalMoves devuelve una lista de posiciones', () => {
    const state = createGame('easy-1');
    const moves = getLegalMoves(state, { x: 4, y: 0 });
    expect(Array.isArray(moves)).toBe(true);
    moves.forEach((m) => {
      expect(typeof m.x).toBe('number');
      expect(typeof m.y).toBe('number');
    });
  });

  it('getLegalMoves devuelve [] en una casilla vacía', () => {
    expect(getLegalMoves(createGame('easy-1'), { x: 0, y: 0 })).toEqual([]);
  });

  it('applyMove devuelve un estado nuevo sin modificar el original', () => {
    const state = createMockState();
    const move = { from: { x: 4, y: 0 }, to: { x: 4, y: 1 } };
    const next = applyMove(state, move);

    expect(next).not.toBe(state);
    expect(next.turn).toBe('black');
    expect(next.moveCount).toBe(1);
    expect(next.history).toEqual([move]);
    expect(next.board[1][4]).toEqual(state.board[0][4]);
    expect(next.board[0][4]).toBe(null);

    // el original sigue igual
    expect(state.turn).toBe('white');
    expect(state.moveCount).toBe(0);
    expect(state.history).toEqual([]);
    expect(state.board[0][4]).not.toBe(null);
  });

  it('checkStatus devuelve un estado válido', () => {
    expect(['playing', 'won', 'lost']).toContain(checkStatus(createGame('easy-1')));
  });

  it('getAIMove devuelve una Promise con una jugada { from, to }', async () => {
    const result = getAIMove({ ...createMockState(), turn: 'black' }, 'easy');
    expect(result).toBeInstanceOf(Promise);
    const move = await result;
    expect(move).toMatchObject({
      from: { x: expect.any(Number), y: expect.any(Number) },
      to: { x: expect.any(Number), y: expect.any(Number) },
    });
  });
});

describe('checkStatus con objetivos y reglas reales', function () {
  it('continúa jugando antes del límite de jugadas', function () {
    const state = createMockState();
    state.moveCount = state.maxMoves - 1;

    expect(checkStatus(state)).toBe('playing');
  });

    // Con el contador a 0 y sin cumplir el objetivo, la partida termina en derrota.
  it('pierde al llegar exactamente a maxMoves sin cumplir el objetivo', function () {
    const state = createMockState();
    state.moveCount = state.maxMoves;

    expect(checkStatus(state)).toBe('lost');
  });

  // Si la última jugada permitida cumple el objetivo, se gana igualmente.
  // (target {x:4, y:0} es la casilla donde ya está el rey blanco en el estado de prueba)
  it('gana si cumple el objetivo justo con la última jugada permitida', function () {
    const state = createMockState();
    state.objective.target = { x: 4, y: 0 };
    state.moveCount = state.maxMoves;
    state.turn = 'black';

    expect(checkStatus(state)).toBe('won');
  });

  it('pierde al superar maxMoves, independientemente del turno', function () {
    const state = createMockState();
    state.moveCount = state.maxMoves + 1;

    expect(checkStatus(state)).toBe('lost');
    state.turn = 'black';
    expect(checkStatus(state)).toBe('lost');
  });

  it('da prioridad a ganar si el objetivo está cumplido aunque se supere el límite', function () {
    const state = createMockState();
    state.objective.target = { x: 4, y: 0 };
    state.moveCount = state.maxMoves + 1;
    state.turn = 'black';

    expect(checkStatus(state)).toBe('won');
  });

  it('gana al cumplir el objetivo de jaque mate a las negras', function () {
    const state = createMockState();
    state.board = createBoard(8, 8);
    state.obstacles = [];
    state.objective = { type: 'checkmate' };
    state.turn = 'black';
    state.board[7][0] = { id: 'b-king', type: 'king', color: 'black' };
    state.board[6][1] = { id: 'w-queen', type: 'queen', color: 'white' };
    state.board[5][2] = { id: 'w-king', type: 'king', color: 'white' };

    expect(checkStatus(state)).toBe('won');
  });

  it('pierde cuando el rey blanco está en mate al comenzar su turno', function () {
    const state = createMockState();
    state.board = createBoard(8, 8);
    state.obstacles = [];
    state.board[0][0] = { id: 'w-king', type: 'king', color: 'white' };
    state.board[1][1] = { id: 'b-queen', type: 'queen', color: 'black' };
    state.board[2][2] = { id: 'b-king', type: 'king', color: 'black' };

    expect(checkStatus(state)).toBe('lost');
  });

  it('pierde cuando las blancas están ahogadas al comenzar su turno', function () {
    const state = createMockState();
    state.board = createBoard(8, 8);
    state.obstacles = [];
    state.board[0][0] = { id: 'w-king', type: 'king', color: 'white' };
    state.board[1][2] = { id: 'b-queen', type: 'queen', color: 'black' };
    state.board[7][7] = { id: 'b-king', type: 'king', color: 'black' };

    expect(checkStatus(state)).toBe('lost');
  });

  it('no declara derrota blanca porque las negras no tengan movimientos', function () {
    const state = createMockState();
    state.board = createBoard(8, 8);
    state.obstacles = [];
    state.objective = { type: 'checkmate' };
    state.board[7][0] = { id: 'b-king', type: 'king', color: 'black' };
    state.board[6][2] = { id: 'w-queen', type: 'queen', color: 'white' };
    state.board[0][7] = { id: 'w-king', type: 'king', color: 'white' };

    expect(hasAnyLegalMove(state, 'black')).toBe(false);
    expect(checkStatus(state)).toBe('playing');
  });

  it('pierde si ahoga a las negras en un nivel de jaque mate', function () {
    const state = createMockState();
    state.board = createBoard(8, 8);
    state.objective = { type: 'checkmate' };
    state.board[7][0] = { id: 'b-king', type: 'king', color: 'black' };
    state.board[5][2] = { id: 'w-queen', type: 'queen', color: 'white' };
    state.board[0][7] = { id: 'w-king', type: 'king', color: 'white' };

    const next = applyMove(state, { from: { x: 2, y: 5 }, to: { x: 2, y: 6 } });

    expect(next.turn).toBe('black');
    expect(hasAnyLegalMove(next, 'black')).toBe(false);
    expect(checkStatus(next)).toBe('lost');
  });

  it('las negras ahogadas pasan el turno en un nivel reachSquare', function () {
    const state = createMockState();
    state.board = createBoard(8, 8);
    state.board[7][0] = { id: 'b-king', type: 'king', color: 'black' };
    state.board[5][2] = { id: 'w-queen', type: 'queen', color: 'white' };
    state.board[0][7] = { id: 'w-king', type: 'king', color: 'white' };

    const next = applyMove(state, { from: { x: 2, y: 5 }, to: { x: 2, y: 6 } });

    expect(hasAnyLegalMove(next, 'black')).toBe(false);
    expect(next.turn).toBe('white');
    expect(next.moveCount).toBe(1);
    expect(checkStatus(next)).toBe('playing');
  });

  it('si el jugador captura la última pieza negra, sigue moviendo y puede ganar', function () {
    let state = createMockState();
    state.board = createBoard(8, 8);
    state.board[5][4] = { id: 'w-king', type: 'king', color: 'white' };
    state.board[6][4] = { id: 'b-rook-1', type: 'rook', color: 'black' };

    state = applyMove(state, { from: { x: 4, y: 5 }, to: { x: 4, y: 6 } });
    expect(state.turn).toBe('white');
    expect(checkStatus(state)).toBe('playing');

    state = applyMove(state, { from: { x: 4, y: 6 }, to: { x: 4, y: 7 } });
    expect(state.moveCount).toBe(2);
    expect(checkStatus(state)).toBe('won');
  });

  it('espera a las negras antes de evaluar la falta de movimientos de las blancas', function () {
    const state = createMockState();
    state.board = createBoard(8, 8);
    state.obstacles = [];
    state.board[6][0] = { id: 'w-king', type: 'king', color: 'white' };
    state.board[6][2] = { id: 'b-queen', type: 'queen', color: 'black' };
    state.board[0][7] = { id: 'b-king', type: 'king', color: 'black' };

    const afterWhite = applyMove(state, {
      from: { x: 0, y: 6 },
      to: { x: 0, y: 7 },
    });

    expect(afterWhite.turn).toBe('black');
    expect(hasAnyLegalMove(afterWhite, 'white')).toBe(false);
    expect(checkStatus(afterWhite)).toBe('playing');

    const afterBlack = applyMove(afterWhite, {
      from: { x: 2, y: 6 },
      to: { x: 3, y: 6 },
    });

    expect(afterBlack.turn).toBe('white');
    expect(hasAnyLegalMove(afterBlack, 'white')).toBe(true);
    expect(checkStatus(afterBlack)).toBe('playing');
  });

  it('comprueba el estado sin modificar sus datos', function () {
    const state = createMockState();
    const snapshot = structuredClone(state);

    checkStatus(state);

    expect(state).toEqual(snapshot);
  });
});
 // 4.A2 - Bug: La IA ignora una cancelación previa sin Web Worker
describe('Regresión: cancelación de la IA', () => {
  it('devuelve null si la petición ya está cancelada', async () => {
    const controller = new AbortController();
    controller.abort();

    const state = {
      ...MOCK_STATE,
      turn: 'black',
    };

    const move = await getAIMove(
      state,
      'medium',
      controller.signal
    );

    expect(move).toBeNull();
  });
});