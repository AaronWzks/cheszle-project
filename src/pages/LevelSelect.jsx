//Link es enlace interno para volver al menú (BOTON) - useNavigate sirve para cambiar de pantalla desde el codigo
import { Link, useNavigate } from 'react-router-dom'; 
//Lista de levels.json
import levels from '../engine/levels.json';
//clases del nuevo CSS - con los CSS-Modules se escriben como styles.targeta y así no chocan con clases de otras pantallas
import styles from './LevelSelect.module.css';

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
 * 2.C4 · Hueco preparado para el candado.
 * TODO 3.A2 (Aarón): devolver true si el nivel todavía no está desbloqueado
 * (por ejemplo, usando loadProgress().unlocked de services/storage.js).
 * De momento todos los niveles están abiertos.
 * @param {string} levelId
 * @returns {boolean}
 */
function isLocked(levelId) {
  void levelId; // se usará en la Fase 3; esta línea evita el aviso de "variable sin usar"
  return false;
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

  function handleLevelClick(levelId) {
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
        {SECTIONS.map((section) => {      //Crea una sección por cada dificultad con su titulo<h2>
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
                    const locked = isLocked(level.id);

                    return (
                      <li key={level.id}> 
                        <button
                          type="button"
                          className={`tarjeta ${styles.tarjeta}`}
                          disabled={locked}
                          onClick={() => handleLevelClick(level.id)}
                        >
                          <span className={styles.cabeceraTarjeta}>
                            <span className="tarjeta__titulo">{level.name}</span>

                            {/* Hueco del candado: siempre ocupa su sitio para que
                                las tarjetas no "salten" cuando Aarón lo active. */}
                            <span className={styles.candado} aria-hidden="true">
                              {locked ? '🔒' : ''}
                            </span>
                          </span>

                          <span className="tarjeta__texto">
                            {getObjectiveText(level.objective)}
                          </span>

                          {locked && <span className={styles.oculto}> (bloqueado)</span>}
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