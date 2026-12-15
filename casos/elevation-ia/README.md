# Elevation IA: la web de nuestro estudio de IA

> **En una frase:** Un dueño de negocio no sabe qué puede automatizar. Esta web se lo muestra funcionando, según su tipo de negocio, antes de la primera reunión.

*Hecha en conjunto con mi socio (Quinterosystem). "Elevation IA" es un nombre provisional.*

## El problema
Cuando un dueño escucha "IA para tu negocio", no se imagina nada concreto. Le cuesta saber qué le quitaría tiempo y desconfía de las promesas. Necesitaba ver algo funcionando con un negocio como el suyo.

## Lo que construimos
- **Portada con el "Cerebro":** los agentes de IA de un negocio, uno por área. Tocas uno y ves qué hace.
- **"Elige tu negocio y míralo funcionando":** escoges tu negocio (construcción, limpieza, jardinería, restaurante, barbería, taller, car detailing, academia u otro) y ves de 18 a 20 cosas que se pueden automatizar. Cada una dice si usa IA o no y qué se necesita.
  - Diseño "órbita" (diciembre 2026): un iPhone hecho con CSS muestra la automatización corriendo; alrededor gira un anillo 3D con las automatizaciones del negocio elegido. Paso 1 y Paso 2 van en tarjetas flotantes, y la tarjeta "Lo que hizo, sin ti" palomea cada paso. Las pantallas de computadora se ven en un iPad.
- **Explorador de procesos:** el paso repetitivo de cada negocio y qué haríamos con él.
- **Formulario para pedir una reunión:** el objetivo es elegir un solo proceso para empezar, no venderlo todo.

## Resultado

| Antes | Después |
|---|---|
| Explicar con palabras qué es "automatizar con IA" | El dueño lo ve funcionando con un negocio como el suyo |

*Todavía no hay resultados medidos: es una versión de prueba. No publicamos clientes ni números que no tengamos.*

## Cómo se ve
![Portada de la web](assets/web-inicio.png)

![Demo "Elige tu negocio"](assets/elige-tu-negocio.png)

**[Probar la demo "Elige tu negocio"](demo/index.html)**: datos ficticios, sin IA conectada. Las respuestas están escritas de antemano.

## Detalles técnicos
- Páginas HTML, CSS y JavaScript, sin servidor. La portada usa three.js para las animaciones 3D.
- El formulario se envía con Netlify Forms (sin backend ni llaves).
- La demo "Elige tu negocio" está en un solo archivo y sin librerías: el iPhone, el iPad y el anillo 3D están hechos solo con CSS (`perspective` y `preserve-3d`). En celular se ve en una columna, y con movimiento reducido no se anima nada.
- La demo "Elige tu negocio" es código propio. Las plantillas de mi socio se enlazan a su web; no están copiadas aquí.

---
*Datos de las demos inventados. Ninguna cifra es un resultado real ni una promesa.*
