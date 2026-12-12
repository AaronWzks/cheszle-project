import { describe, it, expect, vi, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import Game from './Game';
import { GameProvider, useGame } from '../state/GameContext';
import { createMockState } from '../engine/mockState';
import { loadProgress, saveProgress } from '../services/storage';
import levels from '../engine/levels.json';
import * as engine from '../engine';

// 3.C1: levels.json ya tiene varios niveles. Estas pruebas se escribieron cuando
// easy-1 era el único (y por tanto el último), así que durante la prueba dejamos
// solo el primero; al acabar se restaura la lista completa.
const ALL_LEVELS = [...levels];
levels.splice(1);
const originalLevelCount = levels.length;
const originalShowModal = HTMLDialogElement.prototype.showModal;
const originalClose = HTMLDialogElement.prototype.close;

beforeAll(function () {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };

  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});

afterAll(function () {
  if (originalShowModal === undefined) {
    delete HTMLDialogElement.prototype.showModal;
  } else {
    HTMLDialogElement.prototype.showModal = originalShowModal;
  }

  if (originalClose === undefined) {
    delete HTMLDialogElement.prototype.close;
  } else {
    HTMLDialogElement.prototype.close = originalClose;
  }
});

beforeEach(function () {
  localStorage.clear();
});

afterEach(function () {
  localStorage.clear();
  levels.splice(originalLevelCount);
});

afterAll(function () {
  levels.splice(0, levels.length, ...ALL_LEVELS);
});

function RouteState() {
  const location = useLocation();
  const game = useGame();

  return (
    <>
      <span data-testid="path">{location.pathname}</span>
      <span data-testid="level">{game.state.levelId}</span>
      <span data-testid="status">{game.state.status}</span>
    </>
  );
}

function renderGame(initial, path = '/game') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <GameProvider initial={initial}>
        <Routes>
          <Route path="/game" element={<Game />} />
          <Route path="/play/:id" element={<Game />} />
          <Route path="/levels" element={<h1>Selector de prueba</h1>} />
        </Routes>

        <RouteState />
      </GameProvider>
    </MemoryRouter>,
  );
}

function addNextLevel() {
  const next = structuredClone(levels[originalLevelCount - 1]);
  next.id = 'progress-next';
  next.name = 'Siguiente de prueba';
  levels.push(next);

  return next;
}

function createVictory() {
  const state = createMockState();
  state.status = 'won';
  state.objective.target = { x: 4, y: 0 };

  return state;
}

describe('Game: progreso y acceso a niveles', function () {
  it('una victoria completa el nivel, abre el siguiente y conserva ajustes y otros ids', function () {
    const next = addNextLevel();

    saveProgress({
      unlocked: ['easy-1', 'already-open'],
      completed: ['already-completed'],
      settings: { sound: false, hints: false },
    });

    const initial = createMockState();
    initial.objective.target = { x: 4, y: 1 };

    renderGame(initial);

    const board = screen.getByRole('group', {
      name: 'Tablero de ajedrez',
    });

    const squares = within(board).getAllByRole('button');

    fireEvent.click(squares[4]);
    fireEvent.click(squares[12]);

    expect(loadProgress()).toEqual({
      unlocked: ['easy-1', 'already-open', next.id],
      completed: ['already-completed', 'easy-1'],
      crowns: {
        'already-completed': 1,
        'easy-1': 3,
      },
      settings: { sound: false, music: true, hints: false, animations: true },
    });
  });

  it.each(['playing', 'lost'])('no guarda progreso cuando la partida está %s', function (status) {
    const initial = createMockState();
    initial.status = status;

    if (status === 'lost') {
      initial.moveCount = initial.maxMoves + 1;
    }

    const setItem = vi.spyOn(Storage.prototype, 'setItem');

    try {
      renderGame(initial);

      expect(setItem).not.toHaveBeenCalled();
      expect(loadProgress().completed).toEqual([]);
    } finally {
      setItem.mockRestore();
    }
  });

  it('remontar una victoria lee lo guardado y no duplica niveles', function () {
    const next = addNextLevel();
    const first = renderGame(createVictory());
    first.unmount();

    const saved = loadProgress();
    saved.completed.push('completed-between-visits');
    saved.settings.sound = false;
    saveProgress(saved);

    renderGame(createVictory());

    expect(loadProgress()).toEqual({
      unlocked: ['easy-1', next.id],
      completed: ['easy-1', 'completed-between-visits'],
      crowns: {
        'easy-1': 3,
        'completed-between-visits': 1,
      },
      settings: { sound: false, music: true, hints: true, animations: true },
    });
  });

  it('ganar el último nivel no inventa otro nivel desbloqueado', function () {
    renderGame(createVictory());

    expect(loadProgress().completed).toEqual(['easy-1']);
    expect(loadProgress().unlocked).toEqual(['easy-1']);
  });

  it.each(['/play/progress-next', '/game'])(
    'una ruta bloqueada %s no inicia partida ni IA ni dibuja el tablero',
    async function (path) {
      const next = addNextLevel();
      const initial = createMockState();
      initial.levelId = next.id;
      initial.turn = 'black';

      const createGame = vi.spyOn(engine, 'createGame');
      const getAIMove = vi.spyOn(engine, 'getAIMove');

      try {
        renderGame(initial, path);

        expect(screen.getByTestId('path').textContent).toBe('/levels');

        expect(
          screen.queryByRole('group', {
            name: 'Tablero de ajedrez',
          }),
        ).toBe(null);

        expect(createGame).not.toHaveBeenCalled();

        await act(async function () {
          await new Promise(function (resolve) {
            setTimeout(resolve, 450);
          });
        });

        expect(getAIMove).not.toHaveBeenCalled();
        expect(loadProgress().completed).toEqual([]);
      } finally {
        createGame.mockRestore();
        getAIMove.mockRestore();
      }
    },
  );

  it('al abrir otro id no guarda como victoria el estado anterior del Provider', function () {
    const next = addNextLevel();

    saveProgress({
      unlocked: ['easy-1', next.id],
      completed: [],
      settings: { sound: true, hints: true },
    });

    renderGame(createVictory(), `/play/${next.id}`);

    expect(screen.getByTestId('level').textContent).toBe(next.id);
    expect(screen.getByTestId('status').textContent).toBe('playing');
    expect(loadProgress().completed).toEqual([]);
    expect(screen.queryByRole('dialog')).toBe(null);
  });

  it('abrir el mismo id por URL inicia otra partida sin guardar la victoria anterior', function () {
    renderGame(createVictory(), '/play/easy-1');

    expect(screen.getByTestId('level').textContent).toBe('easy-1');
    expect(screen.getByTestId('status').textContent).toBe('playing');
    expect(loadProgress().completed).toEqual([]);
    expect(loadProgress().unlocked).toEqual(['easy-1']);
    expect(screen.queryByRole('dialog')).toBe(null);
  });

  it('mantiene el aviso de nivel inexistente sin iniciar una partida', function () {
    const createGame = vi.spyOn(engine, 'createGame');

    try {
      renderGame(createMockState(), '/play/not-a-level');

      expect(
        screen.getByRole('heading', {
          name: 'Ese nivel no existe',
        }),
      ).toBeTruthy();

      expect(screen.getByTestId('path').textContent).toBe('/play/not-a-level');

      expect(
        screen.queryByRole('group', {
          name: 'Tablero de ajedrez',
        }),
      ).toBe(null);

      expect(createGame).not.toHaveBeenCalled();
    } finally {
      createGame.mockRestore();
    }
  });
});
