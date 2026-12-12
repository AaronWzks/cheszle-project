import { useEffect, useRef, useState } from 'react';
import Board from '../components/Board';
import { getPiece } from '../engine/board';
import { useGame } from '../state/GameContext';
import HUD from '../components/HUD';
import AIThinking from '../components/AIThinking';
import { getInvalidMoveText } from '../components/labels';
import { getAIMove, isCheckmate, hasAnyLegalMove, leavesKingInCheck } from '../engine';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import Modal from '../components/Modal';
import levels from '../engine/levels.json';
import { loadProgress, recordLevelVictory } from '../services/storage';
import { calculateCrowns } from '../engine/crowns';
import Crowns from '../components/Crowns';
import Confetti from '../components/Confetti';
import TrophyCelebration from '../components/TrophyCelebration';
import { isLastLevelOfGroup } from '../components/trophies';
import crownStyles from '../components/Crowns.module.css';
import { playLoseSound, playMoveSound, playWinSound } from '../services/sound';

const samePos = (a, b) => a !== null && a.x === b.x && a.y === b.y;

/**
 * Devuelve el id del siguiente nivel según el orden del catálogo.
 * @param {string} levelId
 * @returns {string | null} null si no existe un nivel posterior.
 */
function getNextLevelId(levelId) {
  for (let index = 0; index < levels.length - 1; index += 1) {
    if (levels[index].id === levelId) {
      return levels[index + 1].id;
    }
  }

  return null;
}

/**
 * Describe la derrota respetando las comprobaciones de checkStatus.
 * @param {import('../engine/mockState.js').GameState} state
 * @returns {string}
 */
function getDefeatReason(state) {
  // ¿Es el turno de las blancas (el jugador)?
  if (state.turn === 'white') {
    // Rey blanco en jaque y sin escapatoria → jaque mate.
    if (isCheckmate(state, 'white')) {
      return 'Tu rey está en jaque mate.';
    }

    // No hay jaque mate, pero las blancas no pueden mover → AHOGADO de las blancas.
    if (!hasAnyLegalMove(state, 'white')) {
      return 'Ahogado: tu rey no está en jaque, pero no tienes movimientos legales.';
    }
  } else if (state.objective.type === 'checkmate' && !hasAnyLegalMove(state, 'black')) {
    // En un nivel cuyo objetivo es dar jaque mate, el jugador ha dejado
    // a las negras sin jugadas, pero sin jaque → AHOGADO de las negras.
    return 'Ahogado: has dejado a las negras sin movimientos, pero sin jaque mate.';
  }

  // Motivo de la derrota cuando se han gastado todas las jugadas.
  if (state.moveCount >= state.maxMoves) {
    return 'Has superado el límite de jugadas.';
  }

  return 'La partida ha terminado.';
}

/**
 * Muestra el resultado de una partida terminada.
 * Se desmonta al iniciar otra partida.
 */
function GameResult() {
  const game = useGame();
  const state = game.state;
  const dispatch = game.dispatch;
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true);

  const nextLevelId = getNextLevelId(state.levelId);
  const currentLevel = levels.find((level) => level.id === state.levelId);
  const difficulty = currentLevel ? currentLevel.difficulty : 'easy';
  // El trofeo solo se gana al superar el último nivel de un grupo de dificultad.
  const earnsTrophy = state.status === 'won' && isLastLevelOfGroup(levels, state.levelId);
  const earnedCrowns = calculateCrowns(state.maxMoves, state.moveCount, state.status);

  const remainingMoves = Math.max(0, state.maxMoves - state.moveCount);
  let title;
  let text;

  if (state.status === 'won') {
    title = '¡Nivel superado!';
    text = 'Has cumplido el objetivo del nivel.';
  } else {
    title = 'Has perdido';
    text = getDefeatReason(state);
  }

  function handleClose() {
    setIsOpen(false);
  }

  function handleNextLevel() {
    if (nextLevelId !== null) {
      navigate(`/play/${nextLevelId}`);
    }
  }

  function handleRetry() {
    dispatch({ type: 'START', levelId: state.levelId });
  }

  function handleMenu() {
    navigate('/');
  }

  return (
    <>
      {/* 4.B3: si se cierra la ventana con Escape, este botón la vuelve a abrir */}
      <button type="button" className="btn btn--secundario" onClick={() => setIsOpen(true)}>
        Ver resultado
      </button>

      {isOpen && (
        <Modal title={title} text={text} onClose={handleClose}>
          {/* Celebración al superar el nivel (solo decorativa). */}
          {state.status === 'won' && <Confetti />}
          {earnsTrophy && <TrophyCelebration difficulty={difficulty} />}
          {state.status === 'won' && (
            <div className={crownStyles.result}>
              <Crowns count={earnedCrowns} size="large" />

              <p className="modal__texto">Has conseguido {earnedCrowns} de 3 coronas.</p>

              <p className="modal__texto">Movimientos restantes: {remainingMoves}</p>
            </div>
          )}
          <div className="resultado__acciones">
            {state.status === 'won' && (
              <button
                type="button"
                className="btn btn--principal"
                disabled={nextLevelId === null}
                onClick={handleNextLevel}
              >
                Siguiente nivel
              </button>
            )}

            <button
              type="button"
              className={
                state.status === 'won'
                  ? 'btn btn--secundario btn--secundario-claro'
                  : 'btn btn--principal'
              }
              onClick={handleRetry}
            >
              {state.status === 'won' ? 'Volver a jugar' : 'Reintentar'}
            </button>

            <button
              type="button"
              className="btn btn--secundario btn--secundario-claro"
              onClick={handleMenu}
            >
              Menú
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

export default function Game() {
  const { state, dispatch } = useGame();

  // 2.C4: id del nivel que viene en la URL. En /play/easy-1 → id = 'easy-1'.
  // En la ruta antigua /game no hay id, así que vale undefined.
  const { id } = useParams();
  const navigate = useNavigate();

  // Recuerda la partida anterior para esperar al inicio del nivel de esta URL.
  const [entry, setEntry] = useState({ id, initialState: state });

  if (entry.id !== id) {
    setEntry({ id, initialState: state });
  }

  // 2.C4: ¿existe en levels.json un nivel con ese id?
  const levelExists = id === undefined || levels.some((level) => level.id === id);

  // Comprueba el desbloqueo del nivel solicitado.
  let requestedLevelId = id;

  if (requestedLevelId === undefined) {
    requestedLevelId = state.levelId;
  }

  const progress = loadProgress();
  const levelUnlocked = progress.unlocked.includes(requestedLevelId);
  const canPlay = levelExists && levelUnlocked;

  const isCurrentLevel =
    state.levelId === requestedLevelId && (id === undefined || state !== entry.initialState);

  // 2.C4: al entrar en la pantalla (o si cambia el id de la URL) empezamos ese nivel.
  useEffect(
    function () {
      if (id !== undefined && canPlay) {
        dispatch({ type: 'START', levelId: id });
      }
    },
    [id, canPlay, dispatch],
  );

  // Guarda la victoria, las coronas y desbloquea el siguiente nivel.
  useEffect(
    function () {
      if (!canPlay || !isCurrentLevel || state.status !== 'won') {
        return;
      }

      const earnedCrowns = calculateCrowns(state.maxMoves, state.moveCount, state.status);

      const nextLevelId = getNextLevelId(state.levelId);

      recordLevelVictory(state.levelId, nextLevelId, earnedCrowns);
    },
    [canPlay, isCurrentLevel, state.status, state.levelId, state.maxMoves, state.moveCount],
  );

  // Suena al terminar la partida: solo cuando el estado cambia, no al volver a la pantalla.
  const previousStatus = useRef(state.status);

  useEffect(
    function () {
      const changed = previousStatus.current !== state.status;
      previousStatus.current = state.status;

      if (!changed || !canPlay || !isCurrentLevel) {
        return;
      }

      if (state.status === 'won') {
        playWinSound();
      } else if (state.status === 'lost') {
        playLoseSound();
      }
    },
    [canPlay, isCurrentLevel, state.status],
  );

  // 2.C3 + 2.C4: la dificultad de la IA es la del nivel que se está jugando
  // (campo "difficulty" de levels.json). Si no se encuentra, fácil.
  const currentLevel = levels.find((level) => level.id === state.levelId);
  const difficulty = currentLevel ? currentLevel.difficulty : 'easy';

  // 2.C1 + 2.C2 + 2.C3: cuando la IA tiene que pensar (aiThinking), juega sola.
  // La IA piensa en un Web Worker, así que la pantalla no se congela.
  // El reducer pone aiThinking a true en cuanto el jugador mueve y le toca a
  // las negras, y a false cuando las negras mueven.
  useEffect(() => {
    if (!canPlay || !isCurrentLevel || !state.aiThinking) return;

    // AbortController = «botón de cancelar» del navegador. Su signal se pasa a getAIMove,
    // y al llamar a controller.abort() se termina el Worker.
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const move = await getAIMove(state, difficulty, controller.signal);
        if (controller.signal.aborted) return; // nos cancelaron mientras pensaba

        if (move) {
          dispatch({ type: 'MOVE', move }); // MOVE ya pone aiThinking a false
          playMoveSound();
        } else {
          // La IA no tiene jugadas: quitamos el indicador para no bloquear el tablero.
          dispatch({ type: 'SET_AI_THINKING', value: false });
        }
      } catch (err) {
        // El Worker falló: lo mostramos en la consola en vez de romper la app
        // y quitamos el indicador para que la pantalla no se quede bloqueada.
        if (!controller.signal.aborted) {
          console.error('Error en la IA:', err);
          dispatch({ type: 'SET_AI_THINKING', value: false });
        }
      }
    }, 400); // pausa corta para que se vea antes la jugada del jugador

    // Limpieza (cleanup): React la ejecuta si el estado cambia o si el jugador
    // sale de la partida (el componente se desmonta). Cancelamos el temporizador
    // y terminamos el Worker para que no responda a una partida que ya no existe.
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [state, difficulty, dispatch, canPlay, isCurrentLevel]);

  /**
   * (a) casilla resaltada → mueve la pieza seleccionada;
   * (b) pieza del color al que le toca → la selecciona (o la deselecciona si ya lo estaba);
   * (c) otra casilla con una pieza seleccionada → quita la selección y explica por qué
   *     no se puede mover ahí (4.B3, P9);
   * (d) la pieza seleccionada, o cualquier casilla sin selección → quita la selección.
   * 2.C3: si la IA está pensando, no hace nada.
   * @param {import('../engine/mockState.js').Position} pos
   */
  function handleSquareClick(pos) {
    // 2.C3: mientras la IA piensa no se hace caso a los clics (ni al teclado).
    if (state.aiThinking || state.status !== 'playing') {
      return;
    }
    const isTarget = state.highlights.some((h) => samePos(h, pos));
    const piece = getPiece(state.board, pos);

    if (isTarget) {
      dispatch({ type: 'MOVE', move: { from: state.selected, to: pos } });
      playMoveSound();
    } else if (piece && piece.color === state.turn && !samePos(state.selected, pos)) {
      dispatch({ type: 'SELECT', square: pos });
    } else if (state.selected !== null && !samePos(state.selected, pos)) {
      const move = { from: state.selected, to: pos };
      const selectedPiece = getPiece(state.board, state.selected);
      const message = getInvalidMoveText(selectedPiece.type, leavesKingInCheck(state, move));
      dispatch({ type: 'INVALID_MOVE', message });
    } else {
      dispatch({ type: 'DESELECT' });
    }
  }

  // 2.C4: si alguien escribe a mano una URL con un id que no existe.
  if (!levelExists) {
    return (
      <main className="pantalla pantalla--centrada">
        <h1>Ese nivel no existe</h1>
        <button type="button" className="btn btn--principal" onClick={() => navigate('/levels')}>
          Elegir otro nivel
        </button>
      </main>
    );
  }
  if (!levelUnlocked) {
    return <Navigate to="/levels" replace />;
  }

  if (!isCurrentLevel) {
    return null;
  }

  return (
    <HUD>
      {/* 2.C3: indicador visible solo mientras la IA piensa.
          4.B3 (P9): en el turno del jugador, el mismo hueco explica la jugada no válida. */}
      <AIThinking visible={state.aiThinking} error={state.moveError} />
      <Board onSquareClick={handleSquareClick} disabled={state.aiThinking} />
      {(state.status === 'won' || state.status === 'lost') && <GameResult />}
    </HUD>
  );
}
