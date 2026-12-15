# Rediseño "Elige tu negocio": estilo órbita

Especificación para rehacer la demo `casos/elevation-ia/demo/index.html` con el estilo aprobado
(diciembre 2026). La referencia visual es `referencia-hero-orbita.dc.html` (prototipo del canvas de
diseño: su sintaxis `{{ }}`, `<sc-for>` y `<sc-if>` es del prototipo, **no** se copia tal cual).

## Qué se mantiene

- **Todo el contenido y la lógica actual:** `BIZ`, `EXTRA`, `ORDER`, `GROUPS`, `ITEMS`, `TOOLS`, `SCR`,
  `HEAD` y las pantallas que ya existen (chat, panel del día, recibo, ruta, etc.). Este rediseño es de
  presentación, no de datos.
- Modo `?embed=1` (se usa dentro de un iframe en `index.html`) y el `postMessage` `asistentes-scroll`.
- `prefers-reduced-motion`, el comportamiento en celular (`NARROW`, max-width 859px) y la accesibilidad.
- Sin servidor y sin librerías nuevas: HTML, CSS y JavaScript en el mismo archivo, como hoy.
- Datos ficticios y el aviso de "datos de ejemplo".

## Qué cambia: la composición

Un escenario de 1280 × 1000 px (se escala al ancho, ver "Responsive"):

| Zona | Qué es | Dato que usa |
|---|---|---|
| Arriba, centrado | Pastilla "Demo en vivo · datos de ejemplo", título serif en 2 líneas (la 2.ª en itálica), subtítulo gris y 2 botones píldora | Texto fijo |
| Centro | **iPhone en 3D hecho con CSS** (marco de titanio, Dynamic Island, botones laterales, reflejo). Dentro va la pantalla actual de la automatización elegida | `SCR[item]` |
| Alrededor del teléfono | **Anillo 3D de paneles de vidrio** que gira despacio, pasa por delante y por detrás del teléfono | 6 automatizaciones del negocio elegido + paneles vacíos |
| Tarjeta izquierda (rotada −5°, flota) | **Paso 1: ¿Qué negocio tienes?** chips de los 9 negocios | `ORDER`, `BIZ[id].label` |
| Tarjeta derecha (rotada 5°, flota) | **Paso 2: ¿Qué te quita más tiempo?** los grupos y, al elegir uno, sus automatizaciones | `GROUPS`, `itemsFor(bizId)` |
| Tarjeta abajo a la derecha (rotada −3°) | **"Lo que hizo, sin ti":** los pasos de la automatización se palomean mientras corre la pantalla | pasos `log` del guion |
| Líneas | Curvas finas de las tarjetas al teléfono con un pulso que viaja | Decorativo |
| Arriba a la derecha | Sello circular girando: "AUTOMATIZA • ORDENA • CRECE —" con estrella | Decorativo |
| Abajo a la izquierda | Raya corta + "Menos caos. / Más control." | Texto fijo |

Al cargar, la demo arranca sola con un negocio y una automatización ya elegidos (por ejemplo
car detailing + responder mensajes) para que nunca se vea vacía.

## Estilo

- Fondo `#FBFAF7`, tinta `#151515`, gris de texto `#8B8A87` / `#6E6D69`, chips `#F1EFEA`.
- Tipografías: **Newsreader** (títulos: 500 normal y 400 itálica, `letter-spacing: -0.045em`) e **Inter** (resto).
  Cargarlas como hoy carga la página sus fuentes, o autoalojadas.
- Tarjetas: `#FDFDFC`, radio 22–24 px, sombra `0 22px 40px -22px rgba(40,35,25,.28)` + borde `0 0 0 1px rgba(0,0,0,.035)`.
- Íconos de panel: degradados pastel (lima, lila, durazno, azul, rosa, menta) como en la referencia.
- Seleccionado = fondo `#151515`, texto blanco. Sin emojis en la interfaz nueva (los íconos de `GROUPS` se pueden cambiar por SVG o quitar).
- **Pendiente de decidir:** la web principal usa azul marino `#12263a` y amarillo `#f5d547`. Opción A: la demo usa
  el negro/crema de la referencia. Opción B: el negro se cambia por `--ink` y un acento amarillo en lo
  seleccionado. Preguntar antes de elegir.

## Animación

- Anillo: contenedor con `perspective: 1800px`; dentro, `transform-style: preserve-3d`,
  `rotateX(14deg) rotateZ(-3deg)` y un hijo que gira con `@keyframes { to { transform: rotateY(360deg) } }` en 46 s.
  Cada panel: `rotateY(φ) translateZ(300px)`, cara frontal con `backface-visibility: hidden` y una cara trasera gris `#EBEBE9`.
  El teléfono va en el mismo contexto 3D (`translateZ(0)`) para que tape los paneles de atrás. **Todo con CSS, nada de JS por cuadro.**
- Tarjetas: flotan con `translate` (6–7 s, ±8 px). Mensajes y palomitas aparecen con un "pop" corto.
- Sello: rota en 22 s. Líneas: `stroke-dasharray` con pulso cada ~5 s.
- Con `prefers-reduced-motion: reduce`: nada se mueve, el anillo queda quieto y la pantalla muestra el resultado final.

## Responsive

- ≥1280 px: escenario a tamaño real.
- 900–1279 px: escalar el escenario con `transform: scale()` según el ancho (como hace la referencia
  con `ResizeObserver`) y ajustar la altura del contenedor.
- <900 px (y el `NARROW` actual): sin anillo, sin líneas, sin sello. Columna: título → Paso 1 → Paso 2 →
  teléfono → "Lo que hizo". Tarjetas sin rotación.
- Dentro del iframe de `index.html` revisar que la altura no deje huecos (hoy el iframe tiene clase `sim-frame`).

## Accesibilidad

- Chips y opciones son `<button>` reales con estado `aria-pressed`. Todo lo decorativo con `aria-hidden="true"`.
- El teléfono tiene un `aria-live="polite"` para los mensajes nuevos.
- Contraste mínimo 4.5:1 en textos (el gris `#8B8A87` solo para textos de 16 px o más; para menores, `#6E6D69`).
- Áreas táctiles de 44 px o más en celular.

## Criterios para darlo por terminado

1. Elegir negocio y automatización cambia el teléfono, el anillo y "Lo que hizo" sin recargar.
2. Funciona igual en `demo/index.html` suelta y dentro del iframe de `index.html` (`?embed=1`).
3. En celular (390 px) se ve en columna, sin cortes ni scroll horizontal.
4. Con movimiento reducido no hay animaciones.
5. Ningún dato real: nombres, montos y números siguen siendo ficticios.
6. Captura nueva en `casos/elevation-ia/assets/` y README del caso actualizado.
