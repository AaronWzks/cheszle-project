import { loadProgress } from './storage';

/** Duración de una corchea en segundos (84 pulsaciones por minuto). */
const STEP = 60 / 84 / 2;

/** Pasos por compás: un acorde por compás. */
const STEPS_PER_BAR = 8;

/** Volumen general de la música, por debajo de los efectos. */
const VOLUME = 0.05;

/** Cuánto tiempo por delante se programan las notas. */
const LOOKAHEAD = 0.3;

/** Cada cuánto revisa el programador si hay notas nuevas que encolar. */
const TICK_MS = 100;

const FADE = 0.6;

/**
 * Progresión La menor – Fa – Do – Sol en notas MIDI.
 * `notes` son las del arpegio y `bass` la nota grave del compás.
 */
const CHORDS = [
  { bass: 45, notes: [57, 60, 64, 69] },
  { bass: 41, notes: [57, 60, 65, 69] },
  { bass: 48, notes: [55, 60, 64, 67] },
  { bass: 43, notes: [55, 59, 62, 67] },
];

/** Orden en que suenan las notas del acorde en cada compás. */
const PATTERN = [0, 1, 2, 3, 2, 1, 2, 1];

let audioContext = null;
let master = null;
let timer = null;
let step = 0;
let nextTime = 0;

/**
 * Convierte una nota MIDI en su frecuencia en hercios.
 * @param {number} midi
 * @returns {number}
 */
export function midiToFrequency(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Programa una nota con ataque corto y caída suave, como una caja de música.
 * @param {number} midi Nota MIDI.
 * @param {number} time Instante de inicio en el reloj del contexto.
 * @param {OscillatorType} type Forma de onda.
 * @param {number} level Volumen relativo de la nota.
 * @param {number} length Duración de la caída en segundos.
 */
function playNote(midi, time, type, level, length) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(midiToFrequency(midi), time);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(level, time + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + length);

  oscillator.connect(gain);
  gain.connect(master);

  oscillator.onended = function () {
    oscillator.disconnect();
    gain.disconnect();
  };

  oscillator.start(time);
  oscillator.stop(time + length);
}

/** Encola las notas que deben sonar dentro de la ventana de anticipación. */
function schedule() {
  while (nextTime < audioContext.currentTime + LOOKAHEAD) {
    const bar = Math.floor(step / STEPS_PER_BAR) % CHORDS.length;
    const position = step % STEPS_PER_BAR;
    const chord = CHORDS[bar];

    playNote(chord.notes[PATTERN[position]] + 12, nextTime, 'triangle', 0.5, STEP * 2.5);

    if (position === 0) {
      playNote(chord.bass, nextTime, 'sine', 0.7, STEP * STEPS_PER_BAR);
    }

    step += 1;
    nextTime += STEP;
  }
}

/** Reanuda el contexto si el navegador lo dejó en pausa. */
function resumeContext() {
  if (audioContext !== null && audioContext.state === 'suspended') {
    audioContext.resume().catch(function () {
      // El navegador puede impedir el audio hasta que el jugador interactúe.
    });
  }
}

/**
 * Indica si la música está sonando.
 * @returns {boolean}
 */
export function isMusicPlaying() {
  return timer !== null;
}

/**
 * Empieza la música de fondo en bucle. Si el navegador no tiene audio, no hace nada.
 * @returns {void}
 */
export function startMusic() {
  if (timer !== null) {
    resumeContext();
    return;
  }

  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;

    if (AudioContext === undefined) {
      return;
    }

    if (audioContext === null) {
      audioContext = new AudioContext();
    }

    resumeContext();

    const now = audioContext.currentTime;

    master = audioContext.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(VOLUME, now + FADE);
    master.connect(audioContext.destination);

    step = 0;
    nextTime = now + 0.05;

    schedule();
    timer = setInterval(schedule, TICK_MS);
  } catch {
    // Un fallo de audio no debe interrumpir el juego.
    stopMusic();
  }
}

/**
 * Detiene la música con un fundido breve.
 * @returns {void}
 */
export function stopMusic() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }

  if (master === null) {
    return;
  }

  const fading = master;
  master = null;

  try {
    const now = audioContext.currentTime;

    fading.gain.cancelScheduledValues(now);
    fading.gain.setValueAtTime(fading.gain.value, now);
    fading.gain.linearRampToValueAtTime(0, now + FADE);

    setTimeout(function () {
      fading.disconnect();
    }, FADE * 1000);
  } catch {
    // Un fallo de audio no debe interrumpir el juego.
  }
}

/**
 * Pone o quita la música según el ajuste guardado.
 * @returns {void}
 */
export function syncMusic() {
  if (loadProgress().settings.music) {
    startMusic();
  } else {
    stopMusic();
  }
}
