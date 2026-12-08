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
| 9 | Ayudar a reconocer y corregir errores | La derrota explica el motivo y ofrece «Reintentar»; un nivel inexistente tiene su mensaje | P3, P8 | 3 |
| 10 | Ayuda y documentación | «Cómo jugar» explica objetivo, piezas y obstáculos | P6 | 2 |

## Problemas encontrados

| ID | Heurística | Pantalla | Problema | Gravedad | Solución propuesta | Estado |
|---|---|---|---|---|---|---|
| P1 | 1 | Partida | Al cerrar el resultado con Escape, el tablero deja de responder, pero puede seguir poniendo «Tu turno». Tampoco hay forma de volver a «Siguiente nivel» | 3 | Mostrar «Partida terminada» en lugar del turno y un botón «Ver resultado» | Arreglado |
| P2 | 3 y 5 | Partida | Salir y Reiniciar actúan al momento. Un clic por error hace perder la partida, y al reiniciar cambian además los obstáculos | 3 | Pedir confirmación si ya se ha hecho alguna jugada y la partida no ha terminado | Arreglado |
| P3 | 9 | Cualquier URL desconocida | Se ve una pantalla vacía, sin mensaje ni botón para volver. El plan (0.C3) pedía redirigir al menú | 3 | Añadir la ruta `*` que redirige al menú | Arreglado |
| P4 | 3 | Partida | No se puede deshacer una jugada | 2 | Botón «Deshacer». Es una funcionalidad nueva, así que queda como mejora futura | Mejora futura |
| P5 | 4 | Menú, ajustes y niveles | El botón se llama «Ajustes» y la pantalla, «Configuración». El mismo objetivo aparece con y sin punto final | 1 | Usar «Ajustes» en los dos sitios y unificar el texto del objetivo | Arreglado |
| P6 | 6 y 10 | Partida | «Cómo jugar» solo se abre desde el menú. Para consultar cómo se mueve una pieza hay que salir y se pierde la partida | 2 | Botón de ayuda en la partida que abra la misma ventana | Pendiente |
| P7 | 7 | Partida (móvil) | Con 360 px de ancho, cada casilla mide unos 40 px, menos que los 48 px recomendados para tocar con el dedo | 1 | Ninguna: ocho casillas de 48 px no caben en ese ancho. Si se toca una casilla equivocada que no es un destino, no se mueve nada | Aceptado |
| P8 | 9 | Selección de nivel | Al abrir la URL de un nivel bloqueado se vuelve a la lista sin explicar por qué | 1 | Mostrar un aviso corto en la lista | Pendiente |

## Comparación con el análisis del Entregable 4

Pendiente: falta el documento del Entregable 4. Cuando esté, aquí se indicará qué problemas de los mockups se han resuelto, cuáles siguen y cuáles son nuevos de la versión web.

## Conclusión

No había ningún problema de gravedad 4. Los tres de gravedad 3 (P1, P2 y P3) se han arreglado en esta misma tarea, con sus tests, y también P5. Quedan abiertos P6 (gravedad 2) y P8 (gravedad 1); P4 queda como mejora futura y P7 se acepta como está.
