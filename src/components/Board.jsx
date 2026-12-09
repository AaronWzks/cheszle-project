import { useRef, useState } from 'react';
import { useGame } from '../state/GameContext';
import { isBlocked, findPiece } from '../engine/board';
import { isInCheck } from '../engine';
import Square from './Square';
import styles from './Board.module.css';
import { getSquareName } from './labels';
import { loadProgress } from '../services/storage';

// 4.B2: cuánto se mueve el foco con cada flecha.
const ARROWS = {
  ArrowUp: { dx: 0, dy: -1 },
  ArrowDown: { dx: 0, dy: 1 },
  ArrowLeft: { dx: -1, dy: 0 },
  ArrowRight: { dx: 1, dy: 0 },
};

/**
 * Dibuja el tablero del estado compartido, con y = 0 arriba.
 * @param {object} props
 * @param {(pos: import('../engine/mockState.js').Position) => void} props.onSquareClick
 * @param {boolean} [props.disabled=false] 2.C3: true mientras la IA piensa → no se puede pulsar.
 */
export default function Board({ onSquareClick, disabled = false }) {
  const { state } = useGame();
  const settings = loadProgress().settings;

  //Saca la ultima jugada del estado
  //?? null significa "si no existe, usa null". 
  // Es una protección por si algún test crea un estado sin ese campo.
  const lastMove = state.lastMove ?? null; 

  // 4.B1: qué reyes están en jaque, para pintar su casilla de rojo.
  const inCheck = {
    white: isInCheck(state.board, 'white', state.obstacles),
    black: isInCheck(state.board, 'black', state.obstacles),
  };

  const height = state.board.length;
  const width = state.board[0].length;
  const boardRef = useRef(null);

  // 4.B2: solo una casilla se alcanza con Tab (tabIndex 0); a las demás se llega
  // con las flechas. Sin esto habría que pulsar Tab 64 veces para salir del tablero.
  // Se empieza en el rey blanco, o en la esquina si no hay.
  const [active, setActive] = useState(function () {
    const king = findPiece(state.board, (p) => p.type === 'king' && p.color === 'white');
    return king ? { x: king.x, y: king.y } : { x: 0, y: 0 };
  });

  function handleKeyDown(event) {
    const arrow = ARROWS[event.key];
    // Con Alt, Ctrl... las flechas son atajos del navegador (Alt + ← = atrás).
    if (!arrow || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    event.preventDefault(); // que la página no se desplace
    const x = active.x + arrow.dx;
    const y = active.y + arrow.dy;
    if (x < 0 || x >= width || y < 0 || y >= height) return; // borde del tablero

    // Las casillas son los hijos del tablero, fila a fila. Al recibir el foco,
    // la casilla se guarda en active (ver onFocus).
    boardRef.current.children[y * width + x].focus();
  }

  function handleFocus(event) {
    const index = [...boardRef.current.children].indexOf(event.target);
    if (index !== -1) {
      setActive({ x: index % width, y: Math.floor(index / width) });
    }
  }

  return (
      <div
      ref={boardRef}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      // 2.C3: con disabled añadimos la clase que bloquea los clics (ver Board.module.css)
      className={disabled ? `${styles.board} ${styles.disabled}` : styles.board}
      role="group"
      aria-label="Tablero de ajedrez"
      aria-busy={disabled} // avisa a los lectores de pantalla de que está «ocupado»
      style={{
        gridTemplateColumns: `repeat(${width}, var(--casilla))`,
      }}
    >
      {state.board.map((fila, y) =>
        fila.map((piece, x) => {
          const isHighlighted =  settings.hints && state.highlights.some((pos) => pos.x === x && pos.y === y);

          const isSelected =
            state.selected !== null && state.selected.x === x && state.selected.y === y;

          const isTarget =
            state.objective.type === 'reachSquare' &&
            state.objective.target.x === x &&
            state.objective.target.y === y;

          // ¿esta casilla es el origen de la última jugada?
          //isLastFrom es true solo en la casilla de donde salió la pieza,
          const isLastFrom = lastMove !== null && lastMove.from.x === x && lastMove.from.y === y;

          // ¿esta casilla es el destino de la última jugada?
          //isLastTo solo en la casilla a la que llegó.
          const isLastTo = lastMove !== null && lastMove.to.x === x && lastMove.to.y === y;

          return (
            <Square
              key={`${x}-${y}`}
              x={x}
              y={y}
              name={getSquareName(x, y, height)}
              tabIndex={active.x === x && active.y === y ? 0 : -1}
              piece={piece}
              isHighlighted={isHighlighted}
              isSelected={isSelected}
              isTarget={isTarget}
              isObstacle={isBlocked(state.obstacles, { x, y })}
              isCheck={piece !== null && piece.type === 'king' && inCheck[piece.color]}
              isLastMove={isLastFrom || isLastTo}   //es true si la casilla es el origen o (||) el destino. La usaremos para pintarlas de amarillo suave.                
              moveFrom={isLastTo ? lastMove.from : null}  //solo tiene valor en la casilla de destino: le dice de qué casilla viene la pieza. En las demás casillas vale null.      
              onClick={() => onSquareClick({ x, y })}
            />
          );
        }),
      )}
    </div>
  );
}
