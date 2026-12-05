import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useParams } from 'react-router-dom';
import LevelSelect from './LevelSelect';
import levels from '../engine/levels.json';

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
});