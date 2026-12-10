//Link es enlace interno para volver al menú (BOTON) - useNavigate sirve para cambiar de pantalla desde el codigo
import { Link, useNavigate } from 'react-router-dom';
//Lista de levels.json
import levels from '../engine/levels.json';
//clases del nuevo CSS - con los CSS-Modules se escriben como styles.targeta y así no chocan con clases de otras pantallas
import styles from './LevelSelect.module.css';
// Permite acceder al progreso guardado
import { loadProgress } from '../services/storage';
import Crowns from '../components/Crowns';

/**
 * 2.C4 · Las tres secciones de la pantalla, en el orden en que se muestran.
 * `key` es el valor que aparece en el campo "difficulty" de levels.json
 * y `title` es el texto que ve el jugador.
 */
const SECTIONS = [
  { key: 'easy', title: 'Fácil' },
  { key: 'medium', title: 'Medio' },
  { key: 'hard', title: 'Difícil' },
];

/**
 * Agrupa los niveles por dificultad.
 * Ejemplo de resultado: { easy: [nivel1, nivel2], medium: [nivel3], hard: [] }
 * @param {object[]} allLevels Lista de niveles (la de levels.json).
 * @returns {Record<string, object[]>}
 */
function groupByDifficulty(allLevels) {
  const groups = { easy: [], medium: [], hard: [] };

  for (const level of allLevels) {
    // Si un nivel tuviera una dificultad desconocida, simplemente no se muestra.
    if (groups[level.difficulty]) {
      groups[level.difficulty].push(level);
    }
  }

  return groups;
}

/**
 * Convierte el objetivo del nivel en una frase para el jugador.
 * @param {{ type: string }} objective
 * @returns {string}
 */
function getObjectiveText(objective) {
  if (objective.type === 'reachSquare') {
    return 'Lleva al rey a la casilla marcada.';
  }

  if (objective.type === 'checkmate') {
    return 'Da jaque mate a las negras.';
  }

  return 'Cumple el objetivo del nivel.';
}

/**
 *  Comprueba si el progreso permite jugar el nivel.
 * @param {string} levelId
 * @param {import('../services/storage').Progress} progress
 * @returns {boolean}
 */
function isLocked(levelId, progress) {
  return !progress.unlocked.includes(levelId);
}

/** Ya agrupados una sola vez: levels.json no cambia mientras se usa la app. */
const LEVELS_BY_DIFFICULTY = groupByDifficulty(levels);

/**
 * 2.C4 · Pantalla de selección de nivel.
 * Muestra los niveles en tres secciones (Fácil, Medio, Difícil) y,
 * al pulsar una tarjeta, abre la partida en /play/ID.
 */
export default function LevelSelect() {
  const navigate = useNavigate();
  const progress = loadProgress();

  function handleLevelClick(levelId) {
    if (isLocked(levelId, progress)) {
      return;
    }
    navigate(`/play/${levelId}`);
  }

  return (
    <div className="app">
      <header className="cabecera">
        <Link to="/" className={`btn-cuadro ${styles.volver}`} aria-label="Volver al menú">
          ‹
        </Link>
        <h1 className="cabecera__titulo">Selección de Nivel</h1>
      </header>

      <main className="pantalla">
        {SECTIONS.map((section) => {
          //Crea una sección por cada dificultad con su titulo<h2>
          const sectionLevels = LEVELS_BY_DIFFICULTY[section.key];
          const headingId = `seccion-${section.key}`;

          return (
            <section key={section.key} className={styles.seccion} aria-labelledby={headingId}>
              <h2 id={headingId} className={styles.tituloSeccion}>
                {section.title}
              </h2>

              {sectionLevels.length === 0 ? ( //Si una sección aún no tiene niveles muestra mensaje. Si tiene , crea una lista <ul> con una tarjeta por nivel
                <p className={styles.vacio}>Próximamente habrá niveles aquí.</p>
              ) : (
                <ul className={styles.rejilla}>
                  {sectionLevels.map((level) => {
                    const locked = isLocked(level.id, progress);
                    const completed = progress.completed.includes(level.id);
                    const bestCrowns = progress.crowns[level.id] ?? 0;
                    const classes = ['tarjeta', styles.tarjeta];

                    if (!locked) {
                      if (completed) {
                        classes.push(styles.completado);
                      } else {
                        classes.push(styles.disponible);
                      }
                    }

                    return (
                      <li key={level.id}>
                        <button
                          type="button"
                          className={classes.join(' ')}
                          disabled={locked}
                          onClick={() => handleLevelClick(level.id)}
                        >
                          <span className={styles.cabeceraTarjeta}>
                            <span className="tarjeta__titulo">{level.name}</span>

                            <span className={styles.candado} aria-hidden="true">
                              {locked && '🔒'}
                              {!locked && completed && '✔'}
                            </span>
                          </span>

                          <span className="tarjeta__texto">
                            {getObjectiveText(level.objective)}
                          </span>

                          {!locked && (
                            <span className={styles.coronasNivel}>
                              <Crowns count={bestCrowns} size="small" />
                            </span>
                          )}

                          {locked && <span className={styles.oculto}> (bloqueado)</span>}
                          {completed && <span className={styles.oculto}> (completado)</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}
