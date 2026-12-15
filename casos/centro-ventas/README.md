# Centro de Ventas: tu Excel de ventas, en una sola vista

> **En una frase:** Un equipo de ventas de autos llevaba sus números en hojas de Excel sueltas. Con este panel ve el mes completo en un vistazo: unidades, down cobrado, comisiones y lo que falta para la meta.

## El problema
Las ventas, el inventario y las comisiones vivían en archivos distintos. Para saber cómo iba el mes había que sumar a mano, y los autos con muchos días en el lote o las ventas con down bajo no se veían a tiempo.

## Lo que construí
- **Importar y exportar Excel:** subes tu archivo y el panel se arma solo.
- **Resumen del mes:** unidades contra la meta, down cobrado, comisión del equipo y down promedio por venta.
- **Operaciones pendientes:** cuánto falta por cerrar y cuánto vale.
- **"Necesita tu atención":** avisa de ventas con down por debajo de lo requerido, autos con más de 60 días en el lote y cuántas ventas faltan para la meta.
- **Reporte para la gerencia** con un clic.

## Resultado

| Antes | Después |
|---|---|
| Sumar a mano varias hojas para saber cómo va el mes | Un solo panel que se arma al subir el Excel |

*Resultado esperado; en la demo todos los datos son de ejemplo.*

## Cómo se ve
![Panel del Centro de Ventas](assets/panel.png)

**[Abrir la demo](demo/index.html)**: datos ficticios. Funciona 100 % en tu navegador; nada sale de tu computadora.

## Detalles técnicos
- HTML y JavaScript, sin servidor.
- Lectura y escritura de Excel con SheetJS (licencia en `demo/vendor/LICENSE-SheetJS.txt`).
- Se adapta a otros negocios: cualquier equipo que lleve ventas, cobros y metas en Excel.

---
*Datos del demo inventados.*
