import styles from './AIThinking.module.css';

/**
 * TAREA 2.C3 · Indicador «La IA está pensando...»
 *
 * Un spinner (círculo que gira) y un texto. Se ve solo cuando `visible` es true.
 *
 * ¿Por qué no lo quitamos del todo cuando no se ve?
 *   - Si apareciera y desapareciera, el tablero «saltaría» arriba y abajo en
 *     cada turno. Ocultándolo con CSS, el hueco se mantiene siempre.
 *   - role="status" avisa a los lectores de pantalla cuando cambia el texto,
 *     pero solo funciona bien si el elemento ya existía antes del cambio.
 *
 * @param {object} props
 * @param {boolean} props.visible true mientras la IA está pensando (state.aiThinking).
 * @param {string | null} [props.error=null] 4.B3 (P9): por qué no vale la jugada intentada.
 *   Aprovecha este hueco porque nunca coincide con la IA pensando.
 */
export default function AIThinking({ visible, error = null }) {
  const classes = [styles.indicator];
  if (!visible && error === null) {
    classes.push(styles.hidden);
  }

  return (
    <div className={classes.join(' ')} role="status" aria-live="polite">
      {visible && (
        <>
          {/* El spinner es solo decorativo: el lector de pantalla lee el texto. */}
          <span className={styles.spinner} aria-hidden="true" />
          <span>Chester está pensando...</span>
        </>
      )}

      {!visible && error !== null && (
        <span className={styles.error}>
          <span aria-hidden="true">✕ </span>
          {error}
        </span>
      )}
    </div>
  );
}
