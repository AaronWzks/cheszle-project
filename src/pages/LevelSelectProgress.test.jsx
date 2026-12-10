import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useParams } from 'react-router-dom';
import LevelSelect from './LevelSelect';
import { loadProgress, saveProgress } from '../services/storage';

vi.mock('../engine/levels.json', function () {
  return {
    default: [
      {
        id: 'easy-1',
        name: 'Primer nivel de prueba',
        difficulty: 'easy',
        objective: { type: 'reachSquare', target: { x: 4, y: 7 } },
      },
      {
        id: 'easy-test-2',
        name: 'Segundo nivel de prueba',
        difficulty: 'easy',
        objective: { type: 'checkmate' },
      },
    ],
  };
});

beforeEach(function () {
  localStorage.clear();
});

afterEach(function () {
  cleanup();
  localStorage.clear();
});

function FakeGame() {
  const params = useParams();

  return <p>Jugando {params.id}</p>;
}

function renderLevelSelect() {
  return render(
    <MemoryRouter initialEntries={['/levels']}>
      <Routes>
        <Route path="/levels" element={<LevelSelect />} />
        <Route path="/play/:id" element={<FakeGame />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('LevelSelect: progreso del jugador', function () {
  it('muestra el candado y no permite abrir un nivel bloqueado', function () {
    renderLevelSelect();

    const first = screen.getByRole('button', {
      name: /Primer nivel de prueba/,
    });

    const second = screen.getByRole('button', {
      name: /Segundo nivel de prueba.*bloqueado/,
    });

    expect(first.disabled).toBe(false);
    expect(second.disabled).toBe(true);
    expect(second.textContent).toContain('🔒');

    fireEvent.click(second);

    expect(
      screen.getByRole('heading', {
        name: 'Selección de Nivel',
      }),
    ).toBeTruthy();

    expect(screen.queryByText('Jugando easy-test-2')).toBe(null);
  });

  it('identifica un nivel completado con el símbolo y el texto accesible', function () {
    const progress = loadProgress();
    progress.completed.push('easy-1');
    saveProgress(progress);

    renderLevelSelect();

    const completed = screen.getByRole('button', {
      name: /Primer nivel de prueba.*completado/,
    });

    expect(completed.disabled).toBe(false);
    expect(completed.textContent).toContain('✔');
  });

  it('permite abrir un nivel que figura entre los desbloqueados', function () {
    const progress = loadProgress();
    progress.unlocked.push('easy-test-2');
    saveProgress(progress);

    renderLevelSelect();

    const second = screen.getByRole('button', {
      name: /Segundo nivel de prueba/,
    });

    expect(second.disabled).toBe(false);

    fireEvent.click(second);

    expect(screen.getByText('Jugando easy-test-2')).toBeTruthy();
  });

  it('recupera las marcas y los desbloqueos guardados al volver a la pantalla', function () {
    const firstView = renderLevelSelect();

    expect(
      screen.getByRole('button', {
        name: /Segundo nivel de prueba/,
      }).disabled,
    ).toBe(true);

    firstView.unmount();

    const progress = loadProgress();
    progress.completed.push('easy-1');
    progress.unlocked.push('easy-test-2');
    saveProgress(progress);

    renderLevelSelect();

    expect(
      screen.getByRole('button', {
        name: /Primer nivel de prueba.*completado/,
      }),
    ).toBeTruthy();

    expect(
      screen.getByRole('button', {
        name: /Segundo nivel de prueba/,
      }).disabled,
    ).toBe(false);
  });
});
