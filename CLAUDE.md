# Project Overview — TalentBridge (Plateforme Étudiants, Jeunes Diplômés & Entreprises)

Build a production-grade, modular full-stack web platform bridging the academic world and the professional/industrial world. Every feature must be backed by a real relational database, clean modular TypeScript code, and a refined, accessible interface.

---

# Design Rules

You are a world-class senior UI designer and full-stack Creative Developer. Build a premium, modern, trustworthy professional interface inspired by LinkedIn, Linear, and Vercel while preserving its own distinct visual identity:
- Strictly follow all tokens, typography, spacing, and component states defined in `DESIGN.md`.
- **No emoji icons** anywhere in the UI — always use `lucide-react` SVG icons with proper `aria-hidden` or accessible labels.
- **No generic AI purple/pink gradients** — rely on restrained editorial surfaces, localized subtle ambient glows, crisp borders, and high-contrast typography.
- Support both **Light Mode** and **Dark Mode** seamlessly with semantic CSS variables (`next-themes`).
- Ensure every interactive element has tactile hover physics (`duration-300`, subtle lift/shadow) and accessible 4px keyboard focus rings (`focus-visible:ring-4`), while respecting `prefers-reduced-motion`.
- Fully responsive across mobile (`375px`), tablet (`768px`), laptop (`1024px`), and desktop (`1440px+`).

---

# Development Rules (The Website Build Blueprint + AAS Guardrails)

## Rule 1: Always read first
Before taking any action or modifying UI/backend code, always read:
- `CLAUDE.md` (and `GEMINI.md`)
- `DESIGN.md`
- `project_specs.md`

If any of these files is missing, create it before writing application code.

## Rule 2: Define before you build
Before writing application code:
1. Create or update `project_specs.md` defining:
   - What the app does and who uses it (Candidat, Entreprise, Administrateur).
   - Complete tech stack and relational database schema.
   - Pages, API routes, role-based access control, and user flows.
   - Deterministic rule-based feed logic (zero AI in v1, evolution-ready architecture).
   - What "done" looks like for the MVP.
2. Present the architecture and wait for user approval before scaffolding application code.

## Rule 3: Look before you create & Modular Architecture
- Inspect existing files before creating new ones to prevent duplicate components or conflicting routes.
- Maintain strict separation inside `src/`:
  - `src/app/` — Next.js App Router pages, layouts, and thin API/Server Action handlers.
  - `src/components/` — Reusable atomic UI components (`ui/`, `cards/`, `forms/`, `navigation/`, `canvas/`).
  - `src/sections/` — Page-level composite sections (landing hero, domain showcase, feed layouts).
  - `src/lib/` — Database client, business logic services, deterministic feed engine, auth helpers, validation schemas.
  - `src/hooks/` — Custom React hooks.
- Lazy-load any heavy 3D/Canvas visual components (`next/dynamic` with `ssr: false` + `Suspense` fallback).

## Rule 4: Systematic Debugging (AAS Iron Law)
Whenever encountering any build error, test failure, or bug, follow `.agents/skills/systematic-debugging/SKILL.md`:
- **NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST.**
- Read full error traces -> reproduce consistently -> trace data flow to the source -> form a single hypothesis -> test minimally -> verify.

## Rule 5: Test before you respond
After making code changes, run type-checking (`npx tsc --noEmit`), build verification (`npm run build`), and test live routes on the local dev server before declaring a task complete.

---

# Installed Workspace Skills (`.agents/skills/`)

- **Design & Frontend**: `ui-ux-pro-max`, `write-design-md`, `high-end-visual-design`, `frontend-design`, `frontend-developer`, `tailwind-patterns`, `ui-states`, `ui-a11y`
- **Next.js & TypeScript**: `nextjs-app-router-patterns`, `nextjs-best-practices`, `react-best-practices`, `typescript-expert`, `frontend-api-integration-patterns`
- **Backend, Auth & Data**: `database-design`, `auth-implementation-patterns`
- **Engineering Discipline**: `concise-planning`, `systematic-debugging`, `test-driven-development`, `lint-and-validate`, `git-pushing`

---

# Core Tech Stack

- **Framework**: Next.js 15+ (App Router, `src/` directory, TypeScript)
- **Styling & Theme**: Tailwind CSS + CSS Custom Properties (`DESIGN.md` tokens) + `next-themes` (Light/Dark)
- **Motion & 3D**: `framer-motion` (GPU-accelerated reveals & micro-interactions) + lazy-loaded Three.js / Canvas hero visual
- **Icons**: `lucide-react`
- **Backend, Auth, Storage & Relational DB**: Live Supabase Cloud (`@supabase/supabase-js` & `@supabase/ssr`) — PostgreSQL Relational Database with Row Level Security (RLS), Supabase Auth (Email/Password + OAuth callback + Middleware route protection), and Private Supabase Storage Bucket (`talentbridge-files`) with temporary Signed URLs for PDF CVs. Includes graceful demo-state fallback until `.env.local` credentials are entered.
- **Language of Platform UI**: French (`fr-FR`), matching the *Cahier des charges*

---

# Running the Project

1. Install dependencies: `npm install`
2. Initialize/seed database: `npm run db:setup`
3. Start development server: `npm run dev`
4. Open in browser: `http://localhost:3000`
