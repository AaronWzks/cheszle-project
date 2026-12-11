import { describe, it, expect } from 'vitest';
import { isLastLevelOfGroup } from './trophies';
import levels from '../engine/levels.json';

const catalog = [
  { id: 'easy-1', difficulty: 'easy' },
  { id: 'easy-2', difficulty: 'easy' },
  { id: 'medium-1', difficulty: 'medium' },
  { id: 'hard-1', difficulty: 'hard' },
  { id: 'hard-2', difficulty: 'hard' },
];

describe('isLastLevelOfGroup', function () {
  it('es verdadero solo para el último nivel de cada dificultad', function () {
    expect(isLastLevelOfGroup(catalog, 'easy-1')).toBe(false);
    expect(isLastLevelOfGroup(catalog, 'easy-2')).toBe(true);
    expect(isLastLevelOfGroup(catalog, 'medium-1')).toBe(true);
    expect(isLastLevelOfGroup(catalog, 'hard-1')).toBe(false);
    expect(isLastLevelOfGroup(catalog, 'hard-2')).toBe(true);
  });

  it('es falso para un nivel que no existe', function () {
    expect(isLastLevelOfGroup(catalog, 'no-existe')).toBe(false);
  });

  it('en el catálogo real hay exactamente un nivel con trofeo por dificultad', function () {
    const withTrophy = levels.filter((level) => isLastLevelOfGroup(levels, level.id));

    expect(withTrophy.map((level) => level.difficulty).sort()).toEqual(['easy', 'hard', 'medium']);
  });
});
