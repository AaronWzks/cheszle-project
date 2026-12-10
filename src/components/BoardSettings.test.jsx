import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Board from './Board';
import Game from '../pages/Game';
import { GameProvider } from '../state/GameContext';
import { createMockState } from '../engine/mockState';
import { createBoard } from '../engine/board';
import { loadProgress, saveProgress } from '../services/storage';

beforeEach(function () {
  localStorage.clear();
});

afterEach(function () {
  localStorage.clear();
});

function createPosition() {
  const state = createMockState();

  state.board = createBoard(8, 8);
  state.board[0][0] = {
    id: 'w-rook',
    type: 'rook',
    color: 'white',
  };
  state.board[3][0] = {
    id: 'b-pawn',
    type: 'pawn',
    color: 'black',
  };

  state.selected = { x: 0, y: 0 };
  state.highlights = [
    { x: 0, y: 1 },
    { x: 0, y: 3 },
  ];

  return state;
}

function renderBoardWithHints(hints) {
  const progress = loadProgress();
  progress.settings.hints = hints;
  saveProgress(progress);

  const initial = createPosition();

  render(
    <GameProvider initial={initial}>
      <Board onSquareClick={function () {}} />
    </GameProvider>,
  );

  return initial;
}

describe('Board: mostrar movimientos posibles', function () {
  it('sin ayudas oculta destinos y capturas, conservando selección y casilla objetivo', function () {
    const initial = renderBoardWithHints(false);
    const squares = screen.getAllByRole('button');

    expect(squares[8].className).not.toMatch(/highlighted|capture/);
    expect(squares[24].className).not.toMatch(/highlighted|capture/);
    expect(squares[0].getAttribute('aria-pressed')).toBe('true');

    expect(
      screen.getByRole('button', {
        name: /casilla objetivo/,
      }),
    ).toBeTruthy();

    expect(initial.highlights).toEqual([
      { x: 0, y: 1 },
      { x: 0, y: 3 },
    ]);
  });

  it('con ayudas muestra tanto el destino vacío como la captura', function () {
    renderBoardWithHints(true);
    const squares = screen.getAllByRole('button');

    expect(squares[8].className).toMatch(/highlighted/);
    expect(squares[24].className).toMatch(/capture/);
  });

  it('el jugador puede seleccionar y capturar aunque los movimientos estén ocultos', function () {
    const progress = loadProgress();
    progress.settings.hints = false;
    progress.settings.sound = false;
    saveProgress(progress);

    const initial = createPosition();
    initial.selected = null;
    initial.highlights = [];

    render(
      <MemoryRouter>
        <GameProvider initial={initial}>
          <Game />
        </GameProvider>
      </MemoryRouter>,
    );

    const board = screen.getByRole('group', {
      name: 'Tablero de ajedrez',
    });

    const squares = within(board).getAllByRole('button');

    fireEvent.click(squares[0]);

    expect(squares[0].getAttribute('aria-pressed')).toBe('true');
    expect(squares[8].className).not.toMatch(/highlighted|capture/);
    expect(squares[24].className).not.toMatch(/highlighted|capture/);

    fireEvent.click(squares[24]);

    expect(
      within(squares[24]).getByRole('img', {
        name: /^Torre blanc/,
      }),
    ).toBeTruthy();

    expect(within(squares[0]).queryByRole('img')).toBe(null);
    expect(squares[0].getAttribute('aria-pressed')).toBe('false');
  });
});
