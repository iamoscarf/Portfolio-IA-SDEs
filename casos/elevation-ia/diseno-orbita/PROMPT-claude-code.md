# Prompt para Claude Code

Copia y pega esto en Claude Code desde la raíz del repo:

---

Lee `casos/elevation-ia/diseno-orbita/SPEC.md` y mira la referencia visual
`casos/elevation-ia/diseno-orbita/referencia-hero-orbita.dc.html` (es un prototipo: su sintaxis de
plantillas no se copia, solo el diseño).

Vamos a rediseñar `casos/elevation-ia/demo/index.html` con ese estilo órbita, **sin cambiar sus datos ni
su lógica** (BIZ, ITEMS, GROUPS, SCR, modo embed, reduced motion, celular).

Antes de escribir código:
1. Explícame en una lista corta qué partes del archivo actual vas a reemplazar y cuáles se quedan.
2. Pregúntame la decisión pendiente de colores (opción A o B de la especificación).

Después trabaja por partes, con un commit por cada una:
1. Estilos y estructura del escenario (título, tarjetas, sello, textos de esquina).
2. El iPhone en CSS con las pantallas actuales adentro.
3. El anillo 3D de paneles con las automatizaciones del negocio elegido.
4. Responsive y movimiento reducido.
5. Revisión dentro del iframe de `index.html` y captura nueva para el README del caso.

Datos siempre ficticios. No agregues librerías.
