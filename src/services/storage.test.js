import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { loadProgress, saveProgress, resetProgress, recordLevelVictory } from './storage';

const DEFAULT_PROGRESS = {
  unlocked: ['easy-1'],
  completed: [],
  crowns: {},
  settings: {
    sound: true,
    music: true,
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
      crowns: {
        'easy-1': 2,
      },
      settings: {
        sound: false,
        music: false,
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

describe('sistema de coronas', function () {
  it('guarda las coronas de una victoria', function () {
    recordLevelVictory('easy-1', 'easy-2', 2);

    expect(loadProgress().crowns['easy-1']).toBe(2);
  });

  it('actualiza el récord cuando se mejora', function () {
    recordLevelVictory('easy-1', 'easy-2', 1);
    recordLevelVictory('easy-1', 'easy-2', 3);

    expect(loadProgress().crowns['easy-1']).toBe(3);
  });

  it('conserva el récord cuando se empeora', function () {
    recordLevelVictory('easy-1', 'easy-2', 3);
    recordLevelVictory('easy-1', 'easy-2', 1);

    expect(loadProgress().crowns['easy-1']).toBe(3);
  });

  it('no acumula coronas entre intentos', function () {
    recordLevelVictory('easy-1', 'easy-2', 2);
    recordLevelVictory('easy-1', 'easy-2', 2);

    expect(loadProgress().crowns['easy-1']).toBe(2);
  });

  it('guarda las coronas de cada nivel por separado', function () {
    recordLevelVictory('easy-1', 'easy-2', 3);
    recordLevelVictory('easy-2', 'easy-3', 2);

    expect(loadProgress().crowns).toEqual({
      'easy-1': 3,
      'easy-2': 2,
    });
  });

  it('desbloquea el siguiente nivel', function () {
    recordLevelVictory('easy-1', 'easy-2', 2);

    expect(loadProgress().unlocked).toContain('easy-2');
  });

  it('marca el nivel como completado', function () {
    recordLevelVictory('easy-1', 'easy-2', 2);

    expect(loadProgress().completed).toContain('easy-1');
  });

  it('no duplica niveles al repetir una victoria', function () {
    recordLevelVictory('easy-1', 'easy-2', 1);
    recordLevelVictory('easy-1', 'easy-2', 3);

    expect(loadProgress().completed).toEqual(['easy-1']);

    expect(loadProgress().unlocked).toEqual(['easy-1', 'easy-2']);
  });

  it('rechaza puntuaciones inválidas', function () {
    recordLevelVictory('easy-1', 'easy-2', 0);
    recordLevelVictory('easy-1', 'easy-2', 4);
    recordLevelVictory('easy-1', 'easy-2', -1);
    recordLevelVictory('easy-1', 'easy-2', 1.5);

    expect(loadProgress().crowns).toEqual({});
    expect(loadProgress().completed).toEqual([]);
  });

  it('una derrota no elimina el récord anterior', function () {
    recordLevelVictory('easy-1', 'easy-2', 3);
    recordLevelVictory('easy-1', 'easy-2', 0);

    expect(loadProgress().crowns['easy-1']).toBe(3);
  });

  it('permite completar el último nivel', function () {
    recordLevelVictory('hard-3', null, 3);

    expect(loadProgress().crowns['hard-3']).toBe(3);
    expect(loadProgress().unlocked).not.toContain(null);
  });

  it('migra las partidas antiguas', function () {
    localStorage.setItem(
      'chess-progress-v1',
      JSON.stringify({
        unlocked: ['easy-1', 'easy-2'],
        completed: ['easy-1'],
      }),
    );

    expect(loadProgress().crowns).toEqual({
      'easy-1': 1,
    });
  });

  it('conserva los ajustes al registrar una victoria', function () {
    const progress = loadProgress();

    progress.settings.sound = false;

    saveProgress(progress);

    recordLevelVictory('easy-1', 'easy-2', 3);

    expect(loadProgress().settings.sound).toBe(false);
  });

  it('conserva las coronas al cambiar los ajustes', function () {
    recordLevelVictory('easy-1', 'easy-2', 3);

    const progress = loadProgress();

    progress.settings.hints = false;

    saveProgress(progress);

    expect(loadProgress().crowns['easy-1']).toBe(3);
  });

  it('elimina las coronas al borrar el progreso', function () {
    recordLevelVictory('easy-1', 'easy-2', 3);

    resetProgress();

    expect(loadProgress()).toEqual(DEFAULT_PROGRESS);
  });
});
