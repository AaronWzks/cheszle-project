// Colores de la identidad visual (ver variables de estilos.css).
const COLORS = ['#f2b63c', '#2fa89a', '#e8833a', '#8fd9b6', '#1559b3', '#ffffff'];

/**
 * Valor «aleatorio» entre 0 y 1 que siempre es el mismo para la misma semilla.
 * Así el confeti no cambia entre renderizados y las pruebas son repetibles.
 * @param {number} seed
 * @returns {number}
 */
function pseudoRandom(seed) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * Crea la lista de trocitos de confeti con su posición, color y tiempos.
 * @param {number} count
 */
export function createPieces(count) {
  const pieces = [];

  for (let index = 0; index < count; index += 1) {
    pieces.push({
      id: index,
      left: pseudoRandom(index + 1) * 100, // % del ancho de la pantalla
      drift: (pseudoRandom(index + 101) - 0.5) * 200, // px de desplazamiento lateral
      rotation: 360 + pseudoRandom(index + 201) * 720, // grados que gira al caer
      // 0,2 s de margen: la ventana tarda 200 ms en aparecer (Modal.module.css).
      delay: 0.2 + pseudoRandom(index + 301) * 0.6, // s
      duration: 2.2 + pseudoRandom(index + 401) * 1.4, // s
      color: COLORS[index % COLORS.length],
      round: index % 3 === 0,
    });
  }

  return pieces;
}
