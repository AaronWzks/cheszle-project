import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { loadProgress, saveProgress } from './storage';

let context;
let AudioContextMock;

function createParam() {
  return {
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  };
}

beforeEach(function () {
  localStorage.clear();
  vi.resetModules();
  vi.useFakeTimers();

  context = {
    currentTime: 0,
    state: 'running',
    destination: {},
    resume: vi.fn().mockResolvedValue(undefined),

    createOscillator: vi.fn(function () {
      return {
        frequency: createParam(),
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
    }),

    createGain: vi.fn(function () {
      return {
        gain: createParam(),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }),
  };

  AudioContextMock = vi.fn(function () {
    return context;
  });

  vi.stubGlobal('AudioContext', AudioContextMock);
  vi.stubGlobal('webkitAudioContext', undefined);
});

afterEach(function () {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('música de fondo', function () {
  it('convierte notas MIDI en frecuencias', async function () {
    const music = await import('./music');

    expect(music.midiToFrequency(69)).toBe(440);
    expect(music.midiToFrequency(81)).toBe(880);
  });

  it('empieza a programar notas y sigue haciéndolo con el tiempo', async function () {
    const music = await import('./music');

    music.startMusic();

    expect(music.isMusicPlaying()).toBe(true);

    const first = context.createOscillator.mock.calls.length;
    expect(first).toBeGreaterThan(0);

    context.currentTime = 2;
    vi.advanceTimersByTime(100);

    expect(context.createOscillator.mock.calls.length).toBeGreaterThan(first);

    music.stopMusic();
  });

  it('no arranca dos veces ni crea un segundo contexto', async function () {
    const music = await import('./music');

    music.startMusic();
    music.startMusic();

    expect(AudioContextMock).toHaveBeenCalledTimes(1);

    music.stopMusic();
  });

  it('al parar deja de programar notas', async function () {
    const music = await import('./music');

    music.startMusic();
    music.stopMusic();

    expect(music.isMusicPlaying()).toBe(false);

    const count = context.createOscillator.mock.calls.length;

    context.currentTime = 5;
    vi.advanceTimersByTime(1000);

    expect(context.createOscillator.mock.calls.length).toBe(count);
  });

  it('sigue el ajuste guardado', async function () {
    const music = await import('./music');

    music.syncMusic();
    expect(music.isMusicPlaying()).toBe(true);

    const progress = loadProgress();
    progress.settings.music = false;
    saveProgress(progress);

    music.syncMusic();
    expect(music.isMusicPlaying()).toBe(false);
  });

  it('reanuda el contexto suspendido aunque ya esté sonando', async function () {
    context.state = 'suspended';
    context.resume.mockRejectedValue(new Error('Reproducción bloqueada.'));

    const music = await import('./music');

    music.startMusic();
    music.startMusic();

    await Promise.resolve();

    expect(context.resume).toHaveBeenCalledTimes(2);

    music.stopMusic();
  });

  it('no falla si el navegador no tiene AudioContext', async function () {
    vi.stubGlobal('AudioContext', undefined);

    const music = await import('./music');

    expect(function () {
      music.startMusic();
    }).not.toThrow();

    expect(music.isMusicPlaying()).toBe(false);
  });

  it('un fallo de la API de audio no se propaga al juego', async function () {
    AudioContextMock.mockImplementation(function () {
      throw new Error('Audio no disponible.');
    });

    const music = await import('./music');

    expect(function () {
      music.startMusic();
    }).not.toThrow();

    expect(music.isMusicPlaying()).toBe(false);
  });
});
