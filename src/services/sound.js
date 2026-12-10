import { loadProgress } from './storage';

let audioContext = null;

/**
 * Reproduce un tono al mover si el sonido está activado.
 * Un navegador sin sonido puede continuar con la partida.
 * @returns {void}
 */
export function playMoveSound() {
  if (!loadProgress().settings.sound) {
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

    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(function () {
        // El navegador puede impedir la reproducción de audio.
      });
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = audioContext.currentTime;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(660, start);

    gain.gain.setValueAtTime(0.04, start);
    gain.gain.linearRampToValueAtTime(0, start + 0.08);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.onended = function () {
      oscillator.disconnect();
      gain.disconnect();
    };

    oscillator.start(start);
    oscillator.stop(start + 0.08);
  } catch {
    // Un fallo de audio no debe interrumpir el juego.
  }
}
