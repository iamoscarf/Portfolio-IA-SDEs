# Hoja de Puja: cuánto pujar en una subasta de autos

> **En una frase:** Comprar en subasta sin calcular todos los gastos se come la ganancia. Hoja de Puja dice la puja máxima que todavía deja la ganancia mínima.

## El problema
En una subasta de Copart el precio que ves no es lo que pagas: hay tarifa de comprador, puja virtual, broker, transporte, impuesto, título y reparación. Calcularlo a mano, lote por lote y contra el reloj, deja espacio para errores caros.

## Lo que construí
- **Evaluar carro:** con comparables de venta y los costos, calcula la oferta máxima, la ganancia y un semáforo con los motivos.
- **Subastas:** sube el CSV del día, ordena los lotes por oportunidad y en cada ficha calcula la puja máxima según el broker, la condición y el riesgo.
- **Fotos:** la IA mira las fotos del lote y da una orientación del daño visible y su costo.
- **Ajustes:** todas las tarifas y reglas son editables.

## Resultado

| Antes | Después |
|---|---|
| Calcular la puja a mano con varias tablas de tarifas | La puja máxima sale en segundos, con el desglose de cada gasto |

*Tarifas verificadas contra la calculadora del broker; sin ganancias medidas publicadas.*

## Cómo se ve
![Interfaz de Hoja de Puja con datos inventados](assets/interfaz.png)

**[Ver la interfaz](demo/index.html)**: vista de ejemplo con carros, lotes y montos inventados. La información real es privada del dueño.

## Detalles técnicos
- Next.js + base de datos libSQL. Los cálculos de dinero son código con pruebas automáticas.
- La IA solo se usa para orientar sobre el daño visible en fotos; no sustituye una inspección mecánica.
- La demo usa las mismas fórmulas y tablas de tarifas que la app.

---
*Datos del demo inventados. Ningún número es un resultado real.*
