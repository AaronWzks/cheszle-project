import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { loadProgress, saveProgress } from './storage';

let oscillator;
let gain;
let context;
let AudioContextMock;

beforeEach(function () {
  localStorage.clear();
  vi.resetModules();

  oscillator = {
    frequency: {
      setValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };

  gain = {
    gain: {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
    disconnect: vi.fn(),
  };

  context = {
    currentTime: 0,
    state: 'running',
    destination: {},
    resume: vi.fn().mockResolvedValue(undefined),

    createOscillator: vi.fn(function () {
      return oscillator;
    }),

    createGain: vi.fn(function () {
      return gain;
    }),
  };

  AudioContextMock = vi.fn(function () {
    return context;
  });

  vi.stubGlobal('AudioContext', AudioContextMock);
  vi.stubGlobal('webkitAudioContext', undefined);
});

afterEach(function () {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('sonido de movimiento', function () {
  it('con sonido desactivado no crea ningún contexto de audio', async function () {
    const progress = loadProgress();
    progress.settings.sound = false;
    saveProgress(progress);

    const sound = await import('./sound');

    expect(sound.playMoveSound()).toBe(undefined);
    expect(AudioContextMock).not.toHaveBeenCalled();
  });

  it('inicia y detiene el tono, libera sus nodos y reutiliza el contexto', async function () {
    const sound = await import('./sound');

    sound.playMoveSound();

    expect(oscillator.start).toHaveBeenCalledTimes(1);
    expect(oscillator.stop).toHaveBeenCalledTimes(1);

    oscillator.onended();

    expect(oscillator.disconnect).toHaveBeenCalledTimes(1);
    expect(gain.disconnect).toHaveBeenCalledTimes(1);

    sound.playMoveSound();

    expect(AudioContextMock).toHaveBeenCalledTimes(1);
    expect(context.createOscillator).toHaveBeenCalledTimes(2);
  });

  it('permite continuar cuando el navegador no ofrece AudioContext', async function () {
    vi.stubGlobal('AudioContext', undefined);

    const sound = await import('./sound');

    expect(function () {
      sound.playMoveSound();
    }).not.toThrow();
  });

  it('un fallo de la API de audio no se propaga al juego', async function () {
    AudioContextMock.mockImplementation(function () {
      throw new Error('Audio no disponible.');
    });

    const sound = await import('./sound');

    expect(function () {
      sound.playMoveSound();
    }).not.toThrow();
  });

  it('gestiona el rechazo del navegador al reanudar el audio', async function () {
    context.state = 'suspended';
    context.resume.mockRejectedValue(new Error('Reproducción bloqueada.'));

    const sound = await import('./sound');

    expect(sound.playMoveSound()).toBe(undefined);

    await Promise.resolve();

    expect(context.resume).toHaveBeenCalledTimes(1);
  });
});

describe('sonidos de fin de partida', function () {
  it('la victoria toca cuatro notas ascendentes', async function () {
    const sound = await import('./sound');

    sound.playWinSound();

    expect(context.createOscillator).toHaveBeenCalledTimes(4);

    const frequencies = oscillator.frequency.setValueAtTime.mock.calls.map((call) => call[0]);

    expect(frequencies).toEqual([...frequencies].sort((a, b) => a - b));
  });

  it('la derrota toca cuatro notas descendentes', async function () {
    const sound = await import('./sound');

    sound.playLoseSound();

    expect(context.createOscillator).toHaveBeenCalledTimes(4);

    const frequencies = oscillator.frequency.setValueAtTime.mock.calls.map((call) => call[0]);

    expect(frequencies).toEqual([...frequencies].sort((a, b) => b - a));
  });

  it('con sonido desactivado no suenan', async function () {
    const progress = loadProgress();
    progress.settings.sound = false;
    saveProgress(progress);

    const sound = await import('./sound');

    sound.playWinSound();
    sound.playLoseSound();

    expect(AudioContextMock).not.toHaveBeenCalled();
  });
});
