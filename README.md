# Lavadero - Sistema de Gestión

Sistema de gestión para lavadero de autos: trabajos, agenda, caja, cuentas corrientes, servicios y empleados.

## Stack
- Next.js 14 + TypeScript
- Tailwind CSS v4 + shadcn/ui
- Supabase (Auth + PostgreSQL)
- Vercel

## Setup local

1. Clonar el repo
2. `npm install`
3. Crear proyecto Supabase y aplicar migraciones (`supabase/migrations/*.sql`) en SQL Editor
4. Crear usuario único en Supabase Auth: email `lavadero@sistema.local` + contraseña a definir
5. Copiar `.env.local.example` a `.env.local` y completar URL y anon key
6. `npm run dev`

## Cambiar contraseña
Supabase dashboard → Authentication → Users → editar `lavadero@sistema.local`.
