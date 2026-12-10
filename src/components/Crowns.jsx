import styles from './Crowns.module.css';

/**
 * Representa visualmente una puntuación de 0 a 3 coronas.
 *
 * @param {object} props
 * @param {number} props.count Coronas obtenidas.
 * @param {'small' | 'large'} [props.size='small'] Tamaño.
 */
export default function Crowns({ count = 0, size = 'small' }) {
  const safeCount = Number.isInteger(count) ? Math.max(0, Math.min(3, count)) : 0;

  const sizeClass = size === 'large' ? styles.large : styles.small;

  return (
    <span
      className={`${styles.crowns} ${sizeClass}`}
      role="img"
      aria-label={`${safeCount} de 3 coronas`}
    >
      {[1, 2, 3].map((number) => (
        <svg
          key={number}
          viewBox="0 0 32 32"
          className={`${styles.crown} ${number <= safeCount ? styles.earned : styles.empty}`}
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M4 10 L10 16 L16 5 L22 16
               L28 10 L25 25 H7 Z"
            strokeLinejoin="round"
          />

          <path d="M8 21 H24" fill="none" />

          <circle cx="4" cy="9" r="2" />
          <circle cx="16" cy="4" r="2" />
          <circle cx="28" cy="9" r="2" />
        </svg>
      ))}
    </span>
  );
}
