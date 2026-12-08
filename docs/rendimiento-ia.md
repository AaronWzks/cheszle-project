# Rendimiento de la IA (tarea 2.C5)

Este documento recoge cuánto tarda la IA en decidir su jugada en cada dificultad, para comprobar que nunca hace esperar demasiado al jugador.

- Script de medición: [`src/engine/ai/rendimiento.test.js`](../src/engine/ai/rendimiento.test.js)
- Función medida: `findBestMove` de [`src/engine/ai/minimax.js`](../src/engine/ai/minimax.js)
- Profundidades: `DEPTH` de [`src/engine/ai/config.js`](../src/engine/ai/config.js)

## Cómo se ha medido

- Se mide **solo `findBestMove`** con `performance.now()` justo antes y justo después de llamarla. No se incluye el tiempo de crear el Web Worker ni de pintar la pantalla.
- **10 jugadas de la IA** por cada combinación de dificultad y nivel (3 dificultades × 2 niveles = 6 combinaciones, 60 jugadas en total).
- Entre jugada y jugada de la IA, el jugador (blancas) hace una jugada legal al azar con una semilla fija, así las partidas son siempre las mismas y los resultados se pueden repetir.
- Se usa siempre minimax: en fácil no se aplica el 30 % de jugadas al azar, porque una jugada al azar no tarda casi nada y lo que interesa es el peor caso.
- Niveles:
  - **easy-1**: el nivel de `levels.json` (rey blanco contra una torre negra). Pocas piezas.
  - **prueba-cargado**: nivel de prueba con 16 piezas (7 blancas y 9 negras, entre ellas una dama), definido dentro del script. Representa el peor caso, porque con más piezas la IA tiene muchas más jugadas que probar. Se sustituirá por un nivel real cuando se diseñen todos los niveles (3.C1).
- Los obstáculos no se incluyen todavía (su generación es la 3.B1).

Para repetir la medición, desde la carpeta del proyecto:

```bash
# PowerShell (Windows)
$env:MEDIR_IA=1; npx vitest run rendimiento --silent=false

# Git Bash / Mac / Linux
MEDIR_IA=1 npx vitest run rendimiento --silent=false
```

Sin la variable `MEDIR_IA` el script se salta, así no ralentiza `npm test` ni la CI.

## Resultados

Medido el 05/12/2026 (Node 22). Los tiempos cambian según el ordenador; lo importante es el orden de magnitud.

| Dificultad | Nivel | Profundidad | Tiempo medio (ms) | Tiempo máximo (ms) | ¿Supera 3 s? |
|---|---|---|---|---|---|
| easy | easy-1 | 1 | 1.85 | 6.60 | No |
| easy | prueba-cargado | 1 | 5.67 | 13.02 | No |
| medium | easy-1 | 3 | 7.88 | 23.97 | No |
| medium | prueba-cargado | 3 | 49.72 | 110.72 | No |
| hard | easy-1 | 4 | 8.80 | 26.80 | No |
| hard | prueba-cargado | 4 | 484.44 | 859.68 | No |

Prueba 2: Ordenador MJ

| Dificultad | Nivel | Profundidad | Tiempo medio (ms) | Tiempo máximo (ms) | ¿Supera 3 s? |
|---|---|---|---|---|---|
| easy | easy-1 | 1 | 0.83 | 3.14 | No |
| easy | prueba-cargado | 1 | 2.01 | 3.85 | No |
| medium | easy-1 | 3 | 6.21 | 14.43 | No |
| medium | prueba-cargado | 3 | 49.89 | 98.27 | No |
| hard | easy-1 | 4 | 7.30 | 20.36 | No |
| hard | prueba-cargado | 4 | 523.00 | 749.13 | No |

## Conclusión

- **Ninguna jugada supera los 3 segundos**, así que no hace falta avisar a Adri ni optimizar nada por ahora.
- El tiempo crece mucho con la profundidad y con el número de piezas: en el nivel cargado, pasar de medio (3) a difícil (4) multiplica el tiempo casi por 10. Es normal en minimax, porque cada jugada más de profundidad multiplica los caminos que hay que probar.
- El caso más lento (difícil + nivel cargado, menos de 1 s) es el que hay que vigilar. Si en la Fase 3 se diseñan niveles más grandes o con más piezas, conviene repetir esta medición.


## Optimización: ordenación de movimientos (tarea 4.A1)

### Qué se ha cambiado

En `minimax` (archivo [`src/engine/ai/minimax.js`](../src/engine/ai/minimax.js)), antes del bucle que prueba las jugadas, ahora se ordenan con `orderMoves`:

1. **Primero las capturas**, después el resto.
2. Entre las capturas, primero **la pieza más valiosa capturada con la pieza menos valiosa** (en inglés se llama *MVV-LVA*). Nota de cada jugada: `valor capturado × 10 − valor de la pieza que captura`. Ejemplo: peón come torre (5000 − 100 = 4900) va antes que dama come torre (5000 − 900 = 4100).

¿Por qué va más rápido? La poda alfa-beta deja de mirar una rama en cuanto sabe que el rival nunca la permitiría. Si las jugadas buenas (normalmente capturas) se miran primero, ese «ya sé que es peor» llega antes y se podan muchas más ramas.

La ordenación solo se aplica dentro de `minimax`, no en `findBestMove`. Así, cuando dos jugadas empatan, la IA sigue eligiendo la misma que antes: **juega exactamente igual, solo más rápido**.

### Resultados

Medido el 08/12/2026 (Node 22), con el mismo script y el mismo ordenador antes y después del cambio.

| Dificultad | Nivel | Profundidad | Media antes (ms) | Media después (ms) | Máximo antes (ms) | Máximo después (ms) | Mejora (media) |
|---|---|---|---|---|---|---|---|
| medium | easy-1 | 3 | 5.60 | 5.09 | 13.82 | 16.67 | ≈ igual |
| medium | prueba-cargado | 3 | 50.64 | 33.11 | 122.58 | 53.41 | 1,5 veces más rápida |
| hard | easy-1 | 4 | 12.14 | 8.58 | 40.86 | 28.05 | 1,4 veces más rápida |
| hard | prueba-cargado | 4 | 627.15 | 279.30 | 869.10 | 394.09 | **2,2 veces más rápida** |

### Conclusión

- En el caso más lento (difícil + nivel cargado), la IA tarda **menos de la mitad**: de unos 630 ms de media a unos 280 ms.
- En easy-1 apenas cambia porque solo hay una torre negra: casi nunca hay capturas que ordenar.
- Comprobado que **elige las mismas jugadas**: se compararon 106 jugadas de la IA (todos los niveles de `levels.json`, profundidades 3 y 4) antes y después del cambio y coinciden todas.
- Todos los tests siguen en verde, incluido el que compara minimax con poda y sin poda. Se han añadido tests de `orderMoves` en `minimax.test.js`.
