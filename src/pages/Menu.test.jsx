// 3.C2 · Tests del menú principal.
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Menu from './Menu';
import levels from '../engine/levels.json';
import { saveProgress } from '../services/storage';

// jsdom (el navegador falso de los tests) no sabe abrir <dialog>.
// Igual que en Modal.test.jsx, le enseñamos a hacerlo y luego lo dejamos como estaba.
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

// Antes de cada test borramos lo guardado, para empezar siempre sin progreso.
beforeEach(function () {
  localStorage.clear();
});

// Dibuja el menú con pantallas falsas en las demás rutas,
// para comprobar a dónde lleva cada botón.
function renderMenu() {
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<Menu />} />
        <Route path="/levels" element={<p>Pantalla de niveles</p>} />
        <Route path="/settings" element={<p>Pantalla de ajustes</p>} />
        <Route path="/play/:id" element={<p>Pantalla de partida</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Menu (3.C2)', function () {
  it('muestra el logotipo de Cheszle y los tres botones', function () {
    renderMenu();
    expect(screen.getByRole('heading', { name: 'Cheszle' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Cheszle' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Jugar' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ajustes' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cómo jugar' })).toBeTruthy();
  });

  it('«Jugar» lleva a la selección de nivel', function () {
    renderMenu();
    fireEvent.click(screen.getByRole('link', { name: 'Jugar' }));
    expect(screen.getByText('Pantalla de niveles')).toBeTruthy();
  });

  it('«Ajustes» lleva a la pantalla de ajustes', function () {
    renderMenu();
    fireEvent.click(screen.getByRole('link', { name: 'Ajustes' }));
    expect(screen.getByText('Pantalla de ajustes')).toBeTruthy();
  });

  it('«Cómo jugar» abre la ayuda y «Entendido» la cierra', function () {
    renderMenu();
    fireEvent.click(screen.getByRole('button', { name: 'Cómo jugar' }));

    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'OBJETIVO' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'LAS PIEZAS' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'OBSTÁCULOS' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Entendido' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

    it('«Sobre Cheszle» abre los créditos y permite volver al menú', () => {
    renderMenu();
    fireEvent.click(screen.getByRole('button', { name: 'Sobre Cheszle' }));

    const credits = within(screen.getByRole('dialog', { name: 'Sobre Cheszle' }));
    expect(credits.getByText('Proyecto final de DAM · Grupo 6')).toBeTruthy();
    expect(credits.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'María José Rubio',
      'Adrián Castan',
      'Aaron Sánchez',
    ]);
    const repo = credits.getByRole('link');
    expect(repo.href).toBe('https://github.com/AaronWzks/cheszle-project');
    expect(repo.target).toBe('_blank');

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('link', { name: 'Jugar' })).toBeTruthy();
  });

  it('con progreso muestra «Continuar» y lleva al último nivel desbloqueado', function () {
    const firstLevel = levels[0];
    saveProgress({
      unlocked: [firstLevel.id],
      completed: [firstLevel.id],
      settings: { sound: true, hints: true },
    });

    renderMenu();
    expect(screen.queryByRole('link', { name: 'Jugar' })).toBeNull();

    const continuar = screen.getByRole('link', { name: /Continuar/ });
    expect(continuar.textContent).toContain(`Nivel 1 · ${firstLevel.name}`);

    fireEvent.click(continuar);
    expect(screen.getByText('Pantalla de partida')).toBeTruthy();
  });
});
