import { useId } from 'react';
import styles from './Trophy.module.css';
import { getTrophy } from './trophies';

/**
 * Dibujo del trofeo con degradado metálico.
 * @param {object} props
 * @param {'easy' | 'medium' | 'hard'} [props.difficulty='easy'] Dificultad del nivel.
 * @param {string} [props.className] Clase extra (tamaño, animación…).
 */
export default function Trophy({ difficulty = 'easy', className = '' }) {
  const trophy = getTrophy(difficulty);
  // useId devuelve caracteres como «:» que no valen dentro de url(#…).
  const gradientId = `trofeo-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const fill = `url(#${gradientId})`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${styles.trophy} ${className}`}
      role="img"
      aria-label={trophy.label}
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={trophy.light} />
          <stop offset="45%" stopColor={trophy.base} />
          <stop offset="100%" stopColor={trophy.dark} />
        </linearGradient>
      </defs>
      {/* Asas */}
      <path className={styles.handle} d="M16 14 H8 C8 26 12 30 20 31" stroke={trophy.dark} />
      <path className={styles.handle} d="M48 14 H56 C56 26 52 30 44 31" stroke={trophy.dark} />
      {/* Copa */}
      <path
        className={styles.metal}
        fill={fill}
        stroke={trophy.dark}
        d="M16 8 H48 V20 C48 31 41 38 32 38 C23 38 16 31 16 20 Z"
      />
      {/* Estrella en la copa */}
      <path
        className={styles.star}
        d="M32 14 L34.4 19 L39.8 19.6 L35.8 23.2 L36.9 28.6 L32 25.9 L27.1 28.6 L28.2 23.2 L24.2 19.6 L29.6 19 Z"
      />
      {/* Brillo */}
      <path className={styles.shine} d="M21 13 V20 C21 25 23 29 26 31" />
      {/* Pie */}
      <path className={styles.metal} fill={fill} stroke={trophy.dark} d="M28 38 H36 V46 H28 Z" />
      <path className={styles.metal} fill={fill} stroke={trophy.dark} d="M20 46 H44 L46 56 H18 Z" />
    </svg>
  );
}
