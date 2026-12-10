/**
 * TAREA 2.C5 · Medir el rendimiento de la IA
 *
 * ¿Qué hace este archivo?
 *   Mide cuánto tarda findBestMove (la función que "piensa" la jugada de la IA)
 *   en cada dificultad (easy, medium, hard) y en 2 niveles distintos.
 *   Para cada combinación juega 10 jugadas de la IA y apunta el tiempo de cada una.
 *   Al final imprime por consola una tabla en formato Markdown lista para
 *   copiar y pegar en docs/rendimiento-ia.md.
 *
 * ¿Por qué es un archivo .test.js?
 *   Porque así lo ejecuta Vitest, que ya está instalado en el proyecto y entiende
 *   los import del motor sin configurar nada más.
 *
 * ¿Se ejecuta con "npm test" y en GitHub (CI)?
 *   NO. Medir tarda bastantes segundos y no comprueba nada que pueda fallar,
 *   así que solo se ejecuta si existe la variable de entorno MEDIR_IA.
 *   Cómo lanzarlo (desde la carpeta del proyecto):
 *     PowerShell (Windows):   $env:MEDIR_IA=1; npx vitest run rendimiento --silent=false
 *     Git Bash / Mac / Linux: MEDIR_IA=1 npx vitest run rendimiento --silent=false
 *   (--silent=false hace que Vitest enseñe lo que imprimimos con console.log)
 */
import process from 'node:process'; // para leer las variables de entorno (MEDIR_IA)
import { describe, it, expect } from 'vitest';
import levels from '../levels.json';
import { createBoard, setPiece } from '../board.js';
import { applyMove } from '../index.js';
import { getAllLegalMoves } from '../rules.js';
import { outcome } from './evaluate.js';
import { findBestMove } from './minimax.js';
import { DEPTH } from './config.js';

// ─────────────────────────────────────────────────────────────────────────────
// 1. CONFIGURACIÓN DE LA MEDICIÓN
// ─────────────────────────────────────────────────────────────────────────────

/** Jugadas de la IA que medimos en cada combinación dificultad + nivel. */
const JUGADAS_POR_PRUEBA = 10;

/** Límite que marca la tarea: si una jugada tarda más, hay que avisar a Adri. */
const LIMITE_MS = 3000; // 3000 milisegundos = 3 segundos

/**
 * Los 2 niveles que medimos.
 *
 * Nivel 1: "easy-1", el que ya existe en levels.json (rey blanco contra una torre).
 *   Es un nivel pequeño: la IA tiene pocas jugadas posibles → debería ir rápido.
 *
 * Nivel 2: un nivel de prueba con muchas piezas, escrito aquí mismo.
 *   levels.json todavía solo tiene un nivel (el resto se diseña en la 3.C1),
 *   así que creamos uno "cargado" para ver el PEOR caso: cuantas más piezas,
 *   más jugadas tiene que probar minimax y más tarda.
 *   Tiene la misma forma que los niveles de levels.json.
 *   Cuando existan más niveles reales, se puede cambiar por uno de ellos.
 */
const NIVEL_PRUEBA_CARGADO = {
  id: 'prueba-cargado',
  size: { width: 8, height: 8 },
  objective: { type: 'checkmate' },
  maxMoves: 30,
  pieces: [
    // Blancas (jugador): fila 0 y 1
    { id: 'w-king', type: 'king', color: 'white', x: 4, y: 0 },
    { id: 'w-rook', type: 'rook', color: 'white', x: 0, y: 0 },
    { id: 'w-bishop', type: 'bishop', color: 'white', x: 2, y: 0 },
    { id: 'w-knight', type: 'knight', color: 'white', x: 6, y: 0 },
    { id: 'w-pawn-1', type: 'pawn', color: 'white', x: 3, y: 1 },
    { id: 'w-pawn-2', type: 'pawn', color: 'white', x: 4, y: 1 },
    { id: 'w-pawn-3', type: 'pawn', color: 'white', x: 5, y: 1 },
    // Negras (IA): fila 7 y 6
    { id: 'b-king', type: 'king', color: 'black', x: 4, y: 7 },
    { id: 'b-queen', type: 'queen', color: 'black', x: 3, y: 7 },
    { id: 'b-rook', type: 'rook', color: 'black', x: 7, y: 7 },
    { id: 'b-knight', type: 'knight', color: 'black', x: 1, y: 7 },
    { id: 'b-bishop', type: 'bishop', color: 'black', x: 5, y: 7 },
    { id: 'b-pawn-1', type: 'pawn', color: 'black', x: 2, y: 6 },
    { id: 'b-pawn-2', type: 'pawn', color: 'black', x: 3, y: 6 },
    { id: 'b-pawn-3', type: 'pawn', color: 'black', x: 4, y: 6 },
    { id: 'b-pawn-4', type: 'pawn', color: 'black', x: 5, y: 6 },
  ],
};

// .find() recorre la lista de niveles y devuelve el primero cuyo id coincide.
const NIVELES = [levels.find((nivel) => nivel.id === 'easy-1'), NIVEL_PRUEBA_CARGADO];

/** Las tres dificultades. Object.keys(DEPTH) da ['easy', 'medium', 'hard']. */
const DIFICULTADES = Object.keys(DEPTH);

// ─────────────────────────────────────────────────────────────────────────────
// 2. FUNCIONES DE AYUDA
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Convierte un nivel (formato de levels.json) en un estado de partida (GameState).
 * No usa createGame() porque el nivel cargado no está en levels.json y aquí empiezan las negras.
 * Los obstáculos se dejan vacíos para que la medición se pueda repetir (son aleatorios).
 * @param {object} nivel Un nivel con la forma de levels.json.
 * @returns {import('../mockState.js').GameState}
 */
function estadoDesdeNivel(nivel) {
  // Tablero vacío del tamaño del nivel.
  let board = createBoard(nivel.size.width, nivel.size.height);

  // Colocamos cada pieza. setPiece NO modifica el tablero: devuelve uno nuevo,
  // por eso guardamos el resultado otra vez en "board".
  for (const pieza of nivel.pieces) {
    const { x, y, ...datosPieza } = pieza; // separa x e y del resto (id, type, color)
    board = setPiece(board, { x, y }, datosPieza);
  }

  return {
    levelId: nivel.id,
    board,
    obstacles: [],
    turn: 'black', // empieza la IA, porque lo que queremos medir es SU jugada
    objective: nivel.objective,
    moveCount: 0,
    maxMoves: nivel.maxMoves,
    history: [],
    status: 'playing',
  };
}

/**
 * Generador de números "aleatorios" que siempre da la MISMA secuencia.
 * ¿Por qué no Math.random()? Porque si el jugador simulado mueve distinto cada
 * vez, las partidas cambian y los tiempos no se pueden comparar entre ejecuciones.
 * Con una "semilla" fija, todos los que lo ejecuten verán las mismas partidas.
 * (Es un generador clásico llamado LCG; no hace falta entender la fórmula.)
 * @param {number} semilla Número inicial.
 * @returns {() => number} Función que devuelve un número entre 0 y 1.
 */
function crearAleatorioFijo(semilla) {
  let valor = semilla;
  return () => {
    valor = (valor * 1664525 + 1013904223) % 4294967296;
    return valor / 4294967296;
  };
}

/**
 * Juega una partida corta y mide las jugadas de la IA.
 * Turno de la IA (negras): se mide findBestMove con performance.now().
 * Turno del jugador (blancas): mueve al azar (con el aleatorio fijo), sin medir.
 * @param {object} nivel
 * @param {string} dificultad 'easy' | 'medium' | 'hard'
 * @returns {number[]} Lista con los milisegundos de cada jugada de la IA.
 */
function medirPartida(nivel, dificultad) {
  const profundidad = DEPTH[dificultad]; // easy → 1, medium → 3, hard → 4
  const aleatorio = crearAleatorioFijo(12345);
  let estado = estadoDesdeNivel(nivel);
  const tiempos = [];

  // Repetimos mientras no tengamos las 10 medidas.
  while (tiempos.length < JUGADAS_POR_PRUEBA) {
    // Si la partida ha terminado (alguien gana), empezamos otra desde el principio.
    if (outcome(estado) !== 'playing') {
      estado = estadoDesdeNivel(nivel);
    }

    // ── Turno de la IA: ESTO es lo que medimos ──
    // performance.now() devuelve los milisegundos (con decimales) desde que
    // arrancó el programa. Restando "después − antes" sabemos cuánto tardó.
    const antes = performance.now();
    const jugadaIA = findBestMove(estado, profundidad);
    const despues = performance.now();
    tiempos.push(despues - antes); // .push() añade el tiempo al final de la lista

    // Si la IA no tiene jugada (null), reiniciamos la partida y seguimos.
    if (!jugadaIA) {
      estado = estadoDesdeNivel(nivel);
      continue; // salta a la siguiente vuelta del while
    }
    estado = applyMove(estado, jugadaIA);
    if (outcome(estado) !== 'playing') continue;

    // ── Turno del jugador simulado: una jugada legal cualquiera ──
    const jugadasBlancas = getAllLegalMoves(estado, 'white');
    if (jugadasBlancas.length === 0) continue; // sin jugadas: se reinicia arriba
    // Math.floor quita los decimales → índice entre 0 y (longitud − 1).
    const indice = Math.floor(aleatorio() * jugadasBlancas.length);
    estado = applyMove(estado, jugadasBlancas[indice]);
  }

  return tiempos;
}

/** Redondea a 2 decimales para que la tabla se lea bien. Ej.: 12.3456 → "12.35" */
const formatear = (ms) => ms.toFixed(2);

// ─────────────────────────────────────────────────────────────────────────────
// 3. LA MEDICIÓN
// ─────────────────────────────────────────────────────────────────────────────

// describe.skipIf(condición): si la condición es verdadera, se SALTA todo el bloque.
// process.env.MEDIR_IA es la variable de entorno; si no existe, vale undefined.
describe.skipIf(!process.env.MEDIR_IA)('2.C5 · Rendimiento de la IA', () => {
  // El tercer parámetro (120000) es el tiempo máximo del test en ms (2 minutos).
  // Por defecto Vitest corta a los 5 segundos y aquí tardamos más.
  it('mide 10 jugadas por dificultad en 2 niveles', () => {
    const filas = []; // aquí guardamos un resultado por combinación

    for (const dificultad of DIFICULTADES) {
      for (const nivel of NIVELES) {
        const tiempos = medirPartida(nivel, dificultad);

        // Media = suma de todos los tiempos / cuántos hay.
        // .reduce() recorre la lista acumulando: empieza en 0 y va sumando cada t.
        const suma = tiempos.reduce((acumulado, t) => acumulado + t, 0);
        const media = suma / tiempos.length;
        // Math.max(...tiempos): los "..." pasan cada elemento como un argumento.
        const maximo = Math.max(...tiempos);

        filas.push({ dificultad, nivel: nivel.id, profundidad: DEPTH[dificultad], media, maximo });
      }
    }

    // Construimos la tabla Markdown línea a línea. Las comillas invertidas (`)
    // permiten meter variables dentro del texto con ${variable}.
    const lineas = [
      '| Dificultad | Nivel | Profundidad | Tiempo medio (ms) | Tiempo máximo (ms) | ¿Supera 3 s? |',
      '|---|---|---|---|---|---|',
      ...filas.map(
        (f) =>
          `| ${f.dificultad} | ${f.nivel} | ${f.profundidad} | ${formatear(f.media)} | ` +
          `${formatear(f.maximo)} | ${f.maximo > LIMITE_MS ? 'SÍ' : 'No'} |`,
      ),
    ];
    console.log('\n' + lineas.join('\n') + '\n'); // .join('\n') une las líneas con saltos

    // Aviso claro si alguna jugada pasa de 3 segundos (paso 3 de la tarea).
    const lentas = filas.filter((f) => f.maximo > LIMITE_MS);
    if (lentas.length > 0) {
      console.warn('AVISO: hay jugadas de más de 3 s. Avisar a Adri:', lentas);
    }

    // Única comprobación: que se hayan medido las 6 combinaciones (3 × 2).
    // No hacemos fallar el test por lentitud: la tarea pide AVISAR, no bloquear.
    expect(filas).toHaveLength(DIFICULTADES.length * NIVELES.length);
  }, 120000);
});
