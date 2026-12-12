import { loadProgress } from './storage';

let audioContext = null;

/**
 * Devuelve el contexto de audio si el sonido está activado y el navegador lo permite.
 * @returns {AudioContext | null}
 */
function getContext() {
  if (!loadProgress().settings.sound) {
    return null;
  }

  const AudioContext = window.AudioContext || window.webkitAudioContext;

  if (AudioContext === undefined) {
    return null;
  }

  if (audioContext === null) {
    audioContext = new AudioContext();
  }

  if (audioContext.state === 'suspended') {
    audioContext.resume().catch(function () {
      // El navegador puede impedir la reproducción de audio.
    });
  }

  return audioContext;
}

/**
 * Toca una serie de notas, cada una con su frecuencia, inicio y duración.
 * Un fallo de audio no interrumpe el juego.
 * @param {{ frequency: number, at: number, length: number }[]} notes Inicio relativo en segundos.
 * @param {OscillatorType} type Forma de onda.
 * @param {number} volume Volumen inicial de cada nota.
 * @returns {void}
 */
function playTones(notes, type, volume) {
  try {
    const context = getContext();

    if (context === null) {
      return;
    }

    const now = context.currentTime;

    for (const note of notes) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = now + note.at;
      const end = start + note.length;

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(note.frequency, start);

      gain.gain.setValueAtTime(volume, start);
      gain.gain.linearRampToValueAtTime(0, end);

      oscillator.connect(gain);
      gain.connect(context.destination);

      oscillator.onended = function () {
        oscillator.disconnect();
        gain.disconnect();
      };

      oscillator.start(start);
      oscillator.stop(end);
    }
  } catch {
    // Un fallo de audio no debe interrumpir el juego.
  }
}

/**
 * Reproduce un tono al mover si el sonido está activado.
 * Un navegador sin sonido puede continuar con la partida.
 * @returns {void}
 */
export function playMoveSound() {
  playTones([{ frequency: 660, at: 0, length: 0.08 }], 'sine', 0.04);
}

/**
 * Fanfarria ascendente (Do – Mi – Sol – Do agudo) al superar un nivel.
 * @returns {void}
 */
export function playWinSound() {
  playTones(
    [
      { frequency: 523.25, at: 0, length: 0.15 },
      { frequency: 659.25, at: 0.12, length: 0.15 },
      { frequency: 783.99, at: 0.24, length: 0.15 },
      { frequency: 1046.5, at: 0.36, length: 0.5 },
    ],
    'triangle',
    0.08,
  );
}

/**
 * Melodía descendente y grave (Sol – Fa# – Fa – Mi) al perder.
 * @returns {void}
 */
export function playLoseSound() {
  playTones(
    [
      { frequency: 392, at: 0, length: 0.25 },
      { frequency: 369.99, at: 0.25, length: 0.25 },
      { frequency: 349.23, at: 0.5, length: 0.25 },
      { frequency: 329.63, at: 0.75, length: 0.7 },
    ],
    'triangle',
    0.08,
  );
}
