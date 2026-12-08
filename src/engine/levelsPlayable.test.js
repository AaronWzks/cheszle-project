/**
 * TAREA 3.C4 · Tests de los niveles
 *
 * ¿Para qué sirve este archivo?
 * levels.test.js ya revisa que el JSON "tenga buena pinta" (campos, tipos...).
 * Este archivo va un paso más allá: para CADA nivel de levels.json intenta
 * CREAR LA PARTIDA DE VERDAD con createGame() y comprueba que se puede jugar.
 * Si alguien añade un nivel roto, este test falla y la CI (GitHub Actions)
 * bloquea el Pull Request antes de que el error llegue al juego.
 *
 * Se ejecuta con:  npx vitest run src/engine/levelsPlayable.test.js
 */

// 1) IMPORTS: traemos las herramientas que vamos a usar.
//    - describe / it / expect vienen de Vitest (la librería de tests del proyecto).
import { describe, it, expect } from 'vitest';
//    - levels: la lista de niveles. Al importar un .json, Vite lo convierte
//      automáticamente en un array de objetos de JavaScript.
import levels from './levels.json';
//    - createGame: la función del motor que crea una partida a partir de un id.
import { createGame } from './index';
//    - Funciones auxiliares del tablero (board.js):
//      findPiece -> busca la primera pieza que cumpla una condición.
//      getPiece  -> devuelve la pieza de una casilla (o null si está vacía).
//      isInside  -> dice si una casilla {x, y} está dentro del tablero.
import { findPiece, getPiece, isInside } from './board';
//    - getAllLegalMoves: todas las jugadas legales de un color (rules.js).
import { getAllLegalMoves, isInCheck } from './rules';

// 2) describe.each(levels) repite TODO el bloque una vez por cada nivel.
//    En el título, '$id' se sustituye por level.id, así en la consola
//    verás "nivel easy-1", "nivel easy-2"... y sabrás cuál ha fallado.
describe.each(levels)('nivel $id', (level) => {
  // Test 1: crear la partida no debe "explotar".
  // Ojo: a expect le pasamos una FUNCIÓN flecha () => createGame(...),
  // no el resultado. Así Vitest puede ejecutarla él y capturar el error.
  it('createGame no lanza error', () => {
    expect(() => createGame(level.id)).not.toThrow();
  });

  // Test 2: el código del plan, ampliado con la comprobación del objetivo.
  it('se puede cargar y jugar', () => {
    const state = createGame(level.id);

    // a) Hay un rey blanco en el tablero.
    //    La condición (p) => ... se ejecuta con cada pieza; findPiece devuelve
    //    { x, y, piece } si encuentra una, o null si no. toBeTruthy() falla con null.
    const whiteKing = findPiece(state.board, (p) => p.type === 'king' && p.color === 'white');
    expect(whiteKing).toBeTruthy();

    // b) Si el objetivo es llegar a una casilla, esa casilla está dentro del tablero.
    //    (El objetivo 'checkmate' no tiene casilla, por eso usamos el if.)
    if (state.objective.type === 'reachSquare') {
      expect(isInside(state.board, state.objective.target)).toBe(true);
    }

    // c) Las blancas (el jugador) tienen al menos un movimiento legal.
    //    getAllLegalMoves devuelve un array de jugadas; .length es cuántas hay.
    expect(getAllLegalMoves(state, 'white').length).toBeGreaterThan(0);
  });

  // Test 3 (extra, recomendado): createGame coloca de verdad las piezas del nivel.
  // ¿Por qué? Así nos aseguramos de que el tablero que ve el jugador es el que
  // está escrito en levels.json (mismo tamaño y cada pieza en su casilla).
  // Si algún día alguien cambia createGame y deja de cargar bien los niveles,
  // este test lo detecta aunque los anteriores sigan pasando.
  it('createGame coloca las piezas del nivel en su casilla', () => {
    const state = createGame(level.id);

    expect(state.levelId).toBe(level.id);
    // El tablero es una matriz [y][x]: nº de filas = alto, nº de columnas = ancho.
    expect(state.board.length).toBe(level.size.height);
    expect(state.board[0].length).toBe(level.size.width);

    // for...of recorre las piezas del JSON una a una.
    for (const piece of level.pieces) {
      const placed = getPiece(state.board, { x: piece.x, y: piece.y });
      // ?. evita un error si la casilla está vacía (placed === null):
      // en ese caso placed?.id vale undefined y el expect falla con un mensaje claro.
      expect(placed?.id).toBe(piece.id);
    }
  });

  // Test 4 · Test que resuelve un fallo del juego mediante el cual, algunos niveles  
  // comenzaban con el rey en jaque.
  it('ningún rey empieza en jaque', () => {
    const state = createGame(level.id);
    expect(isInCheck(state.board, 'white', [])).toBe(false);
    expect(isInCheck(state.board, 'black', [])).toBe(false);
  });
});