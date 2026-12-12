import Modal from './Modal';
import Piece from './Piece';
// El mismo dibujo de muro que usa el tablero para los obstáculos (3.B3).
import obstacleImg from '../assets/obstacle.svg';
import styles from './HelpModal.module.css';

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
 * Situaciones especiales del rey que se explican en "Cómo jugar".
 * Funciona igual que PIEZAS: una lista de objetos y el .map de abajo crea una
 * fila por cada uno.
 * - colorRey: de qué color se dibuja el rey del icono ('white' o 'black').
 * - casilla: qué fondo lleva el icono. 'jaque' = rojo, como la casilla del rey
 *   en jaque en el tablero (4.B1); 'normal' = color de casilla clara, sin rojo.
 * - texto: la explicación. Como el icono es decorativo (aria-hidden), el texto
 *   tiene que decir con palabras lo que se ve (por ejemplo, "casilla roja").
 */
const SITUACIONES = [
  {
    id: 'jaque',
    nombre: 'Jaque',
    colorRey: 'white',
    casilla: 'jaque',
    texto:
      'Una pieza rival ataca a un rey. Su casilla se pinta de rojo y, si es el tuyo, aparece el aviso «Tu rey está en jaque». Para salir: mueve el rey, tapa el ataque con otra pieza o captura la pieza que ataca. No puedes hacer ninguna jugada que deje a tu rey en jaque.',
  },
  {
    id: 'jaque-mate',
    nombre: 'Jaque mate',
    colorRey: 'black',
    casilla: 'jaque',
    texto:
      'Es un jaque (casilla roja) del que no se puede salir con ninguna jugada. Si se lo das al rey negro en un nivel de jaque mate, ganas. Si te lo dan a ti, pierdes.',
  },
  {
    id: 'ahogado',
    nombre: 'Ahogado',
    colorRey: 'black',
    casilla: 'normal',
    texto:
      'El rey NO está en jaque (su casilla no se pone roja), pero su bando no tiene ninguna jugada posible. En el ajedrez clásico es empate; en Cheszle, si te quedas sin jugadas pierdes, y en los niveles de jaque mate ahogar a las negras también es perder. En los niveles de la casilla verde, si las negras no pueden mover, pasan y sigues jugando tú.',
  },
];



/**
 * Ventana «Cómo jugar» (3.C2). Se abre desde el menú y, desde la mejora P6 del
 * análisis de Nielsen (4.B3), también durante la partida.
 * @param {object} props
 * @param {() => void} props.onClose Función que se ejecuta al cerrarla.
 */
export default function HelpModal({ onClose }) {
  return (
    <Modal
      title="Cómo jugar"
      text="Cada nivel es una partida corta contra Chester (IA). Tú juegas con las blancas."
      onClose={onClose}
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

        <section aria-labelledby="ayuda-jaque">
          <h3 id="ayuda-jaque" className="modal__etiqueta">
            JAQUE, JAQUE MATE Y AHOGADO
          </h3>
          {/* Igual que en LAS PIEZAS: una fila por cada situación.
              El fondo del icono cambia según "casilla": styles.casillaJaque
              (rojo) o styles.casillaNormal (casilla clara del tablero). */}
          {SITUACIONES.map((situacion) => (
            <div key={situacion.id} className="pieza-fila">
              <span
                className={`pieza-fila__icono ${styles.icono} ${
                  situacion.casilla === 'jaque' ? styles.casillaJaque : styles.casillaNormal
                }`}
                aria-hidden="true"
              >
                <Piece type="king" color={situacion.colorRey} />
              </span>
              <span>
                <span className={styles.nombre}>{situacion.nombre}</span>
                <span className={styles.descripcion}>{situacion.texto}</span>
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

      <button type="button" className="btn btn--principal" onClick={onClose}>
        Entendido
      </button>
    </Modal>
  );
}
