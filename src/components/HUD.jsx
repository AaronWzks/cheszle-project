import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isInCheck } from '../engine';
import levels from '../engine/levels.json';
import { useGame } from '../state/GameContext';
import HelpModal from './HelpModal';
import Modal from './Modal';
import styles from './HUD.module.css';

// 4.B3: textos de la confirmación de cada botón de la cabecera.
const CONFIRMATIONS = {
  restart: {
    title: '¿Reiniciar la partida?',
    text: 'Perderás la partida actual y los obstáculos cambiarán de sitio.',
    button: 'Reiniciar partida',
  },
  exit: {
    title: '¿Salir de la partida?',
    text: 'Perderás la partida actual.',
    button: 'Salir de la partida',
  },
};

/**
 * Obtiene el nombre del nivel a partir del id guardado en la partida.
 * @param {string} levelId
 * @returns {string}
 */
function getLevelName(levelId) {
  for (const level of levels) {
    if (level.id === levelId) {
      return level.name;
    }
  }

  return levelId;
}

/**
 * Convierte uno de los dos objetivos del proyecto en una instrucción legible.
 * @param {import('../engine/mockState.js').Objective} objective
 * @returns {string}
 */
function getObjectiveText(objective) {
  if (objective.type === 'reachSquare') {
    return 'Lleva al rey a la casilla marcada.';
  }

  return 'Da jaque mate a las negras.';
}

/**
 * Muestra la información y los controles de la partida alrededor del tablero.
 * Reutiliza las clases y los colores del diseño compartido.
 * @param {object} props
 * @param {import('react').ReactNode} props.children Tablero de la partida.
 */
export default function HUD(props) {
  const game = useGame();
  const state = game.state;
  const dispatch = game.dispatch;
  const navigate = useNavigate();

  const levelName = getLevelName(state.levelId);
  const objectiveText = getObjectiveText(state.objective);
  const playerInCheck = isInCheck(state.board, 'white', state.obstacles);
  const remainingMoves = Math.max(0, state.maxMoves - state.moveCount);

  let turnClass = 'turno';
  let turnText = 'Tu turno';

  if (state.status !== 'playing') {
    turnText = 'Partida terminada'; // 4.B3: ya no le toca a nadie
  } else if (state.turn === 'black') {
    turnClass = 'turno turno--ia';
    turnText = 'Turno de Chester';
  }

  // 4.B3: acción que espera confirmación: 'restart', 'exit' o null si no hay ninguna.
  const [pending, setPending] = useState(null);

  // Solo se pregunta si hay algo que perder: una partida empezada y sin terminar.
  const canLoseGame = state.status === 'playing' && state.moveCount > 0;

  // Si la partida termina con la pregunta abierta (juega la IA), la pregunta sobra.
  if (pending !== null && !canLoseGame) {
    setPending(null);
  }

  // 4.B3 (P6): estado de la partida al abrir la ayuda, o null si está cerrada.
  // Si la partida termina mientras se lee, la ayuda se cierra y deja ver el resultado.
  const [helpStatus, setHelpStatus] = useState(null);

  if (helpStatus !== null && helpStatus !== state.status) {
    setHelpStatus(null);
  }

  function runAction(action) {
    setPending(null);

    if (action === 'restart') {
      dispatch({ type: 'START', levelId: state.levelId });
    } else {
      navigate('/levels');
    }
  }

  function requestAction(action) {
    if (canLoseGame) {
      setPending(action);
    } else {
      runAction(action);
    }
  }

  function handleCancel() {
    setPending(null);
  }

  return (
    <div className="app">
      <header className={`cabecera ${styles.header}`}>
        <button
          type="button"
          className="btn-cuadro"
          aria-label="Salir"
          title="Salir"
          onClick={() => requestAction('exit')}
        >
          ‹
        </button>

        <h1 className="cabecera__titulo">{levelName}</h1>

        <div className={styles.actions}>
          <button
            type="button"
            className="btn-cuadro"
            aria-label="Cómo jugar"
            title="Cómo jugar"
            onClick={() => setHelpStatus(state.status)}
          >
            ?
          </button>

          <button
            type="button"
            className="btn-cuadro"
            aria-label="Reiniciar"
            title="Reiniciar"
            onClick={() => requestAction('restart')}
          >
            ↻
          </button>
        </div>
      </header>

      <main className={`pantalla ${styles.content}`}>
        <section
          className={styles.information}
          aria-label="Información de la partida"
        >
          <p className="objetivo">
            <span
              className={`objetivo__icono ${styles.icon}`}
              aria-hidden="true"
            >
              ★
            </span>

            <span>
              <strong>Objetivo:</strong> {objectiveText}
            </span>
          </p>

          <div
            className={styles.details}
            aria-live="polite"
            aria-atomic="true"
          >
            <p className={turnClass}>{turnText}</p>

            <p className={styles.movements}>
              Movimientos restantes: {remainingMoves}
            </p>
          </div>

          {playerInCheck && (
            <p className="mensaje mensaje--error" role="alert">
              <strong>Tu rey está en jaque.</strong>
            </p>
          )}
        </section>

        {/* 3.C3: envolvemos el tablero (y el aviso de la IA) en un div para
            poder colocarlo al lado del HUD en escritorio y debajo en móvil. */}
        <div className={styles.boardArea}>{props.children}</div>
      </main>

      {helpStatus !== null && <HelpModal onClose={() => setHelpStatus(null)} />}

      {pending !== null && (
        <Modal
          title={CONFIRMATIONS[pending].title}
          text={CONFIRMATIONS[pending].text}
          onClose={handleCancel}
        >
          <div className="fila-botones">
            <button
              type="button"
              className="btn btn--secundario btn--secundario-claro"
              onClick={handleCancel}
            >
              Seguir jugando
            </button>

            <button type="button" className="btn btn--peligro" onClick={() => runAction(pending)}>
              {CONFIRMATIONS[pending].button}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}