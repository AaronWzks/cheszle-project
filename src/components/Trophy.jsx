import styles from './Trophy.module.css';

/**
 * Metal y nombre del trofeo según la dificultad del nivel ("difficulty" de levels.json).
 */
const TROPHIES = {
  easy: { className: styles.bronze, label: 'Trofeo de bronce: nivel fácil superado' },
  medium: { className: styles.silver, label: 'Trofeo de plata: nivel medio superado' },
  hard: { className: styles.gold, label: 'Trofeo de oro: nivel difícil superado' },
};

/**
 * Trofeo que se entrega al superar un nivel.
 * @param {object} props
 * @param {'easy' | 'medium' | 'hard'} [props.difficulty='easy'] Dificultad del nivel.
 */
export default function Trophy({ difficulty = 'easy' }) {
  const trophy = TROPHIES[difficulty] ?? TROPHIES.easy;

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${styles.trophy} ${trophy.className}`}
      role="img"
      aria-label={trophy.label}
      focusable="false"
    >
      {/* Asas */}
      <path className={styles.handle} d="M16 14 H8 C8 26 12 30 20 31" fill="none" />
      <path className={styles.handle} d="M48 14 H56 C56 26 52 30 44 31" fill="none" />
      {/* Copa */}
      <path className={styles.metal} d="M16 8 H48 V20 C48 31 41 38 32 38 C23 38 16 31 16 20 Z" />
      {/* Brillo */}
      <path className={styles.shine} d="M22 13 V20 C22 25 24 29 27 31" fill="none" />
      {/* Pie */}
      <path className={styles.metal} d="M28 38 H36 V46 H28 Z" />
      <path className={styles.metal} d="M20 46 H44 L46 56 H18 Z" />
    </svg>
  );
}
