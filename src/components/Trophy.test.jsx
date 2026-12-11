import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Trophy from './Trophy';

describe('Trophy', function () {
  it.each([
    ['easy', 'Trofeo de bronce: niveles fáciles completados'],
    ['medium', 'Trofeo de plata: niveles medios completados'],
    ['hard', 'Trofeo de oro: niveles difíciles completados'],
  ])('muestra el trofeo de la dificultad %s', function (difficulty, label) {
    render(<Trophy difficulty={difficulty} />);

    expect(screen.getByRole('img', { name: label })).toBeTruthy();
  });

  it('usa el trofeo de bronce si la dificultad no es conocida', function () {
    render(<Trophy difficulty="otra" />);

    expect(screen.getByRole('img', { name: /bronce/ })).toBeTruthy();
  });
});
