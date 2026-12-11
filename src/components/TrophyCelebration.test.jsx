import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import TrophyCelebration from './TrophyCelebration';
import { CELEBRATION_MS } from './trophies';

afterEach(function () {
  vi.useRealTimers();
});

describe('TrophyCelebration', function () {
  it('muestra el trofeo y el metal de la dificultad', function () {
    render(<TrophyCelebration difficulty="hard" />);

    expect(
      screen.getByRole('img', { name: 'Trofeo de oro: niveles difíciles completados' }),
    ).toBeTruthy();
    expect(screen.getByText('¡Trofeo de oro!')).toBeTruthy();
  });

  it('desaparece sola cuando termina la animación', function () {
    vi.useFakeTimers();
    render(<TrophyCelebration difficulty="medium" />);

    act(function () {
      vi.advanceTimersByTime(CELEBRATION_MS - 1);
    });
    expect(screen.getByTestId('trophy-celebration')).toBeTruthy();

    act(function () {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByTestId('trophy-celebration')).toBeNull();
  });

  it('dura unos dos segundos (más la aparición de la ventana)', function () {
    expect(CELEBRATION_MS).toBe(2200);
  });
});
