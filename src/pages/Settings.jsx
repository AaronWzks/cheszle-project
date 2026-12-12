import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../components/Modal';
import { syncMusic } from '../services/music';
import { loadProgress, saveProgress, resetProgress } from '../services/storage';
import { useGame } from '../state/GameContext';
import { DEFAULT_LEVEL_ID } from '../state/gameReducer';
import styles from './Settings.module.css';

const OPTIONS = [
  { key: 'sound', label: 'Sonido' },
  { key: 'music', label: 'Música' },
  { key: 'hints', label: 'Mostrar movimientos posibles' },
  { key: 'animations', label: 'Animaciones' },
];

/** Los mismos ajustes en la pantalla principal y en la ventana de pausa. */
export default function Settings({ onClose }) {
  const { settings, setSettings, dispatch } = useGame();

  const [isResetOpen, setIsResetOpen] = useState(false);

  useEffect(
    function () {
      document.body.classList.toggle('sin-animaciones', !settings.animations);
    },
    [settings.animations],
  );

  function handleChange(event) {
    const name = event.currentTarget.name;
    const checked = event.currentTarget.checked;
    const progress = loadProgress();

    progress.settings[name] = checked;
    saveProgress(progress);
    setSettings(progress.settings);

    if (name === 'music') {
      syncMusic();
    }
  }

  function handleOpenReset() {
    setIsResetOpen(true);
  }

  function handleCancelReset() {
    setIsResetOpen(false);
  }

  function handleConfirmReset() {
    resetProgress();
    setSettings(loadProgress().settings);
    syncMusic();
    dispatch({ type: 'START', levelId: DEFAULT_LEVEL_ID });
    setIsResetOpen(false);
  }

  const options = (
    <section className={styles.options} aria-label="Preferencias de juego">
      {OPTIONS.map(function (option) {
        return (
          <label key={option.key} className={`ajuste ${styles.option}`}>
            <span>{option.label}</span>

            <span className={styles.toggle}>
              <input
                className={styles.checkbox}
                type="checkbox"
                name={option.key}
                checked={settings[option.key]}
                onChange={handleChange}
              />

              <span className={`interruptor ${styles.track}`} aria-hidden="true" />
            </span>
          </label>
        );
      })}
    </section>
  );

  if (onClose) {
    return (
      <Modal title="Ajustes" text="Los cambios se guardan automáticamente." onClose={onClose}>
        {options}
        <button type="button" className="btn btn--principal" onClick={onClose}>
          Volver a pausa
        </button>
      </Modal>
    );
  }

  return (
    <div className="app">
      <header className="cabecera">
        <Link to="/" className={`btn-cuadro ${styles.back}`} aria-label="Volver al menú">
          ‹
        </Link>

        <h1 className="cabecera__titulo">Ajustes</h1>
      </header>

      <main className="pantalla">
        <div className="ajustes">
          <div className="tarjeta">{options}</div>

          <button type="button" className="btn btn--peligro" onClick={handleOpenReset}>
            Borrar progreso
          </button>
        </div>
      </main>

      {isResetOpen && (
        <Modal
          title="¿Borrar progreso?"
          text="Se borrarán los niveles superados y se restablecerán los ajustes."
          onClose={handleCancelReset}
        >
          <div className="fila-botones">
            <button
              type="button"
              className="btn btn--secundario btn--secundario-claro"
              onClick={handleCancelReset}
            >
              Cancelar
            </button>

            <button type="button" className="btn btn--peligro" onClick={handleConfirmReset}>
              Borrar progreso
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
