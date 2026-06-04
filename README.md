# Control Pro

Sistema SaaS para pequenos negocios: ventas, inventario, gastos, clientes, cartera y reportes claros desde celular o computador.

## Objetivo

Crear una herramienta simple y vendible para negocios que hoy trabajan con cuaderno, Excel o WhatsApp. El MVP debe ayudar al dueno a responder tres preguntas:

- Cuanto vendi hoy?
- Que productos se estan acabando?
- Cuanto estoy ganando realmente?

## MVP inicial

- Dashboard con ventas, ganancia estimada, gastos y alertas.
- Modulo de productos e inventario.
- Registro rapido de ventas.
- Registro de gastos.
- Clientes con saldo pendiente.
- Reportes diarios y semanales.

## Stack propuesto

Para empezar rapido:

- Prototipo: HTML, CSS y JavaScript.
- App real: Next.js, TypeScript, PostgreSQL y Prisma.
- Autenticacion: Auth.js o Supabase Auth.
- Pagos: Stripe o Mercado Pago.
- Deploy: Vercel para frontend/API y Supabase/Neon para base de datos.

## Como correr el prototipo

Abre `prototype/index.html` en el navegador.

## Siguiente paso tecnico

Cuando aprobemos el flujo del prototipo, convertimos esto en una app Next.js con:

- Login y roles.
- Base de datos real.
- CRUD de productos, ventas, gastos y clientes.
- Dashboard conectado a datos reales.
