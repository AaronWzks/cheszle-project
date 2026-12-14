<!--
  README.md · Tarea 4.C4
  Este archivo es la "portada" del repositorio: GitHub lo muestra debajo de la lista de archivos.
  Está escrito en Markdown: # es un título, ** ** pone en negrita, | | crea tablas
  y los bloques entre ``` muestran comandos.
  Los comentarios como este (entre <!- - y - ->) NO se ven en GitHub: solo sirven para quien edita el archivo.
-->

# ♞ Cheszle

**Juego de ajedrez por niveles contra una IA, hecho como aplicación web.**
Proyecto final del ciclo DAM · Grupo 6.

En cada nivel tienes un **objetivo** distinto (llevar el rey a una casilla marcada o dar jaque mate) con un **número limitado de movimientos**, en un tablero con **obstáculos** (muros) que se colocan al azar. Enfrente juega **Chester**, la IA del juego, con tres dificultades: fácil, media y difícil. El progreso (niveles desbloqueados y completados) se guarda en el navegador.


🎮 **Jugar ahora:** https://cheszle-project.vercel.app

![Menú principal de Cheszle](docs/img/menu.png)

![Partida en el nivel «Primer paso»](docs/img/partida.png)

## Características

- **9 niveles** en tres grupos (Fácil, Medio y Difícil) que se desbloquean al superar el anterior.
- **Dos tipos de objetivo:** llegar a una casilla con el rey o dar jaque mate.
- **Obstáculos aleatorios** que cambian en cada partida, comprobando siempre que el nivel se pueda resolver.
- **IA «Chester»** con el algoritmo Minimax y poda alfa-beta. Piensa en segundo plano (Web Worker) para que la pantalla no se congele.
- **Ajustes** de sonido, música, mostrar movimientos posibles y animaciones, guardados con `localStorage`.
- **Diseño responsive** (ordenador y móvil) y accesible con teclado.

## Tecnologías

| Herramienta | Para qué se usa |
|---|---|
| React 19 + JavaScript | Interfaz construida con componentes |
| Vite | Arrancar el proyecto en local y generar la versión final |
| React Router | Navegación entre pantallas |
| CSS Modules | Estilos separados por componente |
| Web Worker | La IA piensa en otro hilo |
| localStorage | Guardar el progreso y los ajustes |
| Vitest + Testing Library | Tests automáticos |
| GitHub Actions | Ejecutar lint y tests en cada Pull Request (CI) |
| Vercel | Publicar la web |

## Cómo ejecutarlo en tu ordenador

### 1. Requisitos

<!-- Vitest 5 necesita Node 22.12 o superior: con Node 20 "npm test" no funciona. La CI también usa Node 22. -->
- **Node.js 22** (versión 22.12 o superior). Descárgalo de [nodejs.org](https://nodejs.org) (versión LTS).
  Para comprobar la versión instalada, escribe en una terminal: `node -v`
- **Git**, para descargar el repositorio.

### 2. Descargar el proyecto

```bash
git clone https://github.com/AaronWzks/cheszle-project.git
cd cheszle-project
```

### 3. Instalar las dependencias

```bash
npm install
```

Descarga las librerías que usa el proyecto en la carpeta `node_modules/`. Solo hace falta la primera vez (o cuando cambie `package.json`).

### 4. Arrancar el juego

```bash
npm run dev
```

Abre en el navegador la dirección que aparece en la terminal (normalmente http://localhost:5173). Para pararlo, pulsa `Ctrl + C` en la terminal.

### 5. Ejecutar los tests

```bash
npm test
```

Ejecuta todos los tests y se queda vigilando los cambios. Pulsa `q` para salir.

### Otros comandos

| Comando | Qué hace |
|---|---|
| `npm run build` | Genera la versión final de la web en la carpeta `dist/` |
| `npm run preview` | Sirve en local la versión de `dist/` para probarla |
| `npm run lint` | Revisa el código con ESLint |
| `npm run format` | Ordena el formato del código con Prettier |

## Estructura de carpetas

<!-- Resumen: solo las carpetas importantes. La regla del proyecto es que engine/ no usa nada de React. -->
```
cheszle-project/
├── docs/                 Documentación del proyecto
├── public/               Archivos que se sirven tal cual (favicon, iconos)
├── src/
│   ├── engine/           MODELO: lógica del juego en JavaScript puro (sin React)
│   │   ├── pieces/       Movimientos de cada pieza
│   │   ├── ai/           IA Chester: evaluación, minimax y Web Worker
│   │   └── levels.json   Definición de los 9 niveles
│   ├── state/            CONTROLADOR: GameContext y gameReducer (estado de la partida)
│   ├── pages/            VISTA: pantallas (Menú, Niveles, Partida, Ajustes)
│   ├── components/       VISTA: piezas reutilizables (Tablero, Casilla, HUD, Modal…)
│   ├── services/         Guardado (storage.js), sonido y música
│   ├── styles/           Estilos comunes (colores, botones, tipografía)
│   └── assets/           Logo, iconos SVG de las piezas y del obstáculo
├── .github/workflows/    Integración continua (CI)
├── package.json          Dependencias y comandos npm
└── vercel.json           Configuración del despliegue en Vercel
```

📚 Toda la documentación está en la carpeta [`docs/`](docs/): reglas, piezas, niveles, objetivos, obstáculos, IA, persistencia, informe de pruebas, análisis de Nielsen y memoria técnica.

## Equipo

| Integrante | Qué hizo |
|---|---|
| **Aaron Sánchez** | Repositorio, proyecto con Vite e integración continua · Lógica y componentes del tablero · Objetivos, HUD y ventanas de victoria/derrota · Guardado, desbloqueo de niveles y pantalla de ajustes · Optimización de la IA, corrección de bugs del motor y memoria técnica|
| **Adrián Castan** | Contrato del motor, estado de la partida y GameContext · Movimientos de las piezas y reglas (jaque y jaque mate) · IA: función de evaluación, minimax con poda alfa-beta y sus tests · Obstáculos aleatorios y niveles resolubles · Experiencia de usuario, accesibilidad y análisis de Nielsen |
| **María José Rubio** | Mockups web, sistema de diseño y navegación (React Router) · Diseño de las piezas y animación del movimiento · Integración de la IA (Web Worker, dificultades, indicador «IA pensando…») y pantalla de selección de nivel · Diseño de los niveles, menú principal y diseño responsive · Pruebas manuales, informe de pruebas, despliegue en Vercel y README |

Metodología Scrum con sprints de una semana, ramas `feature/...` y Pull Requests revisadas por otra persona del equipo antes de fusionarlas en `develop`.