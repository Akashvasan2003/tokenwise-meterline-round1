# TokenWise

TokenWise is a foundation for an LLM cost-visibility and optimization SaaS for developers and engineering teams. Part 1 includes the responsive marketing site, workload dashboard shell, and Supabase utilities. Cost analysis and provider integrations are intentionally not implemented yet.

## Requirements
- Node.js 20.9 or newer
- npm
- Supabase project for database-backed features (optional to view the current UI)

## Run locally (PowerShell)
```powershell
cd D:\Meterline-Project
Copy-Item .env.example .env.local
npm run dev
```
Open http://localhost:3000. The landing page works without Supabase credentials. Set real values in `.env.local` before using Supabase helpers.

For this machine, keep npm cache and temporary paths on D:
```powershell
$env:npm_config_cache='D:\npm-cache'
$env:TEMP='D:\Temp'
$env:TMP='D:\Temp'
npm install
npm run dev
```

## Scripts
- `npm run dev` - development server
- `npm run build` - production build
- `npm run start` - production server
- `npm run lint` - ESLint
- `npm test` - Vitest

## Structure
- `src/app` - App Router, landing page, dashboard shell, styles
- `src/components/ui` - shared UI primitives (shadcn/ui conventions)
- `src/lib` - environment validation and Supabase clients
- `src/services` - integrations and business operations
- `src/types` - shared/database types
- `src/tests`, `tests` - Vitest tests and test documentation

## Environment and deployment
See `.env.example`. The Supabase URL and anon key are public client configuration. `SUPABASE_SERVICE_ROLE_KEY` is server-only and guarded by `server-only`; never expose it in a client bundle or commit `.env.local`. Deploy via Vercel and set environment values in project settings. Add database migrations and generated types as the schema is introduced.
