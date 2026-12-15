# Informe de pruebas

Tarea 4.C2. Este documento resume cómo se ha probado Cheszle: los tests automáticos (Vitest) y las pruebas manuales en navegadores y móviles (tarea 4.C1).

- **Fecha del informe:** 15 de diciembre de 2026 (actualización del informe del 9 de diciembre).
- **Autores:** MªJosé pruebas ordenador y Aarón las de Android
- **Versión probada (manual):** PM-01 a PM-43 con el commit `db075a4` (rama `develop`, merge de la PR #69). PM-09 y PM-11 se volvieron a probar después de la PR #71. PM-44 a PM-49 con el commit `ce9658c` (merge de la PR #94).
- **Versión probada (automática):** commit `dd50407` (rama `develop`, merge de la PR #96).

## 1. Tests automáticos

### Cómo se ejecutan

```bash
npm test                          # modo vigilancia (se repiten al guardar)
npx vitest run --coverage         # una sola vez, con informe de cobertura
```

La cobertura necesita el paquete `@vitest/coverage-v8` (se instala con `npm install -D @vitest/coverage-v8`).

### Resultado

| Dato | Valor |
|---|---|
| Archivos de test | 41 (40 pasan, 1 se salta) |
| Tests | 501 (500 pasan, 1 se salta, 0 fallan) |
| Duración | algo más de 1 minuto |

El test que se salta es el de `src/engine/ai/rendimiento.test.js`. Mide cuánto tarda la IA y solo se ejecuta a mano, porque el tiempo depende del ordenador (ver `docs/rendimiento-ia.md`).

### Tests por carpeta

| Carpeta | Qué se prueba | Archivos | Tests |
|---|---|---|---|
| `src/engine` | Tablero, piezas, reglas, jaque, muros, objetivos, niveles y coronas | 9 | 249 |
| `src/engine/ai` | Evaluación, minimax, elección de jugada e IA aleatoria | 6 | 58 |
| `src/pages` | Menú, selección de nivel, partida, resultado y ajustes | 7 | 68 |
| `src/components` | Tablero, casillas, piezas, HUD, pausa, ventanas, confeti y trofeo | 12 | 66 |
| `src/state` | Reducer y contexto de la partida | 2 | 24 |
| `src/services` | Sonido, música y guardado en `localStorage` | 3 | 34 |
| `src` (raíz) | Arranque de la app | 2 | 2 |
| **Total** | | **41** | **501** |

### Cobertura

| Medida | Porcentaje | Cubierto / total |
|---|---|---|
| Sentencias (statements) | 95,77 % | 929 / 970 |
| Ramas (branches) | 95,31 % | 651 / 683 |
| Funciones | 96,19 % | 202 / 210 |
| Líneas | 95,68 % | 843 / 881 |

Archivos que no llegan al 100 % de líneas:

| Archivo | Líneas | Por qué |
|---|---|---|
| `src/engine/index.js` | 68,75 % | Las líneas 173-202 crean el Web Worker de la IA. En los tests (jsdom) no existe `Worker`, así que la IA se calcula sin hilo aparte. El Worker se ha comprobado en las pruebas manuales (PM-17 y PM-43). |
| `src/App.jsx` | 71,42 % | Las líneas 23-32 arrancan la música tras el primer clic y la paran al cambiar de pestaña. Se ha comprobado en la prueba manual PM-47. |
| `src/components/Square.jsx` | 92,50 % | Casos poco frecuentes de las etiquetas de accesibilidad de la casilla. |
| `src/pages/LevelSelect.jsx` | 93,75 % | Caminos de error poco probables al leer el progreso. |
| `src/pages/Game.jsx` | 94,69 % | Parte de la celebración del trofeo y algún caso del aviso de resultado. |
| `src/services/storage.js` | 97,14 % | Una comprobación defensiva de progreso guardado con un formato no válido. |
| `src/engine/ai/minimax.js` | 97,36 % | Una rama de poda que no se da en los tableros de los tests. |
| `src/services/music.js` | 97,40 % | La limpieza de cada nota de la música cuando termina de sonar. |
| `src/components/HUD.jsx` | 97,72 % | Una línea del botón de confirmación. |
| `src/engine/rules.js` | 97,87 % | Una comprobación defensiva de casilla fuera del tablero. |

## 2. Pruebas manuales

### Navegadores y dispositivos

| Código | Navegador | Versión | Dispositivo | Sistema operativo | Fecha |
|---|---|---|---|---|---|
| CH | Google Chrome | 158 | Ordenador | Windows 11 | 08/12/2026 y [fecha] |
| FF | Mozilla Firefox | 161.0.1 | Ordenador | Windows 11 | 08/12/2026 y [fecha] |
| BR | Brave | 1.100.62 (Chromium 158) | Ordenador | Windows 11 | 08/12/2026 y [fecha] |
| AN | Chrome | 158 | Móvil Android | Android 17 | 08/12/2026 y [fecha] |

La primera fecha corresponde a PM-01 a PM-43 y la segunda a PM-44 a PM-49, que se añadieron después para probar las funciones incorporadas al final (pausa, música, confeti, trofeos y «Sobre Cheszle»).

No se ha hecho la sesión en iPhone (Safari) ni en Microsoft Edge, así que el informe no incluye resultados de esos navegadores.

Los pasos completos de cada prueba están en la guía de la tarea 4.C1. Los problemas conocidos de `docs/nielsen-web.md` no se cuentan como fallos.

### Resumen por navegador

| | CH | FF | BR | AN |
|---|---|---|---|---|
| OK | 48 | 47 | 47 | 43 |
| Fallo | 0 | 0 | 0 | 0 |
| N/A (no aplica) | 1 | 2 | 2 | 6 |
| **Total** | **49** | **49** | **49** | **49** |

En la primera ronda (08/12/2026) PM-11 falló en los cuatro navegadores (ver B-01). Tras la corrección de la PR #71 se volvió a probar con resultado correcto.

**Leyenda de la tabla de abajo:** OK = ha pasado lo esperado · Fallo = ha pasado otra cosa · N/A = la prueba no se puede hacer en ese dispositivo.

### Tabla de pruebas

| ID | Caso | Pasos | Resultado esperado | Resultado obtenido | Estado | Navegador |
|---|---|---|---|---|---|---|
| PM-01 | Abrir la web | Abrir la dirección de la web en una pestaña nueva. | Se ve el menú principal con el logotipo y sus botones. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-02 | Ventana «Cómo jugar» | En el menú, pulsar «Cómo jugar» y luego cerrar la ventana. | Se abre una ventana con las instrucciones y se cierra sin cambiar de pantalla. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-03 | Ir a la selección de niveles | En el menú, pulsar «Jugar». | Se abre `/levels` con la lista de niveles. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-04 | Nivel bloqueado | Con el progreso vacío, intentar entrar en un nivel que no es el primero. | El nivel aparece bloqueado y no se puede abrir. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-05 | Volver al menú | En la selección de niveles, pulsar «Volver al menú». | Se vuelve al menú principal. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-06 | Empezar el nivel 1 | Pulsar el nivel 1. | Se abre la partida con el tablero, el HUD y el objetivo del nivel. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-07 | Seleccionar pieza | Pulsar una pieza blanca. | La pieza queda marcada y se ven sus movimientos posibles. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-08 | Mover una pieza | Con una pieza marcada, pulsar una casilla válida. | La pieza se mueve, cambia el turno y la IA responde. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-09 | Movimiento no permitido | Con una pieza marcada, pulsar una casilla a la que no puede ir. | La pieza no se mueve y aparece un aviso de movimiento no válido. | Al principio la jugada no se hacía, pero no salía ningún aviso. Se corrigió en la PR #71 y en la re-prueba sale el aviso (ver B-02). | OK | CH OK · FF OK · BR OK · AN OK |
| PM-10 | Muros | En un nivel con muros, intentar mover una pieza a través de un muro. | Los muros bloquean el paso; ninguna pieza los atraviesa. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-11 | Jaque al jugador | Dejar que la IA dé jaque al rey blanco e intentar un movimiento que no lo salve. | Se avisa del jaque y solo se permiten movimientos que sacan al rey del jaque. | En la primera ronda no aparecía ningún mensaje al intentar una jugada que no salva al rey (ver B-01). Se corrigió en la PR #71 y en la re-prueba aparece el aviso «Tu rey quedaría en jaque». | OK | CH OK · FF OK · BR OK · AN OK |
| PM-12 | Reiniciar | En la partida, pulsar «Reiniciar» y confirmar. | El nivel vuelve a la posición inicial y el contador de jugadas a cero. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-13 | Salir de la partida | En la partida, pulsar «Salir» y confirmar. | Se vuelve a la selección de niveles. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-14 | Ganar un nivel fácil (llegar a la casilla) | Jugar un nivel fácil y llevar la pieza a la casilla objetivo. | Aparece la ventana de victoria y se desbloquea el siguiente nivel. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-15 | Siguiente nivel | En la ventana de victoria, pulsar «Siguiente nivel». | Se abre el nivel siguiente desde el principio. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-16 | Ganar un nivel medio (jaque mate) | Jugar un nivel medio y dar jaque mate al rey negro. | Aparece la ventana de victoria. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-17 | Jugar un nivel difícil | Jugar un nivel difícil varios turnos. | La IA responde sin bloquear la página (aparece «pensando» y luego mueve). | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-18 | Último nivel | Ganar el último nivel. | Aparece la pantalla final, sin botón de «Siguiente nivel». | Lo esperado. | OK | CH OK · FF OK · BR OK · AN N/A |
| PM-19 | Perder por límite de jugadas | Gastar todas las jugadas del nivel sin cumplir el objetivo. | Aparece la ventana de derrota con el motivo. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-20 | Reintentar | En la ventana de derrota, pulsar «Reintentar». | El nivel empieza de nuevo. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-21 | Ahogado (opcional) | Dejar a las negras sin movimientos y sin estar en jaque. | La partida termina con el mensaje de ahogado. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-22 | Cerrar el resultado y volver a verlo | Cerrar la ventana de resultado y pulsar el botón para verla otra vez. | La ventana se cierra y se puede volver a abrir. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-23 | El progreso sobrevive a recargar | Ganar un nivel y recargar la página (F5). | Los niveles desbloqueados siguen desbloqueados. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-24 | Continuar | Con progreso guardado, volver al menú y pulsar «Continuar». | Se abre el primer nivel sin completar. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-25 | Cerrar y abrir el navegador | Cerrar el navegador entero y abrir la web de nuevo. | El progreso se mantiene. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-26 | Recargar en cualquier pantalla | Recargar en `/levels`, `/settings` y `/play/:id`. | Cada pantalla vuelve a cargar sin error 404. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-27 | URL de un nivel bloqueado | Escribir en la barra la dirección `/play/` de un nivel bloqueado. | No deja jugar ese nivel. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-28 | Abrir Ajustes | En el menú, pulsar «Ajustes». | Se abre la pantalla de ajustes con sus opciones. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-29 | Sonido | Activar y desactivar «Sonido» y mover una pieza cada vez. | Suena al mover solo cuando está activado. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-30 | Mostrar movimientos posibles | Desactivar la opción y marcar una pieza en la partida. | Ya no se dibujan los movimientos posibles. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-31 | Animaciones y que se guarden | Cambiar «Animaciones» y recargar la página. | El cambio se aplica y se mantiene al recargar. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-32 | Borrar progreso | Pulsar «Borrar progreso» y confirmar. | Solo queda desbloqueado el primer nivel. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-33 | Partida entera solo con teclado | Jugar un nivel usando solo Tab, Enter y las flechas. | Se puede jugar de principio a fin sin ratón. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN N/A |
| PM-34 | El foco siempre se ve | Recorrer todas las pantallas con Tab. | El elemento con el foco siempre tiene un borde visible. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN N/A |
| PM-35 | Lighthouse | Pasar Lighthouse (DevTools de Chrome) en el menú y en la partida. | Accesibilidad con buena puntuación y sin errores graves. | Lo esperado. | OK | CH OK · FF N/A · BR N/A · AN N/A |
| PM-36 | Lector de pantalla (opcional) | Recorrer el menú y la partida con el Narrador de Windows. | Se leen los botones, las casillas y los avisos. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN N/A |
| PM-37 | Móvil en vertical y en horizontal | Jugar en el móvil y girarlo. | El tablero cabe entero y se puede jugar en las dos posiciones. | Lo esperado. | OK | CH N/A · FF N/A · BR N/A · AN OK |
| PM-38 | Tamaños en el ordenador | Probar con el modo dispositivo de DevTools en varios tamaños. | La interfaz se adapta sin cortes ni barras de desplazamiento raras. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN N/A |
| PM-39 | Botón «atrás» del navegador | Ir menú → niveles → partida y pulsar «atrás» varias veces. | Se vuelve a las pantallas anteriores en orden. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-40 | Nivel que no existe | Escribir `/play/999` en la barra de direcciones. | Se muestra un aviso o se vuelve a la selección de niveles, sin pantalla en blanco. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-41 | Dirección desconocida | Escribir una dirección inventada (por ejemplo `/hola`). | Se redirige al menú principal. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-42 | Modo incógnito | Abrir la web en una ventana privada y jugar. | Se puede jugar con normalidad. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-43 | Consola sin errores | Jugar un nivel con la consola de DevTools abierta. | No aparecen errores en rojo. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-44 | Pausa | Empezar un nivel, hacer una jugada y pulsar el botón de pausa. Pulsar «Continuar partida». Volver a abrir la pausa y cerrarla con Escape. | Se abre la ventana de pausa y, al continuar o cerrar, la partida sigue exactamente igual (mismas piezas y jugadas restantes). | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-45 | Ajustes desde la pausa | En la pausa, abrir «Ajustes», desactivar «Mostrar movimientos posibles», pulsar «Volver a pausa» y continuar. Marcar una pieza. | Al cerrar los ajustes se vuelve a la pausa y ya no se dibujan los movimientos posibles, sin reiniciar la partida. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-46 | Menú principal desde la pausa | Hacer al menos una jugada, abrir la pausa y pulsar «Menú principal». Elegir primero «Seguir jugando» y después repetirlo confirmando. | Se pide confirmación. Con «Seguir jugando» la partida sigue igual; al confirmar se vuelve al menú y el progreso se mantiene. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-47 | Música y efectos | Abrir la web y hacer un primer clic. Cambiar de pestaña y volver. En Ajustes, desactivar «Música» dejando «Sonido» activado y mover una pieza. | La música empieza tras el primer clic, se para al cambiar de pestaña y vuelve al regresar. Sin música, los efectos siguen sonando. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-48 | Confeti y trofeos | Ganar un nivel. Después ganar el último nivel fácil (easy-3). | Al ganar sale confeti en la ventana de victoria. Al superar easy-3 aparece la celebración del trofeo de bronce. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |
| PM-49 | Sobre Cheszle | En el menú, pulsar «Sobre Cheszle» y después «Repositorio en GitHub». | Se muestran el proyecto, el grupo y los integrantes, y el enlace abre el repositorio en otra pestaña. | Lo esperado. | OK | CH OK · FF OK · BR OK · AN OK |

## 3. Bugs encontrados

### Bugs de las pruebas manuales

| ID | Prueba | Navegador | Qué pasa | Issue | Gravedad | Responsable | Estado |
|---|---|---|---|---|---|---|---|
| B-01 | PM-11 | CH, FF, BR, AN | Con el rey blanco en jaque, al pulsar una casilla que no lo saca del jaque la jugada no se hace, pero no aparece ningún mensaje. | — | Media | Adrián | Corregido en la PR #71 (aviso «Tu rey quedaría en jaque»). Re-prueba OK |
| B-02 | PM-09 | CH, FF, BR, AN | Al pulsar una casilla a la que la pieza no puede ir, se quita la selección sin explicar nada (problema P9 de `docs/nielsen-web.md`). | — | Media | Adrián | Corregido en la PR #71. Re-prueba OK |
| B-03 | PM-19 | Todos | Al llegar el contador de jugadas a 0 sin cumplir el objetivo, el jugador podía hacer una jugada más antes de perder. La condición de derrota usaba «mayor que» (`>`) en lugar de «mayor o igual que» (`>=`). | — | Media | MªJosé | Corregido en la PR #83, con tests para perder al llegar al límite y ganar si el objetivo se cumple con la última jugada |

### Errores del motor corregidos antes de las pruebas manuales

Antes de la primera ronda de pruebas manuales se hizo una revisión del motor (tarea 4.A2, Aarón, PR #65). Cada error se reprodujo con un test que fallaba, se corrigió y se comprobó que todos los tests seguían pasando:

| Error | Gravedad | Archivo principal | Corrección |
|---|---|---|---|
| En `medium-2` la dama blanca empezaba atacando al rey negro | Alta | `levels.json` | Se movió la dama y se añadió un test que comprueba que ningún rey empieza en jaque en ningún nivel. |
| Se podía capturar el rey contrario cuando las negras pasaban turno tras un jaque mate | Alta | `rules.js` | Se descartan las jugadas cuyo destino es un rey. |
| Los peones se consideraban atacando hacia delante y no en diagonal | Media | `rules.js` | Tratamiento específico de los ataques del peón según su color. |
| La IA podía devolver una jugada ya cancelada cuando no hay Web Worker | Baja | `index.js` | Se comprueba la cancelación antes de calcular la jugada. |
| El rey no podía entrar en la casilla objetivo si estaba amenazada | Alta | `rules.js` | Excepción en los niveles `reachSquare`: el rey puede entrar en la casilla objetivo, porque al llegar se gana la partida. |

### Mejoras propuestas (no son fallos)

| Prueba | Propuesta | Estado |
|---|---|---|
| PM-18 | Mejorar la pantalla de victoria del último nivel. | Hecha: confeti al ganar y celebración con trofeo al completar cada dificultad (se prueba en PM-48). |

### Otros problemas conocidos

Los problemas de usabilidad que salieron en el análisis heurístico (tarea 4.B3) están en `docs/nielsen-web.md`, con su gravedad y su estado. No se repiten aquí porque no son fallos de las pruebas manuales; los que aparecieron durante las pruebas tal como los describe ese documento se han marcado como OK.

## 4. Conclusión

- Los 501 tests automáticos pasan (salvo el de rendimiento, que se ejecuta a mano) y la cobertura está por encima del 95 % en todas las medidas.
- Se han pasado 49 casos en 4 navegadores (196 resultados): 185 OK, 0 fallos y 11 que no aplican a ese dispositivo.
- En la primera ronda hubo 4 fallos, todos del mismo problema (PM-11, aviso del jaque). Ese problema y el de la PM-09 tenían la misma causa: faltaba el mensaje de movimiento no válido, que se añadió en la PR #71. Tras la corrección, las re-pruebas dieron OK.
- Después de la primera ronda se corrigió el error del contador de jugadas (B-03, PR #83) y se probaron las funciones nuevas (PM-44 a PM-49), todas con resultado OK.
- No se ha probado en iPhone ni en Microsoft Edge.