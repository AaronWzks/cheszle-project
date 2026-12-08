import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import HUD from './HUD';
import { GameProvider, useGame } from '../state/GameContext';
import { createMockState } from '../engine/mockState';

// jsdom no implementa showModal ni close.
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
  HTMLDialogElement.prototype.showModal = originalShowModal;
  HTMLDialogElement.prototype.close = originalClose;
});

// Jugada que lleva al rey a la casilla objetivo y termina la partida.
function FinishButton() {
  const { dispatch } = useGame();
  const move = { from: { x: 4, y: 0 }, to: { x: 4, y: 1 } };

  return (
    <button type="button" onClick={() => dispatch({ type: 'MOVE', move })}>
      terminar
    </button>
  );
}

function renderHUD(changes) {
  render(
    <MemoryRouter initialEntries={['/game']}>
      <GameProvider initial={{ ...createMockState(), ...changes }}>
        <Routes>
          <Route
            path="/game"
            element={
              <HUD>
                <FinishButton />
              </HUD>
            }
          />
          <Route path="/levels" element={<p>lista de niveles</p>} />
        </Routes>
      </GameProvider>
    </MemoryRouter>,
  );
}

const press = (name) => fireEvent.click(screen.getByRole('button', { name }));

describe('HUD: confirmar Salir y Reiniciar (4.B3)', function () {
  it('Reiniciar pregunta si la partida está empezada, y se puede cancelar', function () {
    renderHUD({ moveCount: 3 });

    press('Reiniciar');
    expect(screen.getByRole('dialog', { name: '¿Reiniciar la partida?' })).toBeTruthy();

    press('Seguir jugando');
    expect(screen.queryByRole('dialog')).toBe(null);
    expect(screen.getByText('Movimientos restantes: 17')).toBeTruthy();
  });

  it('al confirmar, Reiniciar empieza la partida de nuevo', function () {
    renderHUD({ moveCount: 3 });

    press('Reiniciar');
    press('Reiniciar partida');

    expect(screen.queryByRole('dialog')).toBe(null);
    expect(screen.getByText('Movimientos restantes: 20')).toBeTruthy();
  });

  it('Salir pregunta si la partida está empezada y sale al confirmar', function () {
    renderHUD({ moveCount: 1 });

    press('Salir');
    expect(screen.queryByText('lista de niveles')).toBe(null);

    press('Salir de la partida');
    expect(screen.getByText('lista de niveles')).toBeTruthy();
  });

  it.each([
    ['sin jugadas hechas', { moveCount: 0 }],
    ['con la partida terminada', { moveCount: 5, status: 'won' }],
  ])('%s sale directamente, sin preguntar', function (_, changes) {
    renderHUD(changes);

    press('Salir');
    expect(screen.getByText('lista de niveles')).toBeTruthy();
  });

  it('la pregunta se cierra si la partida termina mientras está abierta', function () {
    renderHUD({
      moveCount: 1,
      objective: { type: 'reachSquare', target: { x: 4, y: 1 } },
    });

    press('Reiniciar');
    expect(screen.getByRole('dialog')).toBeTruthy();

    press('terminar');
    expect(screen.getByText('Partida terminada')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBe(null);
  });
});

describe('HUD: ayuda durante la partida (4.B3, P6)', function () {
  it('«?» abre «Cómo jugar» y al cerrarla la partida sigue igual', function () {
    renderHUD({ moveCount: 3 });

    press('Cómo jugar');
    expect(screen.getByRole('dialog', { name: 'Cómo jugar' })).toBeTruthy();

    press('Entendido');
    expect(screen.queryByRole('dialog')).toBe(null);
    expect(screen.getByText('Movimientos restantes: 17')).toBeTruthy();
  });

  it('se cierra si la partida termina, y después se puede volver a abrir', function () {
    renderHUD({ objective: { type: 'reachSquare', target: { x: 4, y: 1 } } });

    press('Cómo jugar');
    press('terminar');
    expect(screen.queryByRole('dialog')).toBe(null);

    press('Cómo jugar');
    expect(screen.getByRole('dialog', { name: 'Cómo jugar' })).toBeTruthy();
  });
});
