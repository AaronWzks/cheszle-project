import { beforeAll, afterAll, beforeEach, afterEach, describe, it, expect } from 'vitest';
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Settings from './Settings';
import { GameProvider, useGame } from '../state/GameContext';
import { DEFAULT_LEVEL_ID } from '../state/gameReducer';
import { createMockState } from '../engine/mockState';
import { loadProgress, saveProgress } from '../services/storage';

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
  document.body.classList.remove('sin-animaciones');
});

afterEach(function () {
  cleanup();
  localStorage.clear();
  document.body.classList.remove('sin-animaciones');
});

function GameProbe() {
  const game = useGame();

  return <output data-testid="game-state">{JSON.stringify(game.state)}</output>;
}

function renderSettings(initial = createMockState()) {
  return render(
    <MemoryRouter>
      <GameProvider initial={initial}>
        <Settings />
        <GameProbe />
      </GameProvider>
    </MemoryRouter>,
  );
}

function saveExistingProgress() {
  const progress = loadProgress();

  progress.unlocked = ['easy-1', 'easy-test-2'];
  progress.completed = ['easy-1'];
  progress.crowns = {
    'easy-1': 3,
  };
  progress.settings = {
    sound: false,
    music: false,
    hints: false,
    animations: false,
  };

  saveProgress(progress);

  return progress;
}

function openResetDialog() {
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Borrar progreso',
    }),
  );

  return screen.getByRole('dialog', {
    name: '¿Borrar progreso?',
  });
}

describe('Settings', function () {
  it('muestra los cuatro ajustes activados cuando no existe progreso guardado', function () {
    renderSettings();

    expect(
      screen.getByRole('checkbox', {
        name: 'Música',
      }).checked,
    ).toBe(true);

    expect(
      screen.getByRole('checkbox', {
        name: 'Sonido',
      }).checked,
    ).toBe(true);

    expect(
      screen.getByRole('checkbox', {
        name: 'Mostrar movimientos posibles',
      }).checked,
    ).toBe(true);

    expect(
      screen.getByRole('checkbox', {
        name: 'Animaciones',
      }).checked,
    ).toBe(true);
  });

  it('guarda cada cambio al momento y conserva los niveles y los demás ajustes', function () {
    const progress = loadProgress();
    progress.unlocked = ['easy-1', 'easy-test-2'];
    progress.completed = ['easy-1'];
    progress.crowns = {
      'easy-1': 3,
    };
    saveProgress(progress);

    renderSettings();

    const changes = [
      { label: 'Sonido', field: 'sound' },
      { label: 'Música', field: 'music' },
      { label: 'Mostrar movimientos posibles', field: 'hints' },
      { label: 'Animaciones', field: 'animations' },
    ];

    for (const change of changes) {
      const previous = loadProgress();

      fireEvent.click(
        screen.getByRole('checkbox', {
          name: change.label,
        }),
      );

      const saved = loadProgress();

      expect(saved.settings).toEqual({
        ...previous.settings,
        [change.field]: false,
      });

      expect(saved.unlocked).toEqual(progress.unlocked);
      expect(saved.completed).toEqual(progress.completed);
      expect(saved.crowns).toEqual(progress.crowns);
    }
  });

  it('recupera las preferencias guardadas al volver a abrir la pantalla', function () {
    const firstView = renderSettings();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Sonido' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mostrar movimientos posibles' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Animaciones' }));

    firstView.unmount();
    renderSettings();

    expect(
      screen.getByRole('checkbox', {
        name: 'Sonido',
      }).checked,
    ).toBe(false);

    expect(
      screen.getByRole('checkbox', {
        name: 'Mostrar movimientos posibles',
      }).checked,
    ).toBe(false);

    expect(
      screen.getByRole('checkbox', {
        name: 'Animaciones',
      }).checked,
    ).toBe(false);
  });

  it('aplica y retira la clase que desactiva las animaciones', function () {
    renderSettings();

    const animations = screen.getByRole('checkbox', {
      name: 'Animaciones',
    });

    expect(document.body.classList.contains('sin-animaciones')).toBe(false);

    fireEvent.click(animations);

    expect(document.body.classList.contains('sin-animaciones')).toBe(true);

    fireEvent.click(animations);

    expect(document.body.classList.contains('sin-animaciones')).toBe(false);
  });

  it('Cancelar cierra la confirmación y conserva el progreso', function () {
    const progress = saveExistingProgress();
    const initial = createMockState();
    initial.moveCount = 4;

    renderSettings(initial);

    const previousGame = screen.getByTestId('game-state').textContent;
    const dialog = openResetDialog();

    expect(loadProgress()).toEqual(progress);

    fireEvent.click(
      within(dialog).getByRole('button', {
        name: 'Cancelar',
      }),
    );

    expect(screen.queryByRole('dialog')).toBe(null);
    expect(loadProgress()).toEqual(progress);
    expect(screen.getByTestId('game-state').textContent).toBe(previousGame);
  });

  it('Escape cierra la confirmación sin borrar el progreso', function () {
    const progress = saveExistingProgress();
    const initial = createMockState();
    initial.moveCount = 4;

    renderSettings(initial);

    const previousGame = screen.getByTestId('game-state').textContent;
    const dialog = openResetDialog();

    fireEvent(dialog, new Event('cancel', { cancelable: true }));

    expect(screen.queryByRole('dialog')).toBe(null);
    expect(loadProgress()).toEqual(progress);
    expect(screen.getByTestId('game-state').textContent).toBe(previousGame);
  });

  it('confirmar restablece el progreso, los ajustes y la partida en memoria', function () {
    saveExistingProgress();

    const initial = createMockState();
    initial.levelId = 'easy-test-2';
    initial.moveCount = 8;
    initial.status = 'won';
    initial.history.push({
      from: { x: 4, y: 0 },
      to: { x: 4, y: 1 },
    });

    renderSettings(initial);

    expect(document.body.classList.contains('sin-animaciones')).toBe(true);

    const dialog = openResetDialog();

    fireEvent.click(
      within(dialog).getByRole('button', {
        name: 'Borrar progreso',
      }),
    );

    expect(screen.queryByRole('dialog')).toBe(null);

    expect(loadProgress()).toEqual({
      unlocked: [DEFAULT_LEVEL_ID],
      completed: [],
      crowns: {},
      settings: {
        sound: true,
        music: true,
        hints: true,
        animations: true,
      },
    });

    expect(
      screen.getByRole('checkbox', {
        name: 'Sonido',
      }).checked,
    ).toBe(true);

    expect(
      screen.getByRole('checkbox', {
        name: 'Mostrar movimientos posibles',
      }).checked,
    ).toBe(true);

    expect(
      screen.getByRole('checkbox', {
        name: 'Animaciones',
      }).checked,
    ).toBe(true);

    expect(document.body.classList.contains('sin-animaciones')).toBe(false);

    const game = JSON.parse(screen.getByTestId('game-state').textContent);

    expect(game.levelId).toBe(DEFAULT_LEVEL_ID);
    expect(game.moveCount).toBe(0);
    expect(game.status).toBe('playing');
    expect(game.history).toEqual([]);
    expect(game.selected).toBe(null);
  });
});
