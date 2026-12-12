import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isInCheck } from '../engine';
import levels from '../engine/levels.json';
import { useGame } from '../state/GameContext';
import Settings from '../pages/Settings';
import HelpModal from './HelpModal';
import Modal from './Modal';
import styles from './HUD.module.css';

// Mensajes de las acciones que pueden hacer perder la partida.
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
  home: {
    title: '¿Volver al menú principal?',
    text: 'Perderás el progreso de la partida actual. Conservarás tus niveles y coronas.',
    button: 'Volver al menú',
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

  // Solo hay una ventana abierta. Si Chester termina la partida, se muestra el resultado.
  const [dialog, setDialog] = useState(null);
  const confirmation = CONFIRMATIONS[dialog?.name];

  if (dialog && dialog.status !== state.status) {
    setDialog(null);
  }

  function openDialog(name) {
    setDialog({ name, status: state.status });
  }

  function closeDialog() {
    setDialog(null);
  }

  function openPause() {
    openDialog('pause');
  }

  function runAction(action) {
    closeDialog();

    if (action === 'restart') {
      dispatch({ type: 'START', levelId: state.levelId });
    } else {
      navigate(action === 'home' ? '/' : '/levels');
    }
  }

  function requestAction(action) {
    if (state.status === 'playing' && state.moveCount > 0) {
      openDialog(action);
    } else {
      runAction(action);
    }
  }

  return (
    <div className="app">
      <header className="cabecera">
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

        <button
          type="button"
          className="btn-cuadro"
          aria-label="Pausa"
          title="Pausa"
          onClick={openPause}
        >
          ❚❚
        </button>
      </header>

      <main className={`pantalla ${styles.content}`}>
        <section className={styles.information} aria-label="Información de la partida">
          <p className="objetivo">
            <span className={`objetivo__icono ${styles.icon}`} aria-hidden="true">
              ★
            </span>

            <span>
              <strong>Objetivo:</strong> {objectiveText}
            </span>
          </p>

          <div className={styles.details} aria-live="polite" aria-atomic="true">
            <p className={turnClass}>{turnText}</p>

            <p className={styles.movements}>Movimientos restantes: {remainingMoves}</p>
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

      {dialog?.name === 'pause' && (
        <Modal title="Pausa" text={levelName} onClose={closeDialog}>
          <button type="button" className="btn btn--principal" onClick={closeDialog}>
            Continuar partida
          </button>
          <button
            type="button"
            className="btn btn--secundario btn--secundario-claro"
            onClick={() => openDialog('help')}
          >
            Ayuda
          </button>
          <button
            type="button"
            className="btn btn--secundario btn--secundario-claro"
            onClick={() => openDialog('settings')}
          >
            Ajustes
          </button>
          <button
            type="button"
            className="btn btn--peligro-borde"
            onClick={() => requestAction('restart')}
          >
            Reiniciar partida
          </button>
          <button
            type="button"
            className="btn btn--peligro-borde"
            onClick={() => requestAction('home')}
          >
            Menú principal
          </button>
        </Modal>
      )}

      {dialog?.name === 'help' && <HelpModal onClose={openPause} />}

      {dialog?.name === 'settings' && <Settings onClose={openPause} />}

      {confirmation && (
        <Modal title={confirmation.title} text={confirmation.text} onClose={closeDialog}>
          <div className={`fila-botones ${styles.confirmation}`}>
            <button
              type="button"
              className="btn btn--secundario btn--secundario-claro"
              onClick={closeDialog}
            >
              Seguir jugando
            </button>

            <button
              type="button"
              className="btn btn--peligro"
              onClick={() => runAction(dialog.name)}
            >
              {confirmation.button}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
