// 3.C2 · Menú principal: la primera pantalla que ve el jugador.
import { useState } from 'react';
// Link es un enlace interno: cambia de pantalla sin recargar la página.
import { Link } from 'react-router-dom';
// Ventana «Cómo jugar», la misma que se abre durante la partida.
import HelpModal from '../components/HelpModal';
import Modal from '../components/Modal';
// Lista de niveles, en el orden en que se juegan.
import levels from '../engine/levels.json';
// Lee el progreso guardado en el navegador (Tarea 3.A1 de Aarón).
import { loadProgress } from '../services/storage';
// Estilos solo de esta pantalla. Se usan como styles.nombre y no chocan con otras pantallas.
import styles from './Menu.module.css';
import cheszleLogo from '../assets/cheszle-logo.webp';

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
  const [dialog, setDialog] = useState(null);

  // Leemos el progreso cada vez que se dibuja el menú, para que esté al día
  // al volver de una partida.
  const progress = loadProgress();
  const lastLevel = getLastUnlockedLevel(progress);

  // Hay progreso si el jugador ha superado al menos un nivel.
  const hasProgress = progress.completed.length > 0 && lastLevel !== null;

  // indexOf da la posición en la lista empezando en 0; sumamos 1 para mostrar "Nivel 1, 2, 3...".
  const lastLevelNumber = levels.indexOf(lastLevel) + 1;

  function closeDialog() {
    setDialog(null);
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
        <p className="inicio__subtitulo">Supera los niveles y vence a Chester</p>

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
          <button type="button" className="btn btn--secundario" onClick={() => setDialog('help')}>
            Cómo jugar
          </button>
        </nav>

        <button type="button" className={`pie ${styles.about}`} onClick={() => setDialog('about')}>
          <span aria-hidden="true">ⓘ</span> Sobre Cheszle
        </button>
      </main>

      {dialog === 'help' && <HelpModal onClose={closeDialog} />}

      {dialog === 'about' && (
        <Modal title="Sobre Cheszle" text="Proyecto final de DAM · Grupo 6" onClose={closeDialog}>
          <ul className={styles.credits} aria-label="Integrantes">
            <li>María José Rubio</li>
            <li>Adrián Castan</li>
            <li>Aaron Sánchez</li>
          </ul>
          <a
            className={`btn btn--secundario btn--secundario-claro ${styles.boton}`}
            href="https://github.com/AaronWzks/cheszle-project"
            target="_blank"
            rel="noopener noreferrer"
          >
            Repositorio en GitHub
          </a>
          <button type="button" className="btn btn--principal" onClick={closeDialog}>
            Cerrar
          </button>
        </Modal>
      )}
    </div>
  );
}
