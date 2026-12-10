import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useParams } from 'react-router-dom';
import LevelSelect from './LevelSelect';
import levels from '../engine/levels.json';
import { recordLevelVictory, resetProgress } from '../services/storage';

// Pantalla falsa de partida: solo muestra el id que llega en la URL.
function FakeGame() {
  const { id } = useParams();
  return <p>Jugando {id}</p>;
}

function renderLevelSelect() {
  render(
    <MemoryRouter initialEntries={['/levels']}>
      <Routes>
        <Route path="/levels" element={<LevelSelect />} />
        <Route path="/play/:id" element={<FakeGame />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  resetProgress();
});

afterEach(() => {
  resetProgress();
});

describe('LevelSelect (2.C4)', () => {
  it('muestra las tres secciones de dificultad', () => {
    renderLevelSelect();
    expect(screen.getByRole('heading', { name: 'Fácil' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Medio' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Difícil' })).toBeTruthy();
  });

  it('muestra una tarjeta por cada nivel de levels.json', () => {
    renderLevelSelect();
    for (const level of levels) {
      expect(screen.getByRole('button', { name: new RegExp(level.name) })).toBeTruthy();
    }
  });

  it('al pulsar un nivel navega a /play/ID', () => {
    renderLevelSelect();
    const first = levels[0];
    fireEvent.click(screen.getByRole('button', { name: new RegExp(first.name) }));
    expect(screen.getByText(`Jugando ${first.id}`)).toBeTruthy();
  });

  it('muestra la mejor puntuación de un nivel completado', () => {
    recordLevelVictory('easy-1', 'easy-2', 3);
    recordLevelVictory('easy-1', 'easy-2', 1);

    renderLevelSelect();

    const card = screen.getByRole('button', {
      name: /Primer paso/,
    });

    const crowns = within(card).getByRole('img', {
      name: '3 de 3 coronas',
    });

    expect(crowns).toBeTruthy();
  });

  it('permite volver a jugar un nivel completado', () => {
    recordLevelVictory('easy-1', 'easy-2', 3);

    renderLevelSelect();

    const card = screen.getByRole('button', {
      name: /Primer paso/,
    });

    expect(card.disabled).toBe(false);

    fireEvent.click(card);

    expect(screen.getByText('Jugando easy-1')).toBeTruthy();
  });

  it('muestra cero coronas en un nivel todavía no superado', () => {
    renderLevelSelect();

    const card = screen.getByRole('button', {
      name: /Primer paso/,
    });

    expect(
      within(card).getByRole('img', {
        name: '0 de 3 coronas',
      }),
    ).toBeTruthy();
  });
});
