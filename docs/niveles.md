# Niveles (`levels.json`)

Los niveles del juego se definen como datos en [`src/engine/levels.json`](../src/engine/levels.json), así se pueden añadir o cambiar sin tocar código. El archivo es una lista con un objeto por nivel, y `createGame(levelId)` ([`src/engine/index.js`](../src/engine/index.js)) convierte el nivel pedido en un [`GameState`](estado.md). Si el id no existe, lanza un `RangeError`.

## Ejemplo

```json
{
  "id": "easy-1",
  "name": "Primer paso",
  "difficulty": "easy",
  "size": { "width": 8, "height": 8 },
  "objective": { "type": "reachSquare", "target": { "x": 4, "y": 7 } },
  "pieces": [
    { "id": "w-king", "type": "king", "color": "white", "x": 4, "y": 0 },
    { "id": "b-rook-1", "type": "rook", "color": "black", "x": 0, "y": 5 }
  ],
  "obstacles": { "count": 3 },
  "maxMoves": 20
}
```

## Campos

| Campo | Tipo | Qué es |
|---|---|---|
| `id` | `string` | Identificador único del nivel, con la forma `dificultad-número`. Pasa a ser `levelId` en el estado y aparece en la URL (`/play/easy-1`). |
| `name` | `string` | Nombre que se muestra al jugador. |
| `difficulty` | `'easy' \| 'medium' \| 'hard'` | Sección en la que aparece el nivel en la pantalla de selección. |
| `size` | `{ width, height }` | Tamaño del tablero en casillas. |
| `objective` | `Objective` | Qué tiene que conseguir el jugador. Se copia tal cual al estado (ver [estado.md](estado.md#objetivo-objective)). |
| `pieces` | `LevelPiece[]` | Piezas de la posición inicial (ver abajo). |
| `obstacles` | `{ count }` | Cuántas casillas bloqueadas se generan al azar en cada partida. |
| `maxMoves` | `number` | Límite de jugadas del jugador. Se copia tal cual al estado. |

### Pieza del nivel (`LevelPiece`)

| Campo | Qué es |
|---|---|
| `id` | Identificador único de la pieza dentro del nivel, por ejemplo `w-king` o `b-rook-1`. |
| `type` | Tipo de pieza: `king`, `queen`, `rook`, `bishop`, `knight`, `pawn`. |
| `color` | `white` (jugador) o `black` (IA). |
| `x`, `y` | Casilla inicial. `y = 0` es la primera fila del tablero. |

## Del nivel al estado

| En el nivel | En el `GameState` |
|---|---|
| `id` | `levelId` |
| `size` y `pieces` | `board`: matriz `[y][x]` donde cada pieza guarda `id`, `type` y `color` |
| `objective` | `objective` |
| `obstacles.count` | `obstacles`: lista de casillas `{ x, y }` elegidas al azar, sin hacer imposible el nivel (ver [obstaculos.md](obstaculos.md)) |
| `maxMoves` | `maxMoves` |

El resto del estado empieza siempre igual: `turn: 'white'`, `moveCount: 0`, `history: []` y `status: 'playing'`.

## Cómo añadir un nivel

1. Añade un objeto a la lista de `levels.json` con todos los campos anteriores.
2. Ejecuta `npm test`: [`levels.test.js`](../src/engine/levels.test.js) comprueba cada nivel (ids sin repetir, piezas dentro del tablero, rey blanco presente y objetivo válido).


## Diseño de los niveles

Hay **9 niveles**: 3 fáciles, 3 medios y 3 difíciles. El orden de la lista en `levels.json` es el orden del juego: al ganar un nivel se desbloquea el siguiente.

**Solo se usan las piezas del ajedrez clásico**: rey (`king`), dama (`queen`), torre (`rook`), alfil (`bishop`), caballo (`knight`) y peón (`pawn`). Se mueven con sus reglas de siempre, tal como están programadas en `src/engine/pieces/`. Lo que cambia de un nivel a otro es la posición inicial, el objetivo, el número de obstáculos y el límite de jugadas.

### Coordenadas

`x` es la columna (0 = izquierda) e `y` la fila (0 = arriba). Las blancas (jugador) empiezan arriba y avanzan hacia abajo, así que las metas están en la fila `y = 7`.

### Tabla de diseño

| Nivel | Nombre | Objetivo | Piezas blancas (jugador) | Piezas negras (IA) | Obstáculos | maxMoves | Qué enseña |
|---|---|---|---|---|---|---|---|
| easy-1 | Primer paso | Llevar el rey a (4, 7) | Rey | Torre | 3 | 20 | Mover el rey y esquivar las casillas que ataca la torre. |
| easy-2 | La torre | Llevar el rey a (4, 7) | Rey, torre | Rey, torre | 2 | 18 | Usar la torre (línea recta) para capturar a la torre negra que corta la fila 4. |
| easy-3 | Alfil y caballo | Llevar el rey a (3, 7) | Rey, alfil, caballo | Rey, 2 torres | 3 | 18 | El alfil (diagonal) y el caballo (salto en «L») quitan las dos torres que cortan el paso. |
| medium-1 | Escolta | Llevar el rey a (1, 7) | Rey, torre, alfil, caballo | Rey, torre, caballo, peón | 4 | 26 | Combinar varias piezas para abrir camino. La IA ya piensa 3 jugadas. |
| medium-2 | Primer mate | Jaque mate | Rey, dama | Rey | 2 | 8 | Objetivo nuevo: jaque mate. Rey y dama contra un rey arrinconado, sin dejarlo ahogado. |
| medium-3 | Dos torres | Jaque mate | Rey, 2 torres | Rey, peón | 3 | 8 | Mate «de la escalera»: las torres empujan al rey hasta el borde. |
| hard-1 | Fortaleza | Llevar el rey a (3, 7) | Rey, dama, torre, caballo | Rey, torre, alfil, caballo | 4 | 28 | Planificar una ruta larga contra una IA que piensa 4 jugadas. |
| hard-2 | Caballería | Jaque mate | Rey, torre, caballo, alfil | Rey, caballo, peón | 3 | 14 | Coordinar torre, caballo y alfil para cerrar las salidas del rey. |
| hard-3 | La gran final | Jaque mate | Rey, dama, torre | Rey, caballo, 2 peones | 4 | 12 | Dar mate rápido con poco margen de jugadas. |

### Cómo sube la dificultad

- **La IA:** el campo `difficulty` también decide lo fuerte que juega la IA ([config.js](../src/engine/ai/config.js)). En fácil mira 1 jugada y se equivoca el 30 % de las veces; en medio mira 3 y en difícil 4.
- **El objetivo:** los fáciles son de llegar a una casilla. El jaque mate aparece en los medios.
- **Las piezas:** se empieza solo con el rey y en cada nivel fácil se añaden piezas clásicas, para practicar con ellas antes de combinarlas.
- **El margen de jugadas:** en los fáciles sobra margen; en los difíciles es justo.
- **Los obstáculos:** van de 2 a 4. Se colocan al azar en cada partida y nunca hacen imposible el nivel ([obstaculos.md](obstaculos.md)).

### Reglas que se han seguido al diseñar

1. **Solo piezas del ajedrez clásico** (las 6 de siempre), con sus movimientos normales.
2. **Hay rey negro en todos los niveles menos easy-1**, que no se ha tocado porque su test lo compara con `mockState.js`. En los niveles de mate es obligatorio; en los de llegar a una casilla hace que la IA defienda.
3. **El rey blanco nunca empieza en jaque.**
4. **Pocas piezas en los difíciles** (8 como máximo), para que la IA en profundidad 4 no tarde. Es la mitad que el nivel de prueba de [rendimiento-ia.md](rendimiento-ia.md), que ya iba por debajo de 1 segundo.
5. **En los niveles de mate hay margen para no ahogar al rey negro.** Si las negras se quedan sin jugadas sin estar en mate, el jugador pierde ([objetivos.md](objetivos.md)).

### Pruebas jugando

Cada nivel se ha jugado de forma simulada con el motor real (`createGame`, obstáculos al azar de la tarea 3.B1 y la IA del proyecto). Las blancas las movía un jugador automático con 3 niveles de habilidad:

- **Experto:** piensa 3 jugadas (4 en los niveles de mate).
- **Medio:** piensa 2 jugadas y se equivoca el 10 % de las veces.
- **Novato:** piensa 1 jugada y se equivoca el 30 % de las veces.

| Nivel | Experto | Medio | Novato | Comentario |
|---|---|---|---|---|
| easy-1 | 4/4 (10,0 jug.) | 4/4 | 4/4 | Correcto. |
| easy-2 | 6/6 (10,7) | 5/6 | 4/6 | Correcto tras subir el límite. |
| easy-3 | 4/4 (10,8) | 4/4 | 3/4 | Correcto. |
| medium-1 | 4/6 (13,0) | 2/6 | 2/6 | El salto de dificultad es la IA, que pasa de 1 a 3 jugadas. |
| medium-2 | 6/6 (2,0) | 4/6 | 0/6 | Mate corto para presentar el objetivo. |
| medium-3 | 4/4 (5,3) | 1/4 | 0/4 | Correcto. |
| hard-1 | 4/6 (16,3) | 2/6 | 0/6 | Correcto: solo lo gana quien planifica. |
| hard-2 | 4/4 (9,8) | 0/4 | 0/4 | Correcto. |
| hard-3 | 5/6 (8,2) | 3/6 | 0/6 | Correcto tras subir el límite. |

Ajustes hechos al probar con los obstáculos reales:

- **easy-2:** de 15 a 18 jugadas (el novato no ganaba ninguna partida).
- **medium-1:** de 24 a 26 jugadas.
- **medium-2:** de 6 a 8 jugadas, para dejar margen y no ahogar al rey negro.
- **hard-1:** de 5 a 4 obstáculos y de 25 a 28 jugadas (el experto solo ganaba 1 de 4).
- **hard-3:** de 10 a 12 jugadas (el experto ganaba muy justo).
- **medium-2 (4.A2):** la dama empezaba en (6, 2) y atacaba al rey negro de (1, 7) por la diagonal, así que el jugador podía comérselo en la primera jugada. Se mueve a (6, 1). Sigue habiendo mate forzado en 3 jugadas.

Ajustes de la primera versión, sin obstáculos: easy-3 subió de 16 a 18 jugadas; medium-1 perdió un peón negro y su rey se alejó; hard-1 y hard-3 se rediseñaron con menos piezas negras; medium-3 bajó de 10 a 8 jugadas y hard-2 subió de 12 a 14.

Tras las pruebas manuales, medium-3 vuelve a 11 jugadas: con 8 el salto respecto a medium-2 era demasiado grande.