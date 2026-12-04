# TalentBridge — Plateforme Étudiants, Jeunes Diplômés & Entreprises

**TalentBridge** est une plateforme web professionnelle complète facilitant la transition entre le monde académique (étudiants de 3e, 4e, 5e année, jeunes diplômés, professionnels en évolution) et le monde industriel & technologique.

---

## Architecture & Stack Technique

- **Framework** : Next.js (App Router, `src/`, TypeScript)
- **Design System** : Tailwind CSS + Variables sémantiques Clair/Sombre ([DESIGN.md](./DESIGN.md)) + `next-themes` + `framer-motion` + `lucide-react` + Graphe 3D `three` / `@react-three/fiber`
- **Backend, Authentification, Stockage & Base Relationnelle** : **Supabase Cloud** (`@supabase/supabase-js` & `@supabase/ssr`)
  - Schéma relationnel PostgreSQL complet + Row Level Security (RLS) : [supabase/migrations/001_talentbridge_schema.sql](./supabase/migrations/001_talentbridge_schema.sql)
  - Stockage privé des CV PDF (`talentbridge-files`) + URLs signées temporaires : [supabase/migrations/002_storage_rls.sql](./supabase/migrations/002_storage_rls.sql)
  - Données initiales réalistes (7 domaines, entreprises vérifiées, offres, formations, visites, mini-projets) : [supabase/seed.sql](./supabase/seed.sql)
- **Fil d'actualité personnalisé déterministe (Sans IA)** : Correspondance directe entre les domaines d'intérêt du candidat (`candidate_domains`) et les domaines associés aux publications (`publication_domains`), triée de la plus récente à la plus ancienne.

---

## Lancer le projet en local

```bash
npm install
npm run dev
```

Ouvrez ensuite `http://localhost:3000` dans votre navigateur.

> **Mode Aperçu Interactif Résilient** : Tant que vos clés Supabase ne sont pas renseignées dans `.env.local`, la plateforme fonctionne immédiatement en local avec des données réalistes pré-chargées et la persistance complète de vos actions afin de vous permettre de tester les 3 espaces (**Candidat**, **Entreprise**, **Administrateur**) sans blocage.

---

## Connecter votre projet Supabase Cloud (3 minutes)

1. Créez un projet gratuit sur [https://supabase.com](https://supabase.com).
2. Dans **SQL Editor**, exécutez dans l'ordre :
   - `supabase/migrations/001_talentbridge_schema.sql`
   - `supabase/migrations/002_storage_rls.sql`
   - `supabase/seed.sql` *(optionnel — pré-remplit 6 entreprises et publications)*
3. Allez dans **Project Settings → API**, copiez **Project URL** et **anon public key**, puis collez-les dans `.env.local` :
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
4. Redémarrez `npm run dev` : toute l'authentification, les requêtes relationnelles et le téléversement privé des CV PDF basculent automatiquement sur votre base Supabase PostgreSQL sécurisée par RLS.
