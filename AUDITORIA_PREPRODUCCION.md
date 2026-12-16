# Auditoría pre-producción — Elevation IA

**Fecha:** 16 de diciembre de 2026
**Alcance:** repositorio `Portfolio-IA-SDEs` (portada ES/EN, privacidad, 5 demos) y su publicación en Netlify.
**Origen:** revisión preliminar de Codex verificada de forma independiente por Claude Code, a pedido de Oscar Fernandez.
**Sitio publicado:** https://elevation-ia.netlify.app (link recomendado para compartir: https://elevation-ia.netlify.app/en.html)

> Esto no es una certificación de seguridad. Es una revisión defensiva con evidencia funcional.

---

## 1. Resumen ejecutivo

El sitio no exponía secretos ni datos reales, pero **no podía recibir clientes**: el formulario era la única vía de contacto y en GitHub Pages fallaba el 100 % de los envíos. Se publicó en Netlify, donde el formulario sí funciona y avisa por correo. También se agregó contacto directo por WhatsApp y teléfono, se reforzó la validación, se eliminaron las dependencias de CDN para el código, se añadieron cabeceras de seguridad y la vista previa para redes, y se actualizó la privacidad en los dos idiomas. No hubo cambios de diseño ni se quitaron funciones.

**Veredicto: ⚠️ LISTO CON OBSERVACIONES** (ver §8).

---

## 2. Hallazgos confirmados y corregidos

| ID | Nivel | Archivo / componente | Problema | Impacto | Corrección |
|---|---|---|---|---|---|
| C1 | 🔴 Crítico | `index.html` y `en.html`, formulario (`fetch('/')` con Netlify Forms) | En GitHub Pages (alojamiento estático) el envío falla siempre; en la prueba local respondió 501. Era la única vía de contacto. | Se perdían todas las solicitudes de reunión. | Publicado en Netlify (formulario `reunion` registrado) + aviso por correo en cada envío + línea fija de WhatsApp y teléfono + contacto directo en el mensaje de error. |
| A1 | 🟠 Alto | `privacidad.html` | Decía que el formulario lo recibe Netlify cuando la página estaba en GitHub Pages; no había versión en inglés. | La política no coincidía con la realidad. | Ahora es cierta. Se agregaron Google Fonts, el uso de `localStorage` (solo para el idioma), el canal WhatsApp/teléfono y cómo pedir el borrado. Nueva `privacy.html` en inglés, enlazada desde `en.html`. |
| M1 | 🟡 Medio | `index.html:1202` (three.js desde jsDelivr) y la demo del Centro de Operaciones (cobe desde jsDelivr) | Con el CDN caído, la sección del arco quedaba como un bloque oscuro de unos 700 px con el título ilegible. Los módulos se cargaban sin verificación de integridad. | Mala impresión si falla el CDN; riesgo de cadena de suministro. | three.js 0.160.0, cobe 0.6.3 y phenomenon 1.6.0 ahora viven en `vendor/` (integridad sha512 verificada contra npm; sin CRLF gracias a `.gitattributes`). Respaldo `.hah-off`: si el 3D no arranca, la sección queda como texto legible de unos 290 px. |
| M2 | 🟡 Medio | Formulario | Aceptaba cualquier texto como contacto y los campos no tenían límite de longitud. | Solicitudes sin forma de contestar; texto abusivo. | Valida correo o teléfono de EE. UU. (10 dígitos, u 11 si empieza con 1). Límites: negocio 80, tarea 1000, herramientas 200, contacto 120. Guarda contra doble envío. Mensajes en ES y EN. Netlify añade su propio filtro de spam y el campo trampa. |
| M3 | 🟡 Medio | `<head>` de las páginas | Sin Open Graph ni favicon. | Tarjeta vacía al compartir en LinkedIn. | `og:*`, `twitter:card`, imagen de 1200×630 (`assets/og-cover.jpg`) y `assets/favicon.svg`. |
| M4 | 🟡 Medio | Script de idioma (`index.html:10`) | El idioma dependía del navegador. | Experiencia inconsistente. | Por decisión de Oscar: **abre siempre en inglés**; el switch ES \| EN guarda la elección del visitante. |
| B1 | 🔵 Bajo | Galería de trabajos | Un borrador interno de un posible cliente y comentarios internos quedaban visibles en el código fuente público. | Información interna expuesta. | Eliminados. |
| B2 | 🔵 Bajo | three.js | Se servía la versión sin minificar. | Unos 65 KB extra. | Se usa `three.module.min.js`. |
| — | Hosting | `netlify.toml` | Sin cabeceras de seguridad. | Defensa en profundidad. | CSP, `X-Content-Type-Options`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`; `X-Robots-Tag: noindex` se mantiene. |
| — | Hosting | Netlify | El sitio tenía activada la protección "solo miembros del equipo" (respondía 401 a todos). | Nadie podía verlo. | Desactivada solo para este sitio, a pedido de Oscar. |

## 3. Hallazgos descartados o matizados

- **"Se muestran confirmaciones de éxito cuando el envío no se completó"** (Codex): **descartado.** El código ya comprobaba `r.ok` y mostraba un error. El problema real era más grave: no había otra forma de contacto (C1).
- **Las demos envían datos o llaman a IA:** **descartado.** No hacen llamadas de red; lo que se escribe o se carga (Excel) se queda en el navegador. Los teléfonos de ejemplo son 555-01xx (reservados para ficción).
- **XSS en las demos:** no encontrado. El texto del usuario se escapa antes de insertarse.
- **Secretos o datos personales:** gitleaks no encontró nada (incluido el historial); `git grep` no encontró correos, teléfonos ni PINs reales. `CLAUDE.md` (notas internas y precios) no está en el repo ni en Netlify (responde 404).

## 4. Correcciones realizadas (commit local `8440758` + este informe)

`index.html`, `en.html`, `privacidad.html`, `privacy.html` (nueva), `netlify.toml`, `THIRD_PARTY_NOTICES.md`, `casos/centro-operaciones/demo/index.html`, `vendor/three/*`, `vendor/cobe/*`, `assets/favicon.svg`, `assets/og-cover.jpg`, `.gitattributes`.

La publicación se hizo desde `git archive HEAD` (copia limpia del repo) para no subir archivos ignorados como `CLAUDE.md`.

## 5. Pruebas ejecutadas

**Locales** (Chromium headless con Playwright, servidor estático en 127.0.0.1 y la CSP de `netlify.toml` inyectada):

| Prueba | Resultado |
|---|---|
| 10 páginas y demos con la CSP | 0 errores, 0 violaciones de CSP |
| Centro de Ventas: cargar Excel de ejemplo | KPIs calculados (31/40 · $101,200 · $10,120) |
| Globo del Cerebro con cobe local | Se carga |
| Validación del contacto | Rechaza `no-es-un-correo`, `12345`, `ana@`; acepta `ana@taller.com`, `(214) 555-0147`, `+1 214 555 0147` |
| Envío con error 501 | Sin falso éxito; mensaje con enlaces a WhatsApp y teléfono |
| Envío con 200 | Pantalla de éxito; un solo POST aunque se haga doble clic |
| Idioma | Sin elección abre `en.html`; el switch cambia y recuerda ES/EN |
| three.js bloqueado | Respaldo `.hah-off` activo, 0 errores de página |
| Celular (iPhone 13) | Sin scroll horizontal (portada, privacidad, demos) |
| Reducir movimiento | Sin errores |
| Conexión lenta (50 KB/s, 400 ms) | Carga completa en unos 11 s, sin errores (medido antes de las correcciones) |
| Revisión visual | Capturas del formulario, del contacto en escritorio y en celular, y del respaldo del 3D: sin regresiones de diseño |

**En producción** (solo lectura, **sin enviar el formulario**):

| Prueba | Resultado |
|---|---|
| Páginas, vendor e imagen OG | 200; `/CLAUDE.md` responde 404 |
| Cabeceras de seguridad | Presentes (CSP, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, HSTS) |
| Navegador en vivo (escritorio y celular) | 0 errores de consola; arco 3D activo; globo de cobe activo; `/index.html` redirige a `/en.html` |
| Formulario `reunion` en Netlify | Registrado con sus 7 campos; aviso por correo activo |

## 6. Limitaciones de la revisión

- No se envió el formulario en producción (para no generar solicitudes falsas); queda una prueba real pendiente para Oscar.
- No se probaron Safari ni Firefox reales (solo Chromium); tampoco lectores de pantalla.
- No se hizo una auditoría formal de accesibilidad (WCAG) ni pruebas de carga.
- Las demos embebidas de terceros (enlaces a Quinterosystem) no se auditaron.

## 7. Riesgos pendientes

1. **GitHub Pages sigue publicando la versión vieja**, con el formulario roto, porque no se ha hecho push. Si alguien llega por ese link, no puede enviar el formulario.
2. La CSP permite `'unsafe-inline'` (necesario porque todo es HTML autocontenido). El riesgo es bajo porque no hay entrada de usuario que se refleje desde un servidor.
3. Google Fonts es el único recurso externo; si falla, la página usa la fuente del sistema.
4. Netlify Forms gratis permite 100 envíos al mes; sobra para el volumen actual.
5. "Elevation IA" sigue siendo un nombre provisional y la página tiene `noindex`.

## 8. Checklist antes de compartir

- [ ] **Oscar:** enviar una solicitud de prueba desde el celular en https://elevation-ia.netlify.app/en.html y confirmar que llega el correo de Netlify.
- [ ] Revisar en Gmail que los correos de Netlify Forms no caigan en spam.
- [ ] Decidir qué pasa con GitHub Pages: hacer push de estos cambios o redirigir esa URL a Netlify.
- [ ] Compartir en LinkedIn el link `/en.html` (vista previa en inglés) y comprobar la tarjeta con el LinkedIn Post Inspector.
- [ ] Cuando el nombre sea definitivo: quitar `noindex` y actualizar las URLs de `og:` si cambia el dominio.

## 9. Recomendaciones de mantenimiento

- Publicar siempre desde una copia limpia: `git archive HEAD` → `netlify deploy --prod --dir <copia> --site elevation-ia`.
- Para actualizar `vendor/`, descargar del registro de npm, verificar la integridad sha512 y actualizar `THIRD_PARTY_NOTICES.md`.
- Revisar cada mes las solicitudes en Netlify y responder en minutos (la velocidad de respuesta decide la venta).
- Volver a correr esta batería de pruebas antes de cada cambio grande (CSP + formulario + celular + CDN caído).
