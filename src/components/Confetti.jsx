import styles from './Confetti.module.css';
import { createPieces } from './confettiPieces';

/**
 * Lluvia de confeti para celebrar que se ha superado un nivel.
 * Es solo decorativa: no recibe clics ni la leen los lectores de pantalla,
 * y no se muestra si el usuario ha pedido reducir el movimiento.
 * @param {object} props
 * @param {number} [props.count=80] Número de trocitos.
 */
export default function Confetti({ count = 80 }) {
  const pieces = createPieces(count);

  return (
    <div className={styles.confetti} aria-hidden="true" data-testid="confetti">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className={`${styles.piece} ${piece.round ? styles.round : ''}`}
          style={{
            left: `${piece.left}%`,
            backgroundColor: piece.color,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            '--drift': `${piece.drift}px`,
            '--rotation': `${piece.rotation}deg`,
          }}
        />
      ))}
    </div>
  );
}
