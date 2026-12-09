# Análisis heurístico de Nielsen (versión web)

Tarea 4.B3. Revisión de la app real con las 10 heurísticas de Nielsen, para compararla con el análisis que se hizo sobre los mockups en el Entregable 4.

- **Fecha:** 8 de diciembre de 2026.
- **Versión:** rama `develop` después de la PR #68.
- **Pantallas:** menú, selección de nivel, partida, resultado y ajustes.
- **Cómo se ha hecho:** recorrido de la app en Chrome, en escritorio (1280 × 800) y con tamaño de móvil (360 × 740), y lectura del código de las pantallas.

## Escala de gravedad

| Valor | Significado |
|---|---|
| 0 | No es un problema |
| 1 | Estético: se arregla si sobra tiempo |
| 2 | Menor: molesta, pero no impide jugar |
| 3 | Importante: hay que arreglarlo antes de la entrega |
| 4 | Catastrófico: impide usar la app |

## Resultado por heurística

La tabla recoge lo encontrado en la revisión, antes de los arreglos. El estado actual de cada problema está en la tabla siguiente.

| N.º | Heurística | Qué funciona | Problemas | Gravedad máxima |
|---|---|---|---|---|
| 1 | Visibilidad del estado del sistema | Turno, movimientos restantes, aviso «La IA está pensando…», última jugada resaltada y rey en jaque en rojo | P1 | 3 |
| 2 | Relación entre el sistema y el mundo real | Piezas y términos de ajedrez conocidos, muros con aspecto de muro, estrella en la casilla objetivo | Ninguno | 0 |
| 3 | Control y libertad del usuario | Salir y Reiniciar siempre a la vista, la selección se puede cancelar, los modales se cierran con Escape | P2, P4 | 3 |
| 4 | Consistencia y estándares | Mismos colores, botones y cabecera en todas las pantallas | P5 | 1 |
| 5 | Prevención de errores | Solo se permiten jugadas legales, los niveles bloqueados no se pueden pulsar, borrar el progreso pide confirmación | P2 | 3 |
| 6 | Reconocer antes que recordar | Movimientos posibles marcados, objetivo siempre visible, «Continuar» indica el nivel | P6 | 2 |
| 7 | Flexibilidad y eficiencia de uso | Se juega con ratón, dedo o teclado; «Continuar» va directo al último nivel; las ayudas se pueden desactivar | P7 | 1 |
| 8 | Diseño estético y minimalista | Solo se muestra lo necesario y el tablero es el protagonista | Ninguno | 0 |
| 9 | Ayudar a reconocer y corregir errores | La derrota explica el motivo y ofrece «Reintentar»; un nivel inexistente tiene su mensaje | P3, P8, P9 | 3 |
| 10 | Ayuda y documentación | «Cómo jugar» explica objetivo, piezas y obstáculos | P6, P10 | 2 |

## Problemas encontrados

| ID | Heurística | Pantalla | Problema | Gravedad | Solución propuesta | Estado |
|---|---|---|---|---|---|---|
| P1 | 1 | Partida | Al cerrar el resultado con Escape, el tablero deja de responder, pero puede seguir poniendo «Tu turno». Tampoco hay forma de volver a «Siguiente nivel» | 3 | Mostrar «Partida terminada» en lugar del turno y un botón «Ver resultado» | Arreglado |
| P2 | 3 y 5 | Partida | Salir y Reiniciar actúan al momento. Un clic por error hace perder la partida, y al reiniciar cambian además los obstáculos | 3 | Pedir confirmación si ya se ha hecho alguna jugada y la partida no ha terminado | Arreglado |
| P3 | 9 | Cualquier URL desconocida | Se ve una pantalla vacía, sin mensaje ni botón para volver. El plan (0.C3) pedía redirigir al menú | 3 | Añadir la ruta `*` que redirige al menú | Arreglado |
| P4 | 3 | Partida | No se puede deshacer una jugada | 2 | Botón «Deshacer». Es una funcionalidad nueva, así que queda como mejora futura | Mejora futura |
| P5 | 4 | Menú, ajustes y niveles | El botón se llama «Ajustes» y la pantalla, «Configuración». El mismo objetivo aparece con y sin punto final | 1 | Usar «Ajustes» en los dos sitios y unificar el texto del objetivo | Arreglado |
| P6 | 6 y 10 | Partida | «Cómo jugar» solo se abre desde el menú. Para consultar cómo se mueve una pieza hay que salir y se pierde la partida | 2 | Botón de ayuda en la partida que abra la misma ventana | Arreglado |
| P7 | 7 | Partida (móvil) | Con 360 px de ancho, cada casilla mide unos 40 px, menos que los 48 px recomendados para tocar con el dedo | 1 | Ninguna: ocho casillas de 48 px no caben en ese ancho. Si se toca una casilla equivocada que no es un destino, no se mueve nada | Aceptado |
| P8 | 9 | Selección de nivel | Al abrir la URL de un nivel bloqueado se vuelve a la lista sin explicar por qué | 1 | Mostrar un aviso corto en la lista | Pendiente |
| P9 | 9 | Partida | Al pulsar una casilla a la que la pieza no puede ir, se quita la selección sin explicar nada | 2 | Mensaje corto junto al tablero, como en el mockup de «Movimiento no válido» | Arreglado |
| P10 | 10 | Partida | No hay tutorial la primera vez que se juega | 1 | Ninguna: «Cómo jugar» explica lo mismo desde el menú y la partida, y los primeros niveles son sencillos | Aceptado |

## Comparación con el análisis del Entregable 4

El análisis anterior (apartado 2.3 del Entregable 4) se hizo sobre el prototipo de Figma para Android. No usaba gravedades, sino un grado de cumplimiento por heurística y una lista de mejoras previstas.

### Mejoras previstas entonces

| Heurística | Mejora prevista | En la versión web |
|---|---|---|
| 1 | Animar el movimiento de la pieza de la IA | **Hecho:** todas las piezas se deslizan desde su casilla de origen |
| 2 | Cambiar el nombre «Potenciador», poco descriptivo | **Ya no aplica:** la versión web no tiene potenciadores |
| 4 | Que «Nivel superado» permita volver, igual que «Nivel no superado» | **Hecho:** las dos ventanas tienen el botón «Menú» |
| 5 | Pedir confirmación también al reiniciar el nivel | **Hecho** en esta tarea (P2) |

### Cumplimiento por heurística

La columna de la web refleja el estado después de los arreglos, incluidos P6 y P9, que se hicieron en una segunda PR.

| N.º | Entregable 4 | Versión web | Qué ha cambiado |
|---|---|---|---|
| 1 | Cumple | Cumple | Se añaden el rey en jaque en rojo y los movimientos restantes. Ya no hay barra de progreso ni aviso de «Progreso guardado» |
| 2 | Cumple parcialmente | Cumple | Desaparece el término «Potenciador» |
| 3 | Cumple | Cumple | Los botones Salir y Reiniciar sustituyen al menú de pausa. Deshacer una jugada (P4) no estaba en ninguna de las dos versiones |
| 4 | Cumple parcialmente | Cumple | Las dos ventanas de resultado ofrecen volver al menú y se unifican los textos (P5) |
| 5 | Cumple | Cumple | La confirmación al salir estaba en los mockups, pero faltaba en la web. Se ha recuperado y ampliado a Reiniciar (P2) |
| 6 | Cumple | Cumple | El botón «?» de los mockups faltaba en la web. Se ha recuperado en la cabecera de la partida (P6) |
| 7 | Cumple | Cumple | Se puede jugar con teclado. La dificultad ya no se elige en Ajustes: depende del nivel |
| 8 | Cumple | Cumple | Sin cambios importantes |
| 9 | Cumple | Cumple | Se ha recuperado el mensaje de movimiento no válido, que distingue si la pieza no llega o si el rey quedaría en jaque (P9). La derrota explica el motivo, pero ya no da un consejo |
| 10 | Cumple | Cumple parcialmente | «Cómo jugar» se abre desde el menú y desde la partida (P6). Falta el tutorial inicial (P10) |

### Resumen

- **Resuelto:** tres de las cuatro mejoras previstas están hechas y la otra ya no aplica.
- **Perdido al pasar a la web y ya recuperado:** la confirmación al salir (P2), la ayuda durante la partida (P6) y el mensaje de movimiento no válido (P9).
- **Perdido y aceptado:** el tutorial (P10).
- **Nuevo en la web:** el tablero bloqueado al cerrar el resultado (P1), las URL desconocidas (P3), los textos distintos para lo mismo (P5) y la falta de aviso en los niveles bloqueados (P8). P1, P3 y P5 ya están arreglados.

## Conclusión

De los diez problemas encontrados, ninguno era de gravedad 4. Los tres de gravedad 3 (P1, P2 y P3) se han arreglado en esta misma tarea, con sus tests, y también P5. P6 y P9 (gravedad 2) se han arreglado después. Solo queda abierto P8 (gravedad 1). P4 queda como mejora futura, y P7 y P10 se aceptan como están.
