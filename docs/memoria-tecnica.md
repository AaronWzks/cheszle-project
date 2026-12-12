# Parte técnica: arquitectura, motor del juego e IA

Esta sección de la memoria explica cómo está construido el juego por dentro: cómo se organiza el código, cómo decide el motor qué jugadas son legales y quién gana, cómo piensa la IA, cómo se guarda el progreso y cómo se publica la web. Al final se recogen las decisiones más importantes y los problemas que aparecieron durante el desarrollo, con su solución.

Todo lo que se describe aquí está en el repositorio `AaronWzks/cheszle-project` (rama `develop`) y documentado con más detalle en la carpeta `docs/`.

## 1. Punto de partida: de Unity a la web

Los Entregables 1 a 4 planteaban el juego como una app Android hecha con Unity y C#. En la versión final se ha pasado a una **aplicación web** con React y JavaScript, para que se pueda jugar desde cualquier navegador (ordenador o móvil) con un simple enlace y sin instalar nada.

El diseño del juego no cambia: niveles contra una IA, objetivos distintos en cada nivel y obstáculos que se colocan al azar. Lo que cambia es la tecnología con la que se construye cada pieza:

| En Unity (diseño original) | En la versión web | Por qué |
|---|---|---|
| `GameManager` (MonoBehaviour) | `GameContext` + `gameReducer` (React) | El estado de la partida está en un solo sitio y solo se cambia con acciones. |
| Escenas | Pantallas de React con React Router (`/`, `/levels`, `/play/:id`, `/settings`) | Cada pantalla tiene su propia dirección web. |
| Corrutinas para que la IA no congele el juego | Web Worker | El navegador ejecuta la IA en otro hilo. |
| `PlayerPrefs` | `localStorage` + JSON | Es el almacenamiento permanente del navegador. |
| Prefabs y sprites | Componentes React y iconos SVG | Los SVG se ven nítidos en cualquier tamaño de pantalla. |
| Pruebas manuales en el editor | Tests automáticos con Vitest + CI en GitHub | Cada cambio se prueba solo, antes de fusionarlo. |

## 2. Arquitectura

### 2.1 Tecnologías

| Herramienta | Para qué se usa |
|---|---|
| **Vite** | Arranca el proyecto en local (`npm run dev`) y genera la versión final (`npm run build`). |
| **React + JavaScript** | Interfaz construida con componentes. No se usa TypeScript para no añadir complejidad; los tipos se documentan con comentarios JSDoc. |
| **React Router** | Navegación entre pantallas. |
| **CSS Modules + `estilos.css`** | Estilos por componente y variables comunes (colores, tamaños). |
| **useReducer + Context** | Estado de la partida compartido por toda la app. |
| **Web Worker** | La IA piensa en segundo plano. |
| **localStorage** | Guardar niveles desbloqueados, completados y ajustes. |
| **Vitest + Testing Library** | Tests automáticos de la lógica y de los componentes. |
| **GitHub + GitHub Actions** | Control de versiones, Pull Requests y ejecución automática de los tests (CI). |
| **Vercel** | Publicación de la web. |

### 2.2 Modelo-Vista-Controlador

Se mantiene el patrón **MVC** del Entregable 3, adaptado a React:

- **Modelo (`src/engine/`)**: toda la lógica del juego. Es **JavaScript puro**: no importa nada de React. Esta es la regla más importante del proyecto, porque permite probar el motor sin pantalla y usarlo dentro del Web Worker de la IA.
- **Controlador (`src/state/`)**: `GameContext` guarda el estado de la partida y `gameReducer` es la única función que puede cambiarlo. Recibe acciones (`START`, `SELECT`, `DESELECT`, `INVALID_MOVE`, `MOVE`, `SET_AI_THINKING`) y llama al motor.
- **Vista (`src/pages/` y `src/components/`)**: pantallas completas (Menu, LevelSelect, Game, Settings) y piezas reutilizables (Board, Square, Piece, HUD, Modal, HelpModal, AIThinking). Solo leen el estado y envían acciones.
- **Servicios (`src/services/`)**: `storage.js` (guardar y cargar el progreso) y `sound.js` (sonido al mover).

El botón «ⓘ Sobre Cheszle» del [menú principal](../src/pages/Menu.jsx) abre los créditos del Grupo 6 en el componente `Modal`. Los nombres de los tres integrantes aparecen como texto. El único enlace abre el repositorio en una pestaña nueva. El botón Cerrar y la tecla Escape devuelven el foco al menú.

### 2.3 El contrato del motor

La interfaz solo puede usar las funciones que exporta `src/engine/index.js`. A este archivo se le llama **el contrato**: mientras el nombre y los parámetros de estas funciones no cambien, se puede reescribir el motor por dentro sin tocar la interfaz.

| Función | Qué hace |
|---|---|
| `createGame(levelId)` | Crea una partida nueva a partir de un nivel de `levels.json` (con obstáculos al azar). |
| `getLegalMoves(state, from)` | Devuelve las casillas a las que puede ir legalmente la pieza de `from`. |
| `applyMove(state, move)` | Aplica una jugada y devuelve un estado **nuevo**. |
| `checkStatus(state)` | Dice cómo va la partida: `playing`, `won` o `lost`. |
| `getAIMove(state, difficulty, signal)` | Pide la jugada a la IA (en el Web Worker) y devuelve una Promise. |

El contrato se escribió al principio del proyecto (tarea 0.B1) junto con un estado de prueba (`mockState.js`). Así los tres miembros pudieron trabajar a la vez: quien hacía la interfaz usaba el estado de prueba mientras se programaba el motor.

### 2.4 Diagrama de componentes

El diagrama muestra las cuatro capas y qué depende de qué. Las flechas van de quien usa a quien es usado. La flecha de puntos es un mensaje entre hilos (no una llamada normal).

```mermaid
flowchart TB
  subgraph VISTA["VISTA · pages/ y components/ (React)"]
    direction TB
    App["App.jsx · rutas"]
    Menu["Menu<br/>/"]
    LS["LevelSelect<br/>/levels"]
    Game["Game<br/>/play/:id"]
    Set["Settings<br/>/settings"]
    App --> Menu & LS & Game & Set
    subgraph PART["Componentes de la partida"]
      HUD["HUD"] --> Board["Board"] --> Square["Square"] --> Piece["Piece"]
      AIT["AIThinking"]
      Modal["Modal"]
    end
    Game --> HUD
    Game --> AIT
    Game --> Modal
  end
  subgraph CTRL["CONTROLADOR · state/"]
    Ctx["GameContext<br/>GameProvider + useGame()"] --> Red["gameReducer<br/>START · SELECT · DESELECT<br/>INVALID_MOVE · MOVE · SET_AI_THINKING"]
  end
  subgraph SERV["SERVICIOS · services/"]
    Sto["storage.js"]
    Snd["sound.js"]
    LST[("localStorage<br/>chess-progress-v1")]
    Snd --> Sto --> LST
  end
  subgraph MODELO["MODELO · engine/ (JavaScript puro, sin React)"]
    Idx["index.js · CONTRATO<br/>createGame · getLegalMoves · applyMove<br/>checkStatus · getAIMove"]
    Lv[("levels.json")]
    Obs["obstacles.js"]
    Obj["objectives.js"]
    Rules["rules.js"]
    Pieces["pieces/ (PIECES)"]
    BoardJS["board.js"]
    subgraph AI["ai/ · inteligencia artificial"]
      Worker["ai.worker.js"] --> Choose["chooseMove.js"]
      Choose --> Mini["minimax.js"] --> Eval["evaluate.js"]
      Choose --> Rand["randomAI.js"]
      Cfg["config.js"]
    end
    Idx --> Lv & Obs & Obj & Rules & Cfg
    Idx -. "postMessage" .-> Worker
    Obj --> Rules --> Pieces --> BoardJS
    Mini --> Rules
  end
  Game -- "useGame()" --> Ctx
  Board -- "useGame()" --> Ctx
  Red -- "llama al contrato" --> Idx
  Game -- "getAIMove()" --> Idx
  Game -- "guardar progreso" --> Sto
  LS -- "niveles desbloqueados" --> Sto
  Set -- "ajustes / reiniciar" --> Sto
```

## 3. Modelo de datos

JavaScript no obliga a usar clases y el proyecto no las usa: el estado está formado por **objetos simples** (datos sin funciones). Hay dos motivos: el estado se copia al Web Worker con `postMessage`, que solo admite datos simples, y React detecta los cambios comparando objetos, lo que funciona mejor si nunca se modifican.

Por eso el «diagrama de clases» representa la **forma de los datos** y los módulos con funciones, no clases reales.

```mermaid
classDiagram
  direction TB
  class GameState {
    levelId : string
    board : Piece[][]
    obstacles : Position[]
    turn : white | black
    objective : Objective
    moveCount : number
    maxMoves : number
    history : Move[]
    status : playing | won | lost
  }
  class UIState {
    selected : Position | null
    highlights : Position[]
    lastMove : Move | null
    aiThinking : boolean
    moveError : string | null
  }
  class Piece {
    id : string
    type : king | queen | rook | bishop | knight | pawn
    color : white | black
  }
  class Position {
    x : number
    y : number
  }
  class Move {
    from : Position
    to : Position
  }
  class Objective {
    type : reachSquare | checkmate
    target? : Position
  }
  class Level {
    id : string
    name : string
    difficulty : easy | medium | hard
    size : width, height
    objective : Objective
    pieces : LevelPiece[]
    obstacles : count
    maxMoves : number
  }
  class Progress {
    unlocked : string[]
    completed : string[]
    settings : sound, hints, animations
  }
  class PieceModule {
    <<módulo>>
    getMoves(board, from, piece, obstacles) Position[]
  }
  UIState --|> GameState : amplía (reducer)
  GameState "1" *-- "0..*" Piece : board
  GameState "1" *-- "0..*" Position : obstacles
  GameState "1" *-- "0..*" Move : history
  GameState "1" *-- "1" Objective
  Move --> Position
  Level ..> GameState : createGame()
  Piece ..> PieceModule : PIECES[type]
  Progress ..> Level : ids de nivel
```

- **`GameState`** es el estado de una partida que comparten el motor, el reducer, los componentes y la IA (`docs/estado.md`). El tablero es una matriz `board[y][x]`: `x` es la columna, `y` la fila, y `y = 0` es la fila de arriba. Las blancas (el jugador) empiezan arriba y avanzan hacia abajo.
- **`UIState`** son los campos que añade el reducer y que solo le importan a la pantalla: la casilla seleccionada, los destinos resaltados, la última jugada (para animarla) y si la IA está pensando.
- **`Level`** es un nivel de `levels.json`. `createGame` lo convierte en un `GameState`.
- **`Progress`** es lo que se guarda en el navegador.
- **`PieceModule`**: cada pieza es un archivo con una función `getMoves`. Todas se reúnen en el registro `PIECES`.

Regla común: **el estado nunca se modifica**. Cada función devuelve un objeto nuevo con el cambio (`{ ...state, campo: valorNuevo }`).

## 4. El motor del juego

### 4.1 Tablero y piezas

`board.js` tiene las funciones básicas del tablero: crearlo, saber si una casilla está dentro, leer, poner y mover piezas y buscar una pieza. Todas devuelven tableros nuevos.

Cada pieza tiene su archivo en `engine/pieces/`. Hay dos formas de moverse, programadas una sola vez en `slide.js`:

- **Deslizarse** (torre, alfil, dama): avanzan casilla a casilla en cada dirección hasta salir del tablero, encontrar un obstáculo o una pieza propia (paran antes) o una enemiga (la capturan y paran).
- **Saltar** (rey, caballo): prueban una lista fija de desplazamientos. Lo que hay en medio no importa.
- **El peón** tiene reglas propias: avanza una casilla (dos desde su fila inicial), captura en diagonal y **corona en dama** al llegar a la última fila.

Gracias al registro `PIECES`, el resto del motor llama a `PIECES[piece.type].getMoves(...)` sin saber qué pieza es. Añadir una pieza nueva es añadir un archivo y una línea al registro.

Se usan solo las seis piezas del ajedrez clásico. No se han programado el enroque ni la captura al paso porque los niveles son puzles cortos que no los necesitan.

### 4.2 Movimientos legales, jaque, mate y ahogado

Que una pieza *pueda* ir a una casilla no significa que la jugada sea **legal**: no se puede dejar al propio rey en jaque. `getLegalMoves` (en `rules.js`) **simula** cada jugada y descarta las que dejan al rey atacado. Con esa única comprobación salen todas las reglas del rey: piezas clavadas, el rey no puede meterse en jaque y, estando en jaque, solo valen las jugadas que lo resuelven.

Con dos preguntas (¿está en jaque? y ¿tiene alguna jugada legal?) se distinguen los finales:

| ¿En jaque? | ¿Tiene jugadas? | Resultado |
|---|---|---|
| sí | sí | Jaque: tiene que resolverlo |
| sí | no | **Jaque mate** |
| no | no | **Ahogado** |
| no | sí | Partida normal |

### 4.3 Aplicar una jugada

`applyMove(state, move)` comprueba que haya pieza, que sea del color que tiene el turno y que la jugada sea legal. Si algo falla **devuelve el mismo estado sin cambios** en vez de lanzar un error, para que un clic raro no rompa la interfaz. Si es válida, mueve la pieza, corona el peón si hace falta, cambia el turno, suma la jugada (solo cuentan las del jugador) y la guarda en el historial.

### 4.4 Objetivos y resultado de la partida

Cada nivel tiene un objetivo (`docs/objetivos.md`):

- **`reachSquare`**: llevar el rey blanco a una casilla concreta.
- **`checkmate`**: dar jaque mate a las negras.

Los objetivos están en un registro, `OBJECTIVES`, igual que las piezas: `isObjectiveMet` lee el `type` y ejecuta su función. Un tipo desconocido lanza un `RangeError` para detectar errores en `levels.json`.

`checkStatus` decide el resultado en este orden: (1) si el objetivo se cumple, **gana**; (2) en su turno, si el jugador está en mate o no tiene jugadas, **pierde**; (3) en un nivel de mate, si ahoga a las negras, **pierde** (ya no se les puede dar mate); (4) si supera el límite de jugadas, **pierde**; (5) si no, sigue jugando.

En los niveles `reachSquare`, si las negras se quedan sin jugadas (por ejemplo, porque se les capturó su última pieza) la partida no termina: **pasan el turno** y el jugador sigue hasta llegar a la meta.

### 4.5 Obstáculos

Cada nivel indica **cuántos** obstáculos quiere, no dónde van. `createGame` los coloca al azar en cada partida, así un mismo nivel nunca es igual (`docs/obstaculos.md`). Un obstáculo es un muro para los dos colores: ninguna pieza puede pararse en él ni atravesarlo, salvo el caballo, que salta por encima. También tapan los jaques.

Para que el azar no haga imposible el nivel:

1. Nunca se coloca un obstáculo sobre una pieza, en la casilla objetivo ni alrededor del rey blanco.
2. Cada colocación se comprueba con `isPlayable`. En los niveles `reachSquare` se busca un camino entre el rey y la meta con una **búsqueda en anchura (BFS)**: se exploran las casillas vecinas en «ondas» desde el rey hasta llegar a la meta o quedarse sin casillas nuevas. En los niveles de mate se comprueba que el rey negro tenga alguna casilla vecina libre.
3. Si no sirve, se prueba otra colocación. Tras 50 intentos fallidos se juega sin obstáculos.

### 4.6 Niveles

Los niveles son **datos**, no código: están en `levels.json` y se pueden cambiar sin programar (`docs/niveles.md`). Hay 9 niveles (3 fáciles, 3 medios y 3 difíciles). Al ganar uno se desbloquea el siguiente. La dificultad sube por cuatro vías: la IA piensa más jugadas, aparece el objetivo de jaque mate, hay más piezas que coordinar y el margen de jugadas es más justo.

Cada nivel se probó con partidas simuladas con el motor real y un jugador automático de tres niveles de habilidad (experto, medio y novato). Con los resultados se ajustaron los límites de jugadas y el número de obstáculos.

### 4.7 Flujo de una jugada

El diagrama de secuencia muestra qué pasa desde que el jugador pulsa una pieza hasta que responde la IA:

```mermaid
sequenceDiagram
  actor J as Jugador
  participant G as Game.jsx
  participant R as gameReducer
  participant M as engine (index.js)
  participant W as Web Worker (IA)
  J->>G: clic en una pieza blanca
  G->>R: dispatch SELECT
  R->>M: getLegalMoves(state, casilla)
  M-->>R: destinos legales
  R-->>G: selected + highlights (se pintan)
  J->>G: clic en un destino resaltado
  G->>R: dispatch MOVE
  R->>M: applyMove + checkStatus
  M-->>R: estado nuevo · turno de negras
  R-->>G: aiThinking = true (tablero bloqueado)
  G->>M: getAIMove(state, dificultad, signal) tras 400 ms
  M->>W: postMessage({ state, depth, randomChance })
  W->>W: chooseMove → findBestMove (minimax α-β)
  W-->>M: jugada { from, to }
  M-->>G: Promise resuelta
  G->>R: dispatch MOVE (jugada de la IA)
  R-->>G: aiThinking = false · status
  alt status = won o lost
    G-->>J: Modal de resultado (y se guarda el progreso si gana)
  end
```

## 5. La inteligencia artificial

La IA juega con las negras. La idea en una frase: **prueba sus jugadas, las respuestas del jugador, sus respuestas a esas respuestas… unas cuantas jugadas por delante, puntúa cómo queda el tablero al final de cada camino y elige el que le sale mejor suponiendo que el jugador juega lo mejor posible** (`docs/ia.md`).

### 5.1 Evaluación

`evaluate(state)` le pone una nota a un tablero. Cuanto más alta, mejor para la IA.

- **Partida terminada**: ±100 000 (gana el jugador → −100 000; gana la IA → +100 000).
- **Partida en curso**: se suma el **material** (peón 100, caballo 320, alfil 330, torre 500, dama 900; las negras suman y las blancas restan) y, en los niveles `reachSquare`, se restan **20 puntos por cada casilla** que el rey blanco se acerca a la meta. Así la IA intenta cortarle el paso.

### 5.2 Minimax con poda alfa-beta

`minimax` recorre el árbol de jugadas posibles hasta una **profundidad** (número de jugadas de los dos bandos que mira por delante). En los turnos de la IA se queda con la nota más alta y en los del jugador con la más baja, porque supone que el jugador hará su mejor jugada. Además, entre dos victorias prefiere la más rápida y, si va a perder, retrasa la derrota.

La **poda alfa-beta** evita explorar ramas que seguro no se elegirán: si la IA ya tiene asegurada una nota por un camino y descubre que otra rama será peor, deja de mirarla. El resultado es el mismo que sin poda (lo comprueba un test), pero mucho más rápido.

### 5.3 Ordenación de movimientos (tarea 4.A1)

La poda corta antes si se prueban primero las mejores jugadas. Por eso, antes de recorrerlas, `orderMoves` pone **primero las capturas** y, entre ellas, las que capturan la pieza más valiosa con la menos valiosa (técnica *MVV-LVA*: nota = valor capturado × 10 − valor de la pieza que captura). La IA juega exactamente igual, solo más rápido: se compararon 106 jugadas antes y después del cambio y coinciden todas.

### 5.4 Dificultades

La dificultad del nivel (`difficulty` en `levels.json`) decide la fuerza de la IA (`ai/config.js`):

| Dificultad | Profundidad | Jugadas al azar |
|---|---|---|
| Fácil | 1 | 30 % |
| Media | 3 | 0 % |
| Difícil | 4 | 0 % |

`chooseMove` junta las dos formas de jugar: con la probabilidad indicada hace una jugada legal al azar (`randomAI.js`) y el resto de las veces usa minimax. Así la IA fácil «se equivoca» como un principiante.

### 5.5 Web Worker

Minimax puede tardar cientos de milisegundos. Si se ejecutara en el hilo principal, la pantalla se quedaría congelada mientras tanto. Por eso `getAIMove` crea un **Web Worker** (un segundo hilo del navegador), le envía el estado con `postMessage` y espera la respuesta en una Promise.

- Mientras la IA piensa, el reducer pone `aiThinking = true`: se muestra el indicador «IA pensando…» y el tablero no admite clics.
- Si el jugador sale de la partida, un `AbortController` termina el Worker al momento, para que no responda a una partida que ya no existe.
- Si el Worker falla, la Promise se rechaza, el error se muestra en la consola y se quita el indicador para que la pantalla no quede bloqueada.
- En los tests no existe `Worker` (se ejecutan en Node con jsdom), así que la jugada se calcula en el mismo hilo con la misma función `chooseMove`.

### 5.6 Rendimiento

Se midió solo el tiempo de `findBestMove`, 10 jugadas por combinación de dificultad y nivel, con un nivel ligero (`easy-1`) y uno de prueba muy cargado (16 piezas) como peor caso (`docs/rendimiento-ia.md`). El límite aceptable eran 3 segundos.

| Dificultad | Nivel | Media antes de 4.A1 | Media después de 4.A1 |
|---|---|---|---|
| Media (3) | prueba-cargado | 50,6 ms | 33,1 ms |
| Difícil (4) | easy-1 | 12,1 ms | 8,6 ms |
| Difícil (4) | prueba-cargado | 627,2 ms | **279,3 ms** |

Ninguna jugada se acerca a los 3 segundos. Con la ordenación, el peor caso es **2,2 veces más rápido**. Los niveles difíciles reales tienen como máximo 8 piezas, la mitad que el nivel de prueba.

## 6. Persistencia

`storage.js` guarda el progreso en `localStorage` bajo la clave `chess-progress-v1` (`docs/persistencia.md`). Se guardan los niveles desbloqueados, los completados y los ajustes (sonido, pistas y animaciones). La partida en curso no se guarda: vive en memoria.

- `loadProgress()` nunca falla: si no hay datos o el JSON está corrupto, devuelve el progreso inicial (solo `easy-1` desbloqueado) y completa los campos que falten.
- `saveProgress()` y `resetProgress()` capturan los errores del navegador (por ejemplo, almacenamiento lleno o bloqueado) para que el juego siga funcionando.
- El sufijo `v1` permite cambiar el formato en el futuro sin confundirlo con datos antiguos.

## 7. Calidad: tests e integración continua

Cada funcionalidad tiene sus tests junto al código (`archivo.test.js`). En la rama `develop`, a 8/12/2026, hay **32 archivos de test con 398 tests en verde** (y uno que se salta a propósito: la medición de rendimiento, que solo se ejecuta con la variable `MEDIR_IA`).

| Zona | Qué se prueba |
|---|---|
| Motor | Movimientos de cada pieza, jaque, mate, ahogado, aplicar jugadas, objetivos, resultado de la partida, obstáculos (200 partidas seguidas alcanzables) y que todos los niveles se pueden cargar y jugar. |
| IA | Captura piezas gratis, encuentra el mate en 1, evita el mate, la poda da el mismo resultado que sin poda, ordenación de movimientos y tiempo máximo. |
| Interfaz | Tablero, piezas, HUD, modales, indicador de la IA, pantallas y desbloqueo de niveles. |
| Servicios | Guardar, cargar y JSON corrupto. |

Los tests que dependen del azar usan una **semilla fija**, así dan siempre el mismo resultado.

**Integración continua (CI):** en cada Pull Request, GitHub Actions instala el proyecto con Node 22 y ejecuta `npm run lint` y `vitest run`. Una PR no se fusiona si la CI no está en verde ni sin la aprobación de otro miembro del equipo.

## 8. Despliegue

La web es **estática**: después de `npm run build`, la carpeta `dist/` contiene solo HTML, JavaScript, CSS e imágenes. Todo se ejecuta en el navegador del jugador, incluida la IA; no hay servidor ni base de datos. Por eso se puede publicar gratis en Vercel, que vuelve a publicar la web cada vez que se fusiona algo en `main` (tarea 4.C3). Como se usa React Router, se añade un `vercel.json` que redirige todas las direcciones a `index.html`, para que recargar en `/levels` no dé error 404.

```mermaid
flowchart TB
  subgraph DEV["Desarrollo · ordenadores del equipo"]
    VS["VS Code + Node 22<br/>npm run dev (Vite, localhost)"]
  end
  subgraph GH["GitHub · AaronWzks/cheszle-project"]
    Repo["Ramas feature/* → develop → main"]
    CI["GitHub Actions (CI)<br/>npm ci · npm run lint · vitest run"]
    Repo -- "en cada Pull Request" --> CI
  end
  subgraph VER["Vercel · hosting (tarea 4.C3)"]
    Build["npm run build → carpeta dist/"] --> CDN["Web estática<br/>index.html + JS + CSS + SVG"]
  end
  subgraph NAV["Navegador del jugador (ordenador o móvil)"]
    Main["Hilo principal<br/>React: pantallas, tablero, reducer"]
    W["Web Worker<br/>IA: minimax"]
    LSt[("localStorage<br/>progreso y ajustes")]
    Main <-- "postMessage" --> W
    Main <-- "JSON" --> LSt
  end
  VS -- "git push" --> Repo
  Repo -- "fusión en main" --> Build
  CDN -- "HTTPS" --> Main
```

**Flujo de trabajo con Git:** nadie trabaja directamente en `main` ni en `develop`. Cada tarea se hace en una rama `feature/...`, se sube a GitHub y se abre una Pull Request hacia `develop`, que revisa otro miembro (revisión cruzada). `main` solo recibe versiones probadas.

## 9. Decisiones tomadas

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| Pasar de Unity a una web con React | Mantener la app Android | Se juega desde cualquier dispositivo con un enlace y el equipo ya conocía tecnologías web. |
| JavaScript sin TypeScript | TypeScript | Menos complejidad para un equipo junior; los tipos se documentan con JSDoc. |
| Motor en JavaScript puro, separado de React | Lógica dentro de los componentes | Se prueba sin pantalla y se reutiliza en el Web Worker. |
| Contrato del motor fijado al principio | Ir definiéndolo sobre la marcha | Los tres miembros pudieron trabajar en paralelo con un estado de prueba. |
| Estado inmutable y solo con datos simples | Clases con métodos | Lo exige `postMessage` y encaja con cómo React detecta los cambios. |
| `useReducer` + Context | Una librería externa (Redux) | Viene con React y basta para el tamaño del proyecto. |
| Registros `PIECES` y `OBJECTIVES` | Cadenas de `if` / `switch` | Añadir una pieza o un objetivo no obliga a tocar el resto del motor. |
| `applyMove` devuelve el mismo estado si la jugada no es válida | Lanzar un error | Un clic raro no rompe la interfaz. |
| Niveles en JSON | Niveles programados en código | Se diseñan y ajustan sin programar, y un test los valida. |
| Obstáculos al azar con comprobación BFS | Obstáculos fijos | Cada partida es distinta y el nivel sigue siendo resoluble. |
| Minimax con poda alfa-beta | Solo jugadas al azar, o algoritmos más complejos | Juega bien a poca profundidad y se puede explicar y probar. |
| Dificultad = profundidad + probabilidad de jugar al azar | Funciones de evaluación distintas por nivel | Dos números en `config.js` bastan para ajustar la dificultad. |
| IA en un Web Worker | Calcular en el hilo principal | La pantalla no se congela mientras piensa. |
| Solo piezas clásicas; sin enroque ni captura al paso | Piezas nuevas y reglas completas | Los niveles son puzles cortos y no las necesitan. |
| `localStorage` con clave versionada | Servidor con base de datos | No hace falta cuenta ni servidor y la web puede ser estática. |
| Vercel | Servidor propio | Gratis y se publica solo al fusionar en `main`. |

## 10. Problemas encontrados y soluciones

| Problema | Causa | Solución |
|---|---|---|
| La pantalla se congelaba mientras pensaba la IA. | Minimax se ejecutaba en el mismo hilo que la interfaz. | Web Worker (2.C2) e indicador «IA pensando…» con el tablero bloqueado (2.C3). |
| La IA podía responder a una partida que ya no existía. | El jugador salía de la pantalla mientras el Worker calculaba. | `AbortController`: al salir se termina el Worker. En 4.A2 se corrigió que una petición ya cancelada se ignoraba cuando no había Worker. |
| En los tests no existe `Worker`. | Los tests se ejecutan en Node (jsdom), no en un navegador. | Si no hay `Worker`, se calcula en el mismo hilo con la misma `chooseMove`. |
| Con profundidad 4, una posición de 12 piezas tardaba unos 8 s en las primeras pruebas. | El árbol de jugadas crece muy deprisa. | Niveles difíciles con 8 piezas como máximo, medición sistemática (2.C5) y ordenación de movimientos (4.A1): el peor caso medido bajó de unos 630 ms a unos 280 ms. |
| El azar podía encerrar al rey o cerrar el camino a la meta. | Obstáculos colocados sin comprobar nada. | Casillas prohibidas, comprobación BFS y hasta 50 intentos (3.B2). |
| Las negras sin jugadas bloqueaban la partida en los niveles de llegar a una casilla. | No había regla para ese caso. | Las negras pasan el turno en los niveles `reachSquare`; en los de mate, ahogarlas es perder. |
| El rey enemigo podía aparecer como casilla que se podía capturar. | Tras pasar el turno estando en mate, el rey negro quedaba atacado en el turno del jugador. | `getLegalMoves` nunca devuelve como destino la casilla de un rey (4.A2). |
| El rey blanco no podía entrar en la casilla meta si estaba atacada. | La regla de no dejar al rey en jaque se aplicaba también a la jugada que gana. | En los niveles `reachSquare`, entrar en la meta es legal aunque esté atacada, porque la partida termina en ese momento (4.A2). |
| La detección de casillas atacadas por peones no era fiable. | Se usaban los movimientos del peón, que solo incluyen la diagonal si hay una pieza enemiga. | `isAttacked` trata al peón aparte: ataca sus dos diagonales hacia delante (4.A2). |
| En el nivel `medium-2` se podía capturar al rey negro en la primera jugada. | La dama empezaba atacando al rey por la diagonal. | Se movió la dama y se añadió un test que comprueba que ningún rey empieza en jaque (4.A2). |
| Niveles demasiado difíciles o demasiado fáciles. | El diseño en papel no tenía en cuenta los obstáculos reales ni la fuerza de la IA. | Partidas simuladas con tres niveles de habilidad y ajuste de límites y obstáculos (3.C1). |
| Un icono funcionaba en Windows pero no al publicar. | Linux (CI y Vercel) distingue mayúsculas de minúsculas en los nombres de archivo. | Nombres en minúsculas y en inglés, iguales que `color` y `type` (`white-king.svg`). |
| Los tests que dependían del azar fallaban a veces. | Cada ejecución daba un resultado distinto. | Semilla fija en los tests aleatorios. |

## 11. Límites conocidos y posibles mejoras

- **Horizonte de la IA:** no ve más allá de su profundidad. En fácil (profundidad 1) no prevé que el rey llegue a la meta en la jugada siguiente; es intencionado.
- **Ahogar también es ganar para la IA:** si el jugador se queda sin jugadas, pierde, así que la IA valora igual el ahogado que el mate.
- **Empates:** si varias jugadas tienen la misma nota, la IA juega la primera que encuentra.
- **Progreso local:** está en un solo navegador; no se sincroniza entre dispositivos.
- **Mejoras posibles:** profundización iterativa con límite de tiempo, tabla de transposición (recordar posiciones ya evaluadas), más tipos de objetivo usando el registro `OBJECTIVES` y sincronizar el progreso con una cuenta.
