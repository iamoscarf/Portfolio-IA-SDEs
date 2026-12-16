# Avisos de terceros

La página de inicio (`index.html`) incluye adaptaciones de dos componentes publicados en 21st.dev por **Kedhareswer Naidu**, bajo licencia MIT:

- **Helix Ribbon Hero**: https://21st.dev/@kedhareswer/components/helix-ribbon-hero (la hélice de la portada)
- **Halo Arch Hero**: https://21st.dev/@kedhareswer/components/halo-arch-hero (el arco de "¿Dónde se va el tiempo?")

Se adaptó la técnica de animación; no se usaron imágenes ni textos del autor.

Otras librerías:
- **three.js 0.160.0** (MIT), alojada en este repo (`vendor/three/`, licencia en `vendor/three/LICENSE`): https://github.com/mrdoob/three.js
- **cobe 0.6.3** y su dependencia **phenomenon 1.6.0** (MIT), en la demo del Centro de Operaciones, alojadas en este repo (`vendor/cobe/`, licencias en esa carpeta): https://github.com/shuding/cobe

Los archivos de `vendor/three/` y `vendor/cobe/` son copias exactas de los paquetes publicados en npm (integridad sha512 verificada contra el registro). En `cobe.esm.js` solo se cambió la ruta del import de `phenomenon` para que apunte al archivo local.
- **SheetJS Community Edition** (Apache 2.0), en la demo del Centro de Ventas: ver `casos/centro-ventas/demo/vendor/LICENSE-SheetJS.txt`

---

MIT License

Copyright (c) Kedhareswer Naidu

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
