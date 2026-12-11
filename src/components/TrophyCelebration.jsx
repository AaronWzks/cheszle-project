import { useEffect, useState } from 'react';
import Trophy from './Trophy';
import { CELEBRATION_MS, getTrophy } from './trophies';
import styles from './TrophyCelebration.module.css';

const SPARKLES = 12;

/**
 * Celebración a pantalla completa: el trofeo aparece en el centro con rayos de luz
 * y destellos, y a los dos segundos desaparece solo.
 * No recibe clics, así que no bloquea los botones de la ventana de resultado.
 * @param {object} props
 * @param {'easy' | 'medium' | 'hard'} [props.difficulty='easy'] Dificultad del nivel.
 */
export default function TrophyCelebration({ difficulty = 'easy' }) {
  const [visible, setVisible] = useState(true);
  const trophy = getTrophy(difficulty);

  useEffect(function () {
    const timer = setTimeout(function () {
      setVisible(false);
    }, CELEBRATION_MS);

    return function () {
      clearTimeout(timer);
    };
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <div
      className={styles.overlay}
      data-testid="trophy-celebration"
      style={{ '--metal': trophy.base, '--metal-claro': trophy.light }}
    >
      <div className={styles.stage}>
        <div className={styles.rays} aria-hidden="true" />
        <div className={styles.glow} aria-hidden="true" />
        <div className={styles.ring} aria-hidden="true" />

        <div className={styles.sparkles} aria-hidden="true">
          {Array.from({ length: SPARKLES }, function (_, index) {
            return (
              <span
                key={index}
                className={styles.sparkle}
                style={{ '--angle': `${(360 / SPARKLES) * index}deg` }}
              />
            );
          })}
        </div>

        <div className={styles.trophyWrap}>
          <Trophy difficulty={difficulty} className={styles.trophy} />
        </div>

        <p className={styles.label}>¡Trofeo de {trophy.name}!</p>
      </div>
    </div>
  );
}
