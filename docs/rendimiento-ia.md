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