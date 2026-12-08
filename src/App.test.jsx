import { describe, it, expect, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';
import { GameProvider } from './state/GameContext';

afterEach(function () {
  window.history.replaceState(null, '', '/');
});

describe('App: rutas (4.B3)', function () {
  it('una URL desconocida lleva al menú', function () {
    window.history.replaceState(null, '', '/ruta-que-no-existe');

    render(
      <GameProvider>
        <App />
      </GameProvider>,
    );

    expect(screen.getByRole('navigation', { name: 'Menú principal' })).toBeTruthy();
    expect(window.location.pathname).toBe('/');
  });
});
