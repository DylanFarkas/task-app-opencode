# Tareas

Gestor de proyectos, tareas y bugs con tablero Kanban, subtareas y modo claro/oscuro. Interfaz en español, datos en inglés.

## Stack

- **Next.js 16** (App Router, Server Actions, `proxy.ts` para sesión)
- **React 19** + **Tailwind CSS v4**
- **Supabase** (Postgres, Auth con email/contraseña, RLS por propietario)
- **dnd-kit** para arrastrar tarjetas, **motion** para transiciones, **sonner** para avisos

## Puesta en marcha

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Crea `.env.local` con las claves del proyecto de Supabase:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

3. Aplica las migraciones (si el proyecto está vinculado con `supabase link`):

   ```bash
   supabase db push
   ```

4. Arranca el servidor:

   ```bash
   npm run dev
   ```

   Abre [http://localhost:3000](http://localhost:3000).

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Sirve el build |
| `npm run lint` | ESLint |

## Modelo de datos

`profiles`, `projects`, `tasks` y `subtasks` con RLS de propietario: cada persona solo ve y modifica sus proyectos. Una tarea pertenece a un proyecto, tiene tipo (`task`/`bug`), estado (`todo`/`in_progress`/`done`), prioridad y posición fraccional para el orden del tablero. Las subtareas tienen un único nivel de profundidad.

Las migraciones están en `supabase/migrations/`; los triggers mantienen `updated_at`, `completed_at` y el perfil al registrarse.

## Autenticación

Registro con email y contraseña **sin confirmación por email** (`enable_confirmations = false` en `supabase/config.toml`). La contraseña mínima es de 8 caracteres. Las rutas de la app redirigen a `/login` y, tras iniciar sesión, se respeta el destino original (`?next=`).
