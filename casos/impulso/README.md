# Impulso: asistente de ventas para el equipo BDC de un dealer

> **En una frase:** Los vendedores perdían clientes por no dar seguimiento a tiempo. Impulso les dice cada día a quién atender primero y por qué, y lleva la cuenta de su down y su bono.

## El problema
Un equipo de ventas de autos recibe leads de anuncios y del lote. Sin un orden claro, algunos clientes se quedan sin seguimiento, otro vendedor los toma y nadie sabe cuánto lleva cobrado en el mes.

## Lo que construí
- **Mi día:** los pendientes de cada cliente ordenados por urgencia, con el motivo de cada uno.
- **Protección de 72 horas:** cada cliente activo tiene un reloj; solo una nota en el CRM lo reinicia.
- **Leads y aplicaciones:** estado del lead, aplicación de crédito, down pedido y si compró, con el close ratio.
- **Reto 100/100 de WhatsApp:** mensajes listos para enviar a clientes y referidos; solo cuenta lo que la persona confirma que envió.
- **Down, bono y pagos:** el bono es el 10% del down cobrado, y el próximo cheque se calcula solo.

## Resultado

| Antes | Después |
|---|---|
| El seguimiento dependía de la memoria de cada vendedor | Cada vendedor ve a quién atender primero y cuánto tiempo le queda |

*Todavía no hay resultados medidos publicados.*

## Cómo se ve
![Interfaz de Impulso con datos inventados](assets/interfaz.png)

**[Ver la interfaz](demo/index.html)**: vista de ejemplo con clientes, teléfonos y montos inventados. La información real es privada del dueño.

## Detalles técnicos
- React + Vite, servidor Express + Prisma, base de datos en Turso. Acceso con PIN por persona.
- Prioridades, plazos, metas y comisiones funcionan con reglas, sin IA.
- El bot de Messenger está en vista previa y no responde a clientes. Los cambios en anuncios solo se aplican con aprobación de una persona.

---
*Datos del demo inventados. Ningún número es un resultado real.*
