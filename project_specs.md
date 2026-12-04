# Project Specifications: TalentBridge
*Plateforme de mise en relation entre les étudiants, les jeunes diplômés et les entreprises*

---

## 1. Project Overview

- **Description**: A full-stack professional web platform that bridges the academic world and the corporate/industrial world. Unlike a traditional job board, TalentBridge accompanies students from their 3rd, 4th, and 5th years of study through graduation and early career growth—enabling companies to share real industrial challenges, skill expectations, job/internship offers, beginner mini-projects, trainings, factory visits, and professional events.
- **Target Audience**:
  1. **Candidats**: Students (3rd, 4th, 5th year & others), recent graduates (*jeunes diplômés*), and professionals upskilling (*en évolution*).
  2. **Entreprises**: Industrial, tech, engineering, energy, construction, and logistics companies presenting their environment, challenges, skill needs, recruitment offers, and student activities.
  3. **Administrateurs**: Platform operators validating enterprise accounts, managing professional domains, moderating publications/reports, and monitoring platform statistics.
- **Core Rule on AI (v1 MVP)**: **Zero Artificial Intelligence** in v1. The personalized news feed operates strictly via deterministic relational database queries matching publication domains against each candidate's selected domains of interest, ordered chronologically (`created_at DESC`). The database schema is structured cleanly so future AI modules (CV parsing, skill-gap analysis, smart matching) can plug in later without schema rewrites.

---

## 2. Tech Stack & Architecture

- **Frontend & Full-Stack Framework**: Next.js 15+ (App Router, `src/` directory, TypeScript, Server Actions & Route Handlers)
- **Styling & Theme**: Tailwind CSS + CSS Custom Properties (`DESIGN.md`) + `next-themes` (Light & Dark Mode)
- **Animations & 3D**: `framer-motion` (staggered reveals, tactile hover/focus states, spring modals) + lazy-loaded interactive 3D/Canvas network visual on the public landing hero (`three` / `@react-three/fiber` / `@react-three/drei`)
- **Icons**: `lucide-react` (strict zero-emoji rule)
- **Relational Database & Storage (Approved — Live Supabase Cloud per Blueprint Volume 3)**:
  - **Supabase PostgreSQL** supporting all 18 normalized relational entities (`supabase/migrations/001_talentbridge_schema.sql` + `supabase/seed.sql`) with strict **Row Level Security (RLS)** policies and `on_auth_user_created` profile trigger.
  - **Supabase Auth** (`@supabase/supabase-js` + `@supabase/ssr`) with Browser Client (`src/lib/supabase/client.ts`), Server Client (`src/lib/supabase/server.ts`), Auth Callback Route (`src/app/auth/callback/route.ts`), and Next.js Middleware (`src/middleware.ts`).
  - **Supabase Private Storage** (`talentbridge-files` bucket, `supabase/migrations/002_storage_rls.sql`) using `{userId}/{featureName}/{itemId}/{fileName}` paths and 1-hour `createSignedUrl(filePath, 3600)` for PDF CVs and attachments.
  - **Resilient Local Preview Guard**: Safe fallback data layer when `.env.local` has not yet been populated with live Supabase keys so `npm run build` and local UI previews never crash before cloud credentials are pasted.
- **Authentication & RBAC**: Secure session-based authentication with strict Role-Based Access Control (`CANDIDATE`, `COMPANY`, `ADMIN`) enforced in Next.js Middleware (`src/middleware.ts`) and server mutations.
- **File Uploads**: Secure PDF CV upload & download + portfolio project attachments and company media.

---

## 3. Professional Domains (Core Discovery Backbone)

Seeded initial categories (dynamically extensible by Admin):
1. **Automobile** (`automobile`)
2. **Électronique et systèmes embarqués** (`electronique-embarque`)
3. **Énergie et production énergétique** (`energie`)
4. **Industrie et production** (`industrie-production`)
5. **Informatique et technologies numériques** (`informatique-numerique`)
6. **Logistique et supply chain** (`logistique-supply-chain`)
7. **Bâtiment et construction** (`batiment-construction`)

*Many-to-Many relationships*: A company can belong to multiple domains; a candidate can select multiple domains of interest; every publication (offer, training, mini-project, visit, event) is tagged with one or more domains.

---

## 4. Pages, Spaces & Routing Structure (`src/app/`)

### A. Public Space (Before Login)
- `/` — **Public Landing Page**:
  - Floating frosted-glass capsule navbar with Dark Mode toggle, Login & Role-based Sign Up CTAs.
  - 60/40 Hero section with lazy-loaded interactive 3D/Canvas academic-to-industry visual & localized ambient glow.
  - Platform concept showcase (Students/Graduates vs. Enterprises value propositions, "More than a job board: prepare before graduation").
  - Interactive preview of the 7+ **Domaines professionnels** cards.
  - Featured verified companies, sample industrial challenges, mini-projects, and upcoming student factory visits/webinars.
- `/login` — **Connexion** (Email/Password + quick-fill demo credentials for testing Candidat, Entreprise, and Admin).
- `/signup` — **Inscription** with role selector:
  - **Candidat Onboarding**: Nom, prénom, e-mail, mot de passe, établissement, diplôme/spécialité, niveau d'études (3e, 4e, 5e année, diplômé, etc.), ville, statut (`Étudiant`, `Jeune diplômé`, `Professionnel en évolution`), **multi-select Domaines d'intérêt**, initial skills/experiences/projects/certifications.
  - **Entreprise Onboarding**: Nom de l'entreprise, e-mail pro, mot de passe, secteur & multi-domaines, localisation, site web, description initiale (creates company account pending/validated by Admin).
- `/domains` — **Explorer les domaines**: Visual sector grid (image/illustration, description, publication & company counts, « Découvrir » CTA). Accessible to all domains regardless of candidate onboarding choices.
- `/domains/[slug]` — **Page dédiée à un domaine**:
  1. Entreprises appartenant au domaine
  2. Offres de stage, PFE et d'emploi
  3. Formations proposées
  4. Compétences recherchées sur le secteur
  5. Défis et mini-projets
  6. Visites d'entreprises et événements professionnels
- `/companies` & `/companies/[slug]` — **Annuaire & Page dédiée Entreprise**:
  - Logo, présentation générale, domaines, localisation, coordonnées, site web, produits & services, activités principales, technologies utilisées, métiers présents, galerie photos/vidéos.
  - **Rubrique dédiée « Nos enjeux et nos problématiques »**: Défis techniques, besoins en innovation, problématiques industrielles, difficultés de recrutement, compétences recherchées.
  - Tabs for active Offres, Mini-projets, and Formations & Activités étudiants + « Suivre l'entreprise » button.
- `/offers` & `/offers/[id]` — **Recherche manuelle d'offres & Fiche détaillée**:
  - Filters: Domaine, Entreprise, Type d'opportunité (`Stage`, `PFE`, `Premier emploi`, `Poste junior`), Niveau d'études, Spécialité, Localisation, Compétences recherchées.
  - Detailed sheet including **3 sub-sections**:
    - **A. Compétences recherchées** categorized into *Obligatoires*, *Souhaitables*, and *Acquises après recrutement*.
    - **B. Mini-projets proposés aux débutants** (titre, description, objectifs, compétences nécessaires, consignes, livrables attendus, date limite).
    - **C. Formations recommandées pour le poste** (internal or partner courses).
  - Direct « Postuler » modal/action (attaches profile + PDF CV + cover note).
- `/activities` & `/activities/[id]` — **Formations, Visites & Événements Étudiants**:
  - Browse & filter *Formations en ligne*, *Formations en présentiel*, *Visites d'entreprises*, *Rencontres professionnelles*, and *Événements & conférences*.
  - Complete 14-field detail view (public ciblé, niveaux, spécialités, date/heure, durée, lieu/lien, places disponibles, conditions, prix éventuel, modalités) + « S'inscrire » request action.

### B. Espace Candidat (`/candidate/*` — Protected: Role `CANDIDATE`)
- `/feed` (Default Home after Candidate Login) — **Fil d'actualité personnalisé (Deterministic, Non-AI)**:
  - Automatically fetches active publications (`Offre`, `Formation`, `Mini-projet`, `Visite`, `Rencontre`, `Événement`) whose domains intersect the candidate's `candidate_domains` (plus followed companies), sorted newest first (`created_at DESC`).
  - Filters: Type de publication, Domaine, Date, Niveau d'études, Spécialité, Localisation.
  - Card actions: View details, Favoris (bookmark), Partager (copy/share link), Postuler / S'inscrire, Suivre l'entreprise, Signalement (report).
- `/candidate/profile` — **Profil professionnel & Portfolio**:
  - Photo, informations personnelles, présentation, formation académique, compétences techniques, compétences transversales, expériences pro, stages réalisés, certifications, **CV PDF upload/download**, **Domaines d'intérêt editor** (instantly updates `/feed`!).
  - **Portfolio interactif**: Projets académiques & personnels (titre, description, technologies utilisées, résultats obtenus, liens).
- `/candidate/applications` — **Suivi des candidatures, inscriptions & favoris**:
  - Tabs: Candidatures envoyées (`En attente`, `En cours d'examen`, `Acceptée`, `Refusée`), Inscriptions aux formations & visites/événements, Soumissions de mini-projets, Publications enregistrées (Favoris), Entreprises suivies.
- `/candidate/notifications` — **Centre de notifications**: Real-time/live status updates when an enterprise updates an application or registration status.

### C. Espace Entreprise (`/company/*` — Protected: Role `COMPANY`)
- `/company/dashboard` — **Tableau de bord Entreprise**:
  - Live database metrics (Offres actives, Candidatures reçues, Inscriptions activités, Abonnés).
  - Publication manager (Active vs. Expired publications, Create / Edit / Delete).
- `/company/profile` — **Éditeur de page Entreprise & « Nos enjeux et nos problématiques »**:
  - Full editor for company identity, multi-domain membership, products/services, tech stack, job families, media gallery, and the 5-part industrial challenges & recruitment needs section.
- `/company/offers/new` & `/company/offers/[id]/edit` — **Création & gestion « Nos offres et nos besoins »**:
  - Full offer builder + 3-tier skill builder (*Obligatoires*, *Souhaitables*, *Post-recrutement*) + attached Beginner Mini-Projects builder + Recommended Trainings linker + multi-domain selector.
- `/company/activities/new` & `/company/activities/[id]/edit` — **Création & gestion « Formations et activités pour les étudiants »**:
  - Standalone builder for Online Trainings, In-Person Workshops, Factory/Lab Visits, Engineer Meetups, and Open Days/Conferences with capacity & eligibility controls.
- `/company/applications` — **Gestion des candidatures & participants**:
  - Inspect candidate full profiles, portfolios, and downloadable PDF CVs; update application status (`En cours`, `Acceptée`, `Refusée`) and approve/manage activity participants (automatically dispatches notifications to candidates).

### D. Espace Administrateur (`/admin/*` — Protected: Role `ADMIN`)
- `/admin/dashboard` — **Supervision & Statistiques générales**:
  - Live platform KPIs (Candidats par statut/niveau, Entreprises vérifiées vs. en attente, Publications par domaine et par type, Candidatures & Inscriptions totales).
- `/admin/companies` — **Validation des comptes Entreprises**:
  - Verify, approve, reject, or suspend company accounts with trust badge assignment.
- `/admin/users` — **Gestion des comptes Candidats & Utilisateurs**:
  - Inspect registered users, filter by role/status, suspend or reactivate non-compliant accounts.
- `/admin/domains` — **Gestion des Domaines professionnels**:
  - Add new domains/categories, edit descriptions/icons/slugs, or archive/delete categories.
- `/admin/moderation` — **Modération des publications & Signalements**:
  - Review flagged publications/reports (`signalements`), unpublish/remove non-compliant posts, resolve reports.

---

## 5. Relational Database Entities (18 Normalized Tables)

1. `users` — Auth credentials, email, password hash, role (`CANDIDATE` | `COMPANY` | `ADMIN`), status (`ACTIVE` | `SUSPENDED`), timestamps.
2. `candidate_profiles` — `user_id`, first/last name, avatar, bio, institution (`établissement`), degree/specialty (`diplôme/spécialité`), study level (`3e année`, `4e année`, `5e année`, `Jeune diplômé`, etc.), city, candidate status, CV PDF path/URL, soft skills.
3. `candidate_experiences` — Work experiences & internships (`stages`).
4. `candidate_projects` — Academic & personal **Portfolio** projects (description, technologies, results, links).
5. `candidate_certifications` — Certifications & credentials.
6. `companies` — `user_id`, name, slug, logo, general description, city/address, contact info, website, products/services, core activities, technologies, careers/roles (`métiers`), media URLs, verification status (`PENDING` | `VERIFIED` | `REJECTED`), plus structured **Enjeux & Problématiques** (`technical_challenges`, `innovation_needs`, `industrial_problems`, `recruitment_difficulties`, `sought_market_skills`).
7. `domains` — `id`, `name`, `slug`, `description`, `icon_name`, `image_url`, `color_accent`, `sort_order`.
8. `candidate_domains` — Many-to-many join (`candidate_id`, `domain_id`) powering the personalized feed.
9. `company_domains` — Many-to-many join (`company_id`, `domain_id`).
10. `skills` & `candidate_skills` — Normalized technical & transversal skill dictionary + candidate proficiency.
11. `publications` — Central feed index (`id`, `company_id`, `type` [`OFFER`, `TRAINING`, `MINI_PROJECT`, `VISIT`, `MEETUP`, `EVENT`], `title`, `summary`, `location`, `study_levels`, `specialties`, `status` [`PUBLISHED`, `DRAFT`, `EXPIRED`, `MOD_HIDDEN`], `created_at`) + `publication_domains` (`publication_id`, `domain_id`).
12. `job_offers` — 1-to-1/linked detail record for `OFFER` publications (missions, opportunity type [`STAGE`, `PFE`, `PREMIER_EMPLOI`, `JUNIOR`], experience required, software/tech, deadline).
13. `offer_skills` — Join (`offer_id`, `skill_id`, `requirement_tier` [`MANDATORY`, `DESIRABLE`, `ACQUIRED_AFTER_HIRE`]).
14. `mini_projects` — Beginner practical challenges (standalone or linked to an offer: objectives, required skills, instructions, expected deliverables, deadline).
15. `activities` — Trainings (online/in-person), factory visits, professional meetups, conferences (all 14 fields including date/time, duration, venue/link, seats capacity, conditions, price, registration instructions) + `offer_recommended_activities` join for recommended job trainings.
16. `applications` — Candidate job applications & mini-project submissions (`candidate_id`, `offer_id` / `mini_project_id`, cover message, CV snapshot, `status` [`PENDING`, `IN_REVIEW`, `ACCEPTED`, `REJECTED`]).
17. `activity_registrations` — Student registrations for trainings, visits & events (`candidate_id`, `activity_id`, motivation, `status` [`REGISTERED`, `APPROVED`, `WAITLISTED`, `DECLINED`]).
18. `favorites`, `company_follows`, `notifications`, `reports` — Bookmarks, enterprise subscriptions, status-change alerts, and admin moderation reports.

---

## 6. Deterministic Personalized Feed Query Logic (Section 6)

```sql
SELECT DISTINCT p.*
FROM publications p
JOIN publication_domains pd ON pd.publication_id = p.id
JOIN companies c ON c.id = p.company_id
WHERE p.status = 'PUBLISHED'
  AND c.verification_status = 'VERIFIED'
  AND pd.domain_id IN (
    SELECT cd.domain_id FROM candidate_domains cd WHERE cd.candidate_id = :currentCandidateId
  )
  -- Optional user-selected UI filters:
  -- AND p.type = :typeFilter
  -- AND p.location ILIKE :cityFilter
ORDER BY p.created_at DESC;
```
No opaque ranking or AI: 100% transparent, instant, and predictable.

---

## 7. Definition of "Done" & Performance Acceptance Criteria

- [ ] Real relational database connected and seeded with realistic French academic/industrial data across all 7 domains.
- [ ] End-to-end working flows for **Candidat**, **Entreprise**, and **Administrateur** (every action—registering, editing domains, publishing an offer/training, seeing it appear automatically in matching candidates' feeds, uploading a PDF CV, applying, accepting/rejecting, receiving notifications, and validating companies in Admin—persists in the database).
- [ ] Strictly matches `DESIGN.md` (Light & Dark Mode, Floating Capsule Public Nav, `lucide-react` icons only, zero CLS, lazy-loaded 3D hero visual, responsive across mobile/tablet/desktop).
- [ ] Passes `npx tsc --noEmit`, `npm run build`, and live verification on `http://localhost:3000`.
