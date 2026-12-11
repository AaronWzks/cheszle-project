import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Confetti from './Confetti';
import { createPieces } from './confettiPieces';

describe('Confetti', function () {
  it('pinta el número de trocitos pedido', function () {
    render(<Confetti count={12} />);

    const layer = screen.getByTestId('confetti');
    expect(layer.children).toHaveLength(12);
  });

  it('es decorativo: los lectores de pantalla lo ignoran', function () {
    render(<Confetti />);

    expect(screen.getByTestId('confetti').getAttribute('aria-hidden')).toBe('true');
  });

  it('genera siempre los mismos trocitos y dentro de la pantalla', function () {
    const first = createPieces(30);
    const second = createPieces(30);

    expect(first).toEqual(second);

    for (const piece of first) {
      expect(piece.left).toBeGreaterThanOrEqual(0);
      expect(piece.left).toBeLessThan(100);
      expect(piece.delay).toBeGreaterThanOrEqual(0.2);
    }
  });
});
