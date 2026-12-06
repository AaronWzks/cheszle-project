import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { loadProgress, saveProgress } from './storage';

const DEFAULT_PROGRESS = {
  unlocked: ['easy-1'],
  completed: [],
  settings: {
    sound: true,
    hints: true,
    animations: true,
  },
};

beforeEach(function () {
  localStorage.clear();
});

afterEach(function () {
  localStorage.clear();
});

describe('guardado del progreso', function () {
  it('guardar y cargar devuelve la misma estructura', function () {
    const progress = {
      unlocked: ['easy-1', 'easy-test-2'],
      completed: ['easy-1'],
      settings: {
        sound: false,
        hints: false,
        animations: false,
      },
    };

    saveProgress(progress);

    expect(loadProgress()).toEqual(progress);
  });

  it('sin datos guardados devuelve el progreso inicial', function () {
    expect(loadProgress()).toEqual(DEFAULT_PROGRESS);
  });

  it('un JSON corrupto devuelve el progreso inicial sin lanzar un error', function () {
    localStorage.setItem('chess-progress-v1', '{roto');

    expect(function () {
      loadProgress();
    }).not.toThrow();

    expect(loadProgress()).toEqual(DEFAULT_PROGRESS);
  });
});