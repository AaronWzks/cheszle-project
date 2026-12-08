// 3.C2 · Menú principal: la primera pantalla que ve el jugador.

// useState guarda un dato que puede cambiar (aquí: si la ventana "Cómo jugar" está abierta).
// Cuando ese dato cambia, React vuelve a dibujar la pantalla.
import { useState } from 'react';
// Link es un enlace interno: cambia de pantalla sin recargar la página.
import { Link } from 'react-router-dom';
// Ventana modal que ya existe en el proyecto (Fase 2).
import Modal from '../components/Modal';
// Icono SVG de una pieza (Tarea 1.C2). Lo usamos en la ventana de ayuda.
import Piece from '../components/Piece';
// Lista de niveles, en el orden en que se juegan.
import levels from '../engine/levels.json';
// Dibujo del muro: el mismo SVG que usa el tablero para los obstáculos (Tarea 3.B3 de Adri).
// Al importar un .svg, Vite nos da su dirección para usarla en <img src=...>.
import obstacleImg from '../assets/obstacle.svg';
// Lee el progreso guardado en el navegador (Tarea 3.A1 de Aarón).
import { loadProgress } from '../services/storage';
// Estilos solo de esta pantalla. Se usan como styles.nombre y no chocan con otras pantallas.
import styles from './Menu.module.css';
import cheszleLogo from '../assets/cheszle-logo.webp';

/**
 * Piezas que se explican en "Cómo jugar".
 * Es una lista de objetos: cada objeto tiene el tipo (el mismo que usa el motor
 * y el nombre del archivo SVG), el nombre en castellano y cómo se mueve.
 * Si algún día se añade una pieza nueva, basta con añadir una línea aquí.
 */
const PIEZAS = [
  {
    type: 'king',
    nombre: 'Rey',
    movimiento: 'Una casilla en cualquier dirección. Es tu pieza principal.',
  },
  {
    type: 'queen',
    nombre: 'Reina',
    movimiento: 'Todas las casillas que quiera en línea recta o en diagonal.',
  },
  { type: 'rook', nombre: 'Torre', movimiento: 'Todas las casillas que quiera en línea recta.' },
  { type: 'bishop', nombre: 'Alfil', movimiento: 'Todas las casillas que quiera en diagonal.' },
  {
    type: 'knight',
    nombre: 'Caballo',
    movimiento: 'Salta en forma de L. Es la única pieza que salta.',
  },
  {
    type: 'pawn',
    nombre: 'Peón',
    movimiento: 'Avanza una casilla hacia delante y captura en diagonal.',
  },
];

/**
 * Busca el último nivel desbloqueado siguiendo el orden de levels.json.
 * Ejemplo: si unlocked = ['easy-1', 'easy-2'], devuelve el nivel 'easy-2'.
 * @param {import('../services/storage').Progress} progress Progreso guardado.
 * @returns {object | null} El nivel, o null si no hay ninguno desbloqueado.
 */
function getLastUnlockedLevel(progress) {
  let lastLevel = null;

  // Recorremos todos los niveles en orden. Cada vez que uno está desbloqueado,
  // lo guardamos. Al terminar el bucle, en lastLevel queda el último.
  for (const level of levels) {
    if (progress.unlocked.includes(level.id)) {
      lastLevel = level;
    }
  }

  return lastLevel;
}

/**
 * 3.C2 · Pantalla de menú principal.
 * Botón grande "Jugar" (o "Continuar" si ya hay progreso), "Ajustes" y "Cómo jugar".
 */
export default function Menu() {
  // showHelp: true = la ventana "Cómo jugar" está abierta. Empieza cerrada (false).
  // setShowHelp: la función para cambiarla.
  const [showHelp, setShowHelp] = useState(false);

  // Leemos el progreso cada vez que se dibuja el menú, para que esté al día
  // al volver de una partida.
  const progress = loadProgress();
  const lastLevel = getLastUnlockedLevel(progress);

  // Hay progreso si el jugador ha superado al menos un nivel.
  const hasProgress = progress.completed.length > 0 && lastLevel !== null;

  // indexOf da la posición en la lista empezando en 0; sumamos 1 para mostrar "Nivel 1, 2, 3...".
  const lastLevelNumber = levels.indexOf(lastLevel) + 1;

  function openHelp() {
    setShowHelp(true);
  }

  function closeHelp() {
    setShowHelp(false);
  }

  return (
    <div className={`app ${styles.fondo}`}>
      {/* Ilustración de fondo: un tablero de ajedrez suave. Es solo decoración,
          por eso aria-hidden="true" (los lectores de pantalla la ignoran). */}
      <div className={styles.tablero} aria-hidden="true" />

      <main className={`pantalla pantalla--centrada ${styles.contenido}`}>
        {/* Logotipo oficial de Cheszle, adaptable a distintos tamaños de pantalla. */}
        <h1 className={styles.marca}>
          <img src={cheszleLogo} alt="Cheszle" className={styles.logotipo} />
        </h1>
        <p className="inicio__subtitulo">Supera los niveles y vence a la IA</p>

        {/* <nav> agrupa los enlaces principales de la pantalla */}
        <nav className="menu" aria-label="Menú principal">
          {/* El operador ? : funciona como un if/else dentro del HTML:
              condición ? (lo que se muestra si es true) : (lo que se muestra si es false) */}
          {hasProgress ? (
            <>
              {/* Con progreso: "Continuar" lleva directamente al último nivel desbloqueado */}
              <Link to={`/play/${lastLevel.id}`} className={`btn btn--principal ${styles.boton}`}>
                Continuar
                <span className="btn__sub">
                  Nivel {lastLevelNumber} · {lastLevel.name}
                </span>
              </Link>

              {/* Y otro botón para poder elegir cualquier nivel */}
              <Link to="/levels" className={`btn btn--secundario ${styles.boton}`}>
                Elegir nivel
              </Link>
            </>
          ) : (
            // Sin progreso: botón "Jugar" que lleva a la selección de nivel
            <Link to="/levels" className={`btn btn--principal ${styles.boton}`}>
              Jugar
            </Link>
          )}

          <Link to="/settings" className={`btn btn--secundario ${styles.boton}`}>
            Ajustes
          </Link>

          {/* "Cómo jugar" no cambia de pantalla: abre una ventana, por eso es un <button> */}
          <button type="button" className="btn btn--secundario" onClick={openHelp}>
            Cómo jugar
          </button>
        </nav>

        <p className="pie">Grupo 6 · DAM</p>
      </main>

      {/* && significa: "si showHelp es true, dibuja lo de la derecha".
          Si es false, no se dibuja nada y la ventana desaparece. */}
      {showHelp && (
        <Modal
          title="Cómo jugar"
          text="Cada nivel es una partida corta contra la IA. Tú juegas con las blancas."
          onClose={closeHelp}
        >
          <div className={styles.ayuda}>
            <section aria-labelledby="ayuda-objetivo">
              <h3 id="ayuda-objetivo" className="modal__etiqueta">
                OBJETIVO
              </h3>
              <ul className={styles.lista}>
                <li>
                  Cumple el objetivo del nivel: llevar a tu rey a la{' '}
                  <span className={styles.objetivo}>casilla verde ★</span> o dar jaque mate al rey
                  negro.
                </li>
                <li>Hazlo antes de gastar el número máximo de movimientos.</li>
                <li>Si tu rey recibe jaque mate o se acaban los movimientos, pierdes el nivel.</li>
                <li>Al superar un nivel se desbloquea el siguiente.</li>
              </ul>
            </section>

            <section aria-labelledby="ayuda-piezas">
              <h3 id="ayuda-piezas" className="modal__etiqueta">
                LAS PIEZAS
              </h3>
              {/* .map recorre la lista PIEZAS y crea una fila por cada pieza.
                  key es obligatorio en listas: un identificador único para que React
                  sepa qué fila es cada una. */}
              {PIEZAS.map((pieza) => (
                <div key={pieza.type} className="pieza-fila">
                  <span className={`pieza-fila__icono ${styles.icono}`} aria-hidden="true">
                    <Piece type={pieza.type} color="white" />
                  </span>
                  <span>
                    <span className={styles.nombre}>{pieza.nombre}</span>
                    <span className={styles.descripcion}>{pieza.movimiento}</span>
                  </span>
                </div>
              ))}
            </section>

            <section aria-labelledby="ayuda-obstaculos">
              <h3 id="ayuda-obstaculos" className="modal__etiqueta">
                OBSTÁCULOS
              </h3>
              <div className="pieza-fila">
                {/* El mismo dibujo de muro que se ve en el tablero.
                    alt="" porque es decorativo: el nombre "Muro" ya va al lado. */}
                <span className="pieza-fila__icono" aria-hidden="true">
                  <img src={obstacleImg} alt="" className={styles.muro} />
                </span>
                <span>
                  <span className={styles.nombre}>Muro</span>
                  <span className={styles.descripcion}>
                    Casilla bloqueada: ninguna pieza puede pararse en ella ni atravesarla. Solo el
                    caballo puede saltarla. Se colocan al azar en cada partida.
                  </span>
                </span>
              </div>
            </section>
          </div>

          <button type="button" className="btn btn--principal" onClick={closeHelp}>
            Entendido
          </button>
        </Modal>
      )}
    </div>
  );
}
