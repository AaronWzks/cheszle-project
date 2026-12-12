# Persistencia del progreso

El servicio [storage.js](../src/services/storage.js) guarda el progreso del jugador en el `localStorage` del navegador. Se utiliza una única entrada para los niveles y los ajustes.

## Clave y formato

La clave es `chess-progress-v1`. El sufijo `v1` identifica la versión del formato; no ejecuta una migración automática.

`localStorage` guarda texto, por lo que el objeto se convierte a JSON antes de almacenarlo. Su estructura inicial es:

```json
{
  "unlocked": ["easy-1"],
  "completed": [],
  "crowns": {},
  "settings": {
    "sound": true,
    "music": true,
    "hints": true,
    "animations": true
  }
}
```

| Campo | Tipo | Significado |
| --- | --- | --- |
| `unlocked` | `string[]` | Identificadores de los niveles desbloqueados. |
| `completed` | `string[]` | Identificadores de los niveles superados. |
| `crowns` | `Record<string, number>` | Mejor puntuación en coronas de cada nivel superado. |
| `settings.sound` | `boolean` | Activa los efectos de movimiento, victoria y derrota. |
| `settings.music` | `boolean` | Activa la música de fondo independientemente de los efectos. |
| `settings.hints` | `boolean` | Muestra los destinos posibles al seleccionar una pieza. |
| `settings.animations` | `boolean` | Activa las animaciones y transiciones. |

Los identificadores corresponden a los niveles del catálogo. Al empezar, únicamente está desbloqueado `easy-1` y los cuatro ajustes están activados.

## Operaciones del servicio

### loadProgress()

Lee la entrada y utiliza `JSON.parse` para convertirla en un objeto.

- Si no hay datos, devuelve el progreso inicial.
- Si falla la lectura o el JSON está corrupto, devuelve el progreso inicial sin propagar el error.
- Completa los campos ausentes con sus valores iniciales, incluidos los ajustes. Conserva los valores guardados como `false`.
- Los arrays guardados sustituyen a los iniciales; no se unen automáticamente.
- Cada carga devuelve datos independientes. Modificar una carga no cambia el progreso inicial de las siguientes.

Los datos deben respetar la estructura descrita: completar campos ausentes no equivale a validar todos sus tipos. Un JSON corrupto no se borra ni se reescribe al cargarlo.

### saveProgress(progress)

Recibe el objeto de progreso, lo convierte mediante `JSON.stringify` y lo guarda con `localStorage.setItem`. Sustituye el valor anterior completo de esa clave.

Si falla la conversión o el almacenamiento, captura el error para permitir que el juego continúe. No devuelve una confirmación de éxito.

### resetProgress()

Elimina únicamente `chess-progress-v1` mediante `localStorage.removeItem`. Si tiene éxito, la siguiente carga obtiene los valores iniciales.

Si el borrado falla, captura el error y los datos anteriores pueden permanecer. No devuelve una confirmación de éxito.

Esta función actúa sobre el almacenamiento. El reinicio de la partida en memoria lo realiza por separado la pantalla [Settings.jsx](../src/pages/Settings.jsx), después de confirmar el borrado.

## Datos guardados y partida en curso

Se conservan los niveles desbloqueados, los completados, las coronas y los ajustes. El tablero, los turnos y el historial pertenecen a `GameState` y se mantienen en memoria.

### Menú de pausa

[HUD](../src/components/HUD.jsx) abre Pausa sobre el tablero. Continuar partida o Escape cierran la pausa. Ayuda y Ajustes reutilizan las ventanas y controles del menú principal. Al cerrarlos se vuelve a Pausa. Chester puede terminar su turno y, si acaba la partida, el resultado sustituye a la ventana abierta.

[Settings](../src/pages/Settings.jsx) guarda cada cambio y actualiza las preferencias compartidas en `GameContext`. El tablero aplica las pistas incluso con una pieza seleccionada. Cambiar Música llama a `syncMusic()` y conserva el valor de Sonido. Borrar progreso solo aparece en los ajustes del menú principal.

Reiniciar partida, Menú principal y la flecha hacia los niveles piden confirmación solo si la partida sigue en curso y ya se ha hecho alguna jugada. Reiniciar crea una nueva partida del mismo nivel. Volver al menú descarta el intento actual y conserva los datos guardados.

El progreso permanece al recargar o cerrar la pestaña. Es local al navegador y al origen de la web: no se sincroniza entre dispositivos y se pierde si se borran esos datos del navegador.

## Pruebas

[storage.test.js](../src/services/storage.test.js) comprueba los tres casos de la tarea 3.A4:

1. Guardar y cargar devuelve el mismo progreso.
2. Sin datos guardados se obtiene el progreso inicial.
3. Un JSON corrupto devuelve el progreso inicial sin lanzar una excepción.

Se limpia `localStorage` antes y después de cada prueba para aislar sus datos.

Para ejecutar solo estas pruebas:

```bash
npm test -- --run src/services/storage.test.js
```

Para comprobar todas las pruebas y el código del proyecto:

```bash
npm test -- --run
npm run lint
```