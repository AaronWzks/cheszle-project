# Obstáculos

Los obstáculos son casillas bloqueadas que se colocan al azar al empezar cada partida, para que un mismo nivel no sea siempre igual. Este documento explica cómo se eligen, cómo se garantiza que el nivel se pueda resolver y cómo afectan al juego.

- Generación y comprobación: [`src/engine/obstacles.js`](../src/engine/obstacles.js)
- Movimiento de las piezas: [`src/engine/pieces/`](../src/engine/pieces/), con `isBlocked` de [`board.js`](../src/engine/board.js)
- Dibujo: [`Square.jsx`](../src/components/Square.jsx) y [`obstacle.svg`](../src/assets/obstacle.svg)

## En el nivel y en la partida

Cada nivel de `levels.json` dice **cuántos** obstáculos quiere, no dónde van:

```json
"obstacles": { "count": 3 }
```

`createGame` elige las casillas y las guarda en `state.obstacles` como una lista de posiciones, por ejemplo `[{ x: 1, y: 2 }, { x: 4, y: 5 }]`. No cambian durante la partida. Al reiniciar el nivel se eligen otras.

## 1. Elegir las casillas

`generateObstacles(board, count, forbidden)` hace una lista con las casillas libres y va sacando una al azar hasta tener `count`. Como cada casilla elegida sale de la lista, no se repiten.

Nunca se coloca un obstáculo:

- sobre una pieza;
- en la casilla objetivo;
- en las casillas que rodean al rey blanco, para que el jugador no empiece encerrado.

Las dos últimas las calcula `getForbiddenSquares`.

## 2. Garantizar que el nivel se pueda resolver

Aun así, el azar podría levantar un muro entre el rey y la meta. Por eso `createObstacles` comprueba cada colocación y, si no sirve, prueba otra:

```mermaid
flowchart TD
    A[Generar obstáculos al azar] --> B{¿Se puede jugar?}
    B -- Sí --> C([Usar esos obstáculos])
    B -- No --> D{¿Van ya 50 intentos?}
    D -- No --> A
    D -- Sí --> E([Jugar sin obstáculos])
```

Qué significa «se puede jugar» (`isPlayable`) depende del objetivo:

| Objetivo | Comprobación |
|---|---|
| `reachSquare` | Hay un camino sin obstáculos desde el rey blanco hasta la casilla objetivo. |
| `checkmate` | El rey negro tiene al menos una casilla vecina sin obstáculo. |

### Cómo se busca el camino

`isReachable` usa una **búsqueda en anchura** (BFS). Es como echar agua en la casilla del rey: primero moja las casillas vecinas, luego las vecinas de esas, y así hasta llegar a la meta o hasta que no queda ninguna casilla nueva. Si el agua no llega, no hay camino.

Se mueve como el rey, en las 8 direcciones, así que puede pasar en diagonal entre dos obstáculos. Las piezas no cuentan como muro, porque pueden moverse o capturarse.

### Qué no garantiza

- **Que el nivel sea fácil, o que se gane siempre.** Solo asegura que los obstáculos no cierran el paso. No tiene en cuenta las piezas negras ni el límite de jugadas (`maxMoves`).
- **Que haya un mate posible** en los niveles `checkmate`. Solo evita el caso extremo del rey negro encerrado.

Por eso, al diseñar un nivel conviene jugarlo varias veces. Si pide demasiados obstáculos para su tamaño, puede acabar sin ninguno tras los 50 intentos.

## 3. Cómo afectan al juego

Un obstáculo es un muro para los dos colores: ninguna pieza puede pararse en él, capturarlo ni atravesarlo. El caballo puede saltar por encima, pero no caer en él. También tapan los jaques. El detalle por pieza está en [reglas.md](reglas.md).

En pantalla se ven como un muro de ladrillos que llena la casilla, que no se puede pulsar.

## 4. Tests

| Archivo | Qué comprueba |
|---|---|
| [`obstacles.test.js`](../src/engine/obstacles.test.js) | Nunca caen en casillas prohibidas, 200 partidas seguidas son alcanzables, y qué pasa si ninguna colocación sirve. |
| [`pieces.test.js`](../src/engine/pieces/pieces.test.js) | La torre, el alfil y la dama se paran antes; el caballo salta pero no cae en él; el rey y el peón no entran. |
| [`rules.test.js`](../src/engine/rules.test.js) | Tapan jaques, cambian un mate y `applyMove` rechaza las jugadas que los atraviesan. |
| [`Board.test.jsx`](../src/components/Board.test.jsx) | Se dibujan en su casilla y no responden al clic. |

Los tests que dependen del azar en un tablero difícil usan una semilla fija, así dan siempre el mismo resultado.
