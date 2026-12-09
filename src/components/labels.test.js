import { describe, it, expect } from 'vitest';
import { getInvalidMoveText, getPieceName, getSquareName } from './labels';

describe('labels (4.B2)', function () {
  it.each([
    ['knight', 'white', 'caballo blanco'],
    ['rook', 'black', 'torre negra'],
    ['queen', 'white', 'reina blanca'],
    ['pawn', 'black', 'peón negro'],
  ])('%s %s se lee «%s»', function (type, color, expected) {
    expect(getPieceName(type, color)).toBe(expected);
  });

  it.each([
    [0, 7, 'a1'],
    [7, 0, 'h8'],
    [4, 4, 'e4'],
  ])('la casilla (%s, %s) se llama %s', function (x, y, expected) {
    expect(getSquareName(x, y, 8)).toBe(expected);
  });
});

describe('getInvalidMoveText (4.B3)', function () {
  it.each([
    ['queen', false, 'La reina no puede ir a esa casilla.'],
    ['bishop', false, 'El alfil no puede ir a esa casilla.'],
    ['rook', true, 'Tu rey quedaría en jaque.'],
  ])('%s, rey en jaque: %s', function (type, kingInCheck, expected) {
    expect(getInvalidMoveText(type, kingInCheck)).toBe(expected);
  });
});
