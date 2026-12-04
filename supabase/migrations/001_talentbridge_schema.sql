-- ============================================================================
-- TalentBridge — Complete PostgreSQL Schema, Triggers & Row Level Security (RLS)
-- Plateforme de mise en relation Étudiants, Jeunes Diplômés & Entreprises
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (1-to-1 with Supabase auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default '',
  role text not null default 'candidate' check (role in ('candidate', 'company', 'admin')),
  account_status text not null default 'active' check (account_status in ('active', 'suspended')),
  avatar_url text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- Helper function for RLS role checks
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and account_status = 'active'
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. PROFESSIONAL DOMAINS (Backbone of Platform Discovery & Personalized Feed)
-- ----------------------------------------------------------------------------
create table if not exists public.domains (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null,
  icon_name text not null default 'Layers',
  color_accent text not null default '#0284C7',
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- ----------------------------------------------------------------------------
-- 3. CANDIDATE PROFILES, DOMAINS OF INTEREST & PORTFOLIO
-- ----------------------------------------------------------------------------
create table if not exists public.candidate_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  headline text default '',
  bio text default '',
  institution text default '',
  degree_specialty text default '',
  study_level text default '5e année' check (
    study_level in ('1re année', '2e année', '3e année', '4e année', '5e année', 'Master / Ingénieur', 'Jeune diplômé', 'Professionnel')
  ),
  city text default '',
  candidate_status text not null default 'student' check (
    candidate_status in ('student', 'graduate', 'professional')
  ),
  technical_skills text[] not null default '{}',
  soft_skills text[] not null default '{}',
  cv_storage_path text,
  cv_file_name text,
  linkedin_url text,
  github_url text,
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.candidate_domains (
  candidate_id uuid not null references public.candidate_profiles(id) on delete cascade,
  domain_id uuid not null references public.domains(id) on delete cascade,
  created_at timestamptz not null default timezone('utc'::text, now()),
  primary key (candidate_id, domain_id)
);

create table if not exists public.candidate_experiences (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidate_profiles(id) on delete cascade,
  kind text not null default 'internship' check (kind in ('internship', 'experience')),
  role_title text not null,
  company_name text not null,
  location text,
  start_date text not null,
  end_date text,
  is_current boolean not null default false,
  description text,
  technologies text[] not null default '{}',
  created_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.candidate_projects (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidate_profiles(id) on delete cascade,
  project_type text not null default 'academic' check (project_type in ('academic', 'personal')),
  title text not null,
  description text not null,
  technologies text[] not null default '{}',
  outcomes_results text,
  project_url text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.candidate_certifications (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.candidate_profiles(id) on delete cascade,
  name text not null,
  issuer text not null,
  issue_date text,
  credential_url text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- ----------------------------------------------------------------------------
-- 4. COMPANIES & « NOS ENJEUX ET NOS PROBLÉMATIQUES »
-- ----------------------------------------------------------------------------
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid unique references public.profiles(id) on delete cascade,
  name text not null,
  slug text not null unique,
  logo_url text,
  cover_url text,
  tagline text,
  description text not null default '',
  sector text,
  city text not null default '',
  address text,
  contact_email text,
  contact_phone text,
  website_url text,
  products_services text[] not null default '{}',
  core_activities text[] not null default '{}',
  technologies_used text[] not null default '{}',
  job_roles_present text[] not null default '{}',
  media_gallery jsonb not null default '[]'::jsonb,
  -- Dedicated section: « Nos enjeux et nos problématiques »
  technical_challenges text default '',
  innovation_needs text default '',
  industrial_problems text default '',
  recruitment_difficulties text default '',
  sought_market_skills text[] not null default '{}',
  -- Trust & Admin Verification
  verification_status text not null default 'pending' check (
    verification_status in ('pending', 'verified', 'rejected')
  ),
  verified_at timestamptz,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.company_domains (
  company_id uuid not null references public.companies(id) on delete cascade,
  domain_id uuid not null references public.domains(id) on delete cascade,
  primary key (company_id, domain_id)
);

create table if not exists public.company_follows (
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  created_at timestamptz not null default timezone('utc'::text, now()),
  primary key (candidate_id, company_id)
);

-- ----------------------------------------------------------------------------
-- 5. PUBLICATIONS (Unified Deterministic Feed Index — Zero AI)
-- ----------------------------------------------------------------------------
create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  publication_type text not null check (
    publication_type in (
      'offer',
      'online_training',
      'in_person_training',
      'mini_project',
      'company_visit',
      'meetup',
      'event'
    )
  ),
  title text not null,
  short_description text not null,
  full_description text not null default '',
  location text not null default '',
  target_study_levels text[] not null default '{}',
  target_specialties text[] not null default '{}',
  status text not null default 'published' check (
    status in ('draft', 'published', 'expired', 'suspended')
  ),
  deadline_date timestamptz,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.publication_domains (
  publication_id uuid not null references public.publications(id) on delete cascade,
  domain_id uuid not null references public.domains(id) on delete cascade,
  primary key (publication_id, domain_id)
);

create index if not exists idx_publications_created_at on public.publications(created_at desc);
create index if not exists idx_publications_type_status on public.publications(publication_type, status);
create index if not exists idx_publication_domains_lookup on public.publication_domains(domain_id, publication_id);
create index if not exists idx_candidate_domains_lookup on public.candidate_domains(candidate_id, domain_id);

-- ----------------------------------------------------------------------------
-- 6. JOB OFFERS, MINI-PROJECTS & STUDENT ACTIVITIES
-- ----------------------------------------------------------------------------
create table if not exists public.job_offers (
  publication_id uuid primary key references public.publications(id) on delete cascade,
  opportunity_type text not null check (
    opportunity_type in ('stage', 'pfe', 'premier_emploi', 'poste_junior', 'alternance')
  ),
  missions text[] not null default '{}',
  experience_required text default 'Débutant accepté',
  software_and_tools text[] not null default '{}',
  behavioral_skills text[] not null default '{}',
  -- Sub-section A: 3-tier skills
  mandatory_skills text[] not null default '{}',
  desirable_skills text[] not null default '{}',
  post_hire_skills text[] not null default '{}',
  -- Sub-section C: Recommended trainings
  recommended_trainings jsonb not null default '[]'::jsonb
);

create table if not exists public.mini_projects (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid unique references public.publications(id) on delete cascade,
  linked_offer_id uuid references public.publications(id) on delete set null,
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null,
  description text not null,
  objectives text[] not null default '{}',
  required_skills text[] not null default '{}',
  instructions text not null default '',
  expected_deliverables text[] not null default '{}',
  deadline timestamptz,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.student_activities (
  publication_id uuid primary key references public.publications(id) on delete cascade,
  activity_category text not null check (
    activity_category in (
      'online_training',
      'in_person_training',
      'company_visit',
      'meetup',
      'event'
    )
  ),
  sub_type text not null default '',
  target_audience text not null default 'Étudiants 3e, 4e, 5e année & Jeunes diplômés',
  event_date timestamptz,
  duration text not null default '2 heures',
  venue_or_online_link text not null default '',
  is_online boolean not null default false,
  seats_total integer not null default 30,
  seats_remaining integer not null default 30,
  participation_conditions text default 'Inscription préalable requise',
  price_info text not null default 'Gratuit',
  registration_modalities text default 'Inscription directe sur TalentBridge'
);

-- ----------------------------------------------------------------------------
-- 7. APPLICATIONS, REGISTRATIONS, FAVORITES, NOTIFICATIONS & REPORTS
-- ----------------------------------------------------------------------------
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid not null references public.publications(id) on delete cascade,
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  cover_message text default '',
  cv_storage_path text,
  deliverable_url text,
  status text not null default 'pending' check (
    status in ('pending', 'in_review', 'accepted', 'rejected')
  ),
  company_feedback text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  unique (publication_id, candidate_id)
);

create table if not exists public.activity_registrations (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid not null references public.publications(id) on delete cascade,
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  motivation_note text default '',
  status text not null default 'pending' check (
    status in ('pending', 'approved', 'waitlisted', 'declined')
  ),
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  unique (publication_id, candidate_id)
);

create table if not exists public.favorites (
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  publication_id uuid not null references public.publications(id) on delete cascade,
  created_at timestamptz not null default timezone('utc'::text, now()),
  primary key (candidate_id, publication_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  link_url text default '/candidate/applications',
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  publication_id uuid references public.publications(id) on delete cascade,
  reason text not null,
  details text default '',
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- ----------------------------------------------------------------------------
-- 8. AUTH SIGNUP & STATUS NOTIFICATION TRIGGERS
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text := coalesce(new.raw_user_meta_data->>'role', 'candidate');
  v_full_name text := coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', '');
  v_first_name text := coalesce(new.raw_user_meta_data->>'first_name', split_part(v_full_name, ' ', 1));
  v_last_name text := coalesce(new.raw_user_meta_data->>'last_name', '');
  v_company_name text := coalesce(new.raw_user_meta_data->>'company_name', v_full_name, 'Entreprise');
  v_slug text;
begin
  if v_role not in ('candidate', 'company', 'admin') then
    v_role := 'candidate';
  end if;

  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, v_full_name, v_role);

  if v_role = 'candidate' then
    insert into public.candidate_profiles (
      id, first_name, last_name, institution, degree_specialty, study_level, city, candidate_status
    ) values (
      new.id,
      v_first_name,
      v_last_name,
      coalesce(new.raw_user_meta_data->>'institution', ''),
      coalesce(new.raw_user_meta_data->>'degree_specialty', ''),
      coalesce(new.raw_user_meta_data->>'study_level', '5e année'),
      coalesce(new.raw_user_meta_data->>'city', ''),
      coalesce(new.raw_user_meta_data->>'candidate_status', 'student')
    );
  elsif v_role = 'company' then
    v_slug := lower(regexp_replace(v_company_name, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || substr(new.id::text, 1, 6);
    insert into public.companies (
      owner_id, name, slug, city, website_url, description, verification_status
    ) values (
      new.id,
      v_company_name,
      v_slug,
      coalesce(new.raw_user_meta_data->>'city', ''),
      coalesce(new.raw_user_meta_data->>'website_url', ''),
      coalesce(new.raw_user_meta_data->>'description', ''),
      'pending'
    );
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Notify candidate automatically when application status changes
create or replace function public.notify_application_status_change()
returns trigger
language plpgsql
security definer
as $$
declare
  v_pub_title text;
begin
  if old.status is distinct from new.status then
    select title into v_pub_title from public.publications where id = new.publication_id;
    insert into public.notifications (user_id, title, message, link_url)
    values (
      new.candidate_id,
      'Mise à jour de votre candidature',
      'Le statut de votre candidature pour « ' || coalesce(v_pub_title, 'Offre') || ' » est désormais : ' || new.status,
      '/candidate/applications'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_application_status_notify on public.applications;
create trigger trg_application_status_notify
  after update on public.applications
  for each row execute function public.notify_application_status_change();

-- Notify candidate automatically when activity registration status changes
create or replace function public.notify_registration_status_change()
returns trigger
language plpgsql
security definer
as $$
declare
  v_pub_title text;
begin
  if old.status is distinct from new.status then
    select title into v_pub_title from public.publications where id = new.publication_id;
    insert into public.notifications (user_id, title, message, link_url)
    values (
      new.candidate_id,
      'Mise à jour de votre inscription',
      'Votre demande d''inscription pour « ' || coalesce(v_pub_title, 'Activité') || ' » est passée à : ' || new.status,
      '/candidate/applications'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_registration_status_notify on public.activity_registrations;
create trigger trg_registration_status_notify
  after update on public.activity_registrations
  for each row execute function public.notify_registration_status_change();

-- ----------------------------------------------------------------------------
-- 9. ENABLE ROW LEVEL SECURITY (RLS) & POLICIES ON ALL TABLES
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.domains enable row level security;
alter table public.candidate_profiles enable row level security;
alter table public.candidate_domains enable row level security;
alter table public.candidate_experiences enable row level security;
alter table public.candidate_projects enable row level security;
alter table public.candidate_certifications enable row level security;
alter table public.companies enable row level security;
alter table public.company_domains enable row level security;
alter table public.company_follows enable row level security;
alter table public.publications enable row level security;
alter table public.publication_domains enable row level security;
alter table public.job_offers enable row level security;
alter table public.mini_projects enable row level security;
alter table public.student_activities enable row level security;
alter table public.applications enable row level security;
alter table public.activity_registrations enable row level security;
alter table public.favorites enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;

-- Profiles
create policy "Authenticated users can view active profiles"
  on public.profiles for select to authenticated using (true);
create policy "Users can update own profile or admin"
  on public.profiles for update to authenticated using (auth.uid() = id or public.is_admin());

-- Domains (Publicly readable, Admin writable)
create policy "Anyone can view active domains"
  on public.domains for select using (true);
create policy "Admins manage domains"
  on public.domains for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Candidate Profiles & Sub-tables
create policy "Authenticated users can read candidate profiles"
  on public.candidate_profiles for select to authenticated using (true);
create policy "Candidates manage own profile"
  on public.candidate_profiles for all to authenticated
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

create policy "Candidates manage own domains"
  on public.candidate_domains for all to authenticated
  using (auth.uid() = candidate_id or public.is_admin())
  with check (auth.uid() = candidate_id or public.is_admin());

create policy "Authenticated read candidate experiences"
  on public.candidate_experiences for select to authenticated using (true);
create policy "Candidates manage own experiences"
  on public.candidate_experiences for all to authenticated
  using (auth.uid() = candidate_id) with check (auth.uid() = candidate_id);

create policy "Authenticated read candidate projects"
  on public.candidate_projects for select to authenticated using (true);
create policy "Candidates manage own projects"
  on public.candidate_projects for all to authenticated
  using (auth.uid() = candidate_id) with check (auth.uid() = candidate_id);

create policy "Authenticated read candidate certifications"
  on public.candidate_certifications for select to authenticated using (true);
create policy "Candidates manage own certifications"
  on public.candidate_certifications for all to authenticated
  using (auth.uid() = candidate_id) with check (auth.uid() = candidate_id);

-- Companies & Company Domains
create policy "Public can view verified companies and owners/admins view all"
  on public.companies for select
  using (verification_status = 'verified' or owner_id = auth.uid() or public.is_admin());
create policy "Company owners insert own company"
  on public.companies for insert to authenticated
  with check (owner_id = auth.uid() or public.is_admin());
create policy "Company owners or admins update company"
  on public.companies for update to authenticated
  using (owner_id = auth.uid() or public.is_admin());

create policy "Public can view company domains"
  on public.company_domains for select using (true);
create policy "Company owners manage company domains"
  on public.company_domains for all to authenticated
  using (
    exists (select 1 from public.companies c where c.id = company_id and (c.owner_id = auth.uid() or public.is_admin()))
  )
  with check (
    exists (select 1 from public.companies c where c.id = company_id and (c.owner_id = auth.uid() or public.is_admin()))
  );

create policy "Candidates manage company follows"
  on public.company_follows for all to authenticated
  using (auth.uid() = candidate_id) with check (auth.uid() = candidate_id);
create policy "Anyone can count follows"
  on public.company_follows for select using (true);

-- Publications & Extensions
create policy "Public can view published publications"
  on public.publications for select
  using (
    status = 'published'
    or public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  );
create policy "Company owners manage own publications"
  on public.publications for all to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  )
  with check (
    public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  );

create policy "Public read publication domains"
  on public.publication_domains for select using (true);
create policy "Company owners manage publication domains"
  on public.publication_domains for all to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.publications p
      join public.companies c on c.id = p.company_id
      where p.id = publication_id and c.owner_id = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.publications p
      join public.companies c on c.id = p.company_id
      where p.id = publication_id and c.owner_id = auth.uid()
    )
  );

create policy "Public read job offers"
  on public.job_offers for select using (true);
create policy "Company owners manage job offers"
  on public.job_offers for all to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.publications p
      join public.companies c on c.id = p.company_id
      where p.id = publication_id and c.owner_id = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.publications p
      join public.companies c on c.id = p.company_id
      where p.id = publication_id and c.owner_id = auth.uid()
    )
  );

create policy "Public read mini projects"
  on public.mini_projects for select using (true);
create policy "Company owners manage mini projects"
  on public.mini_projects for all to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  )
  with check (
    public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  );

create policy "Public read student activities"
  on public.student_activities for select using (true);
create policy "Company owners manage student activities"
  on public.student_activities for all to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.publications p
      join public.companies c on c.id = p.company_id
      where p.id = publication_id and c.owner_id = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.publications p
      join public.companies c on c.id = p.company_id
      where p.id = publication_id and c.owner_id = auth.uid()
    )
  );

-- Applications & Activity Registrations
create policy "Candidates and target company view applications"
  on public.applications for select to authenticated
  using (
    candidate_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  );
create policy "Candidates create own applications"
  on public.applications for insert to authenticated
  with check (candidate_id = auth.uid());
create policy "Target company or candidate updates application"
  on public.applications for update to authenticated
  using (
    candidate_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  );

create policy "Candidates and target company view registrations"
  on public.activity_registrations for select to authenticated
  using (
    candidate_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  );
create policy "Candidates create own registrations"
  on public.activity_registrations for insert to authenticated
  with check (candidate_id = auth.uid());
create policy "Target company updates registrations"
  on public.activity_registrations for update to authenticated
  using (
    candidate_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  );

-- Favorites, Notifications, Reports
create policy "Candidates manage own favorites"
  on public.favorites for all to authenticated
  using (candidate_id = auth.uid()) with check (candidate_id = auth.uid());

create policy "Users view and mark own notifications"
  on public.notifications for all to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy "Authenticated users create reports"
  on public.reports for insert to authenticated
  with check (reporter_id = auth.uid());
create policy "Admins manage reports"
  on public.reports for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. SEED THE 7 CORE PROFESSIONAL DOMAINS
-- ----------------------------------------------------------------------------
insert into public.domains (name, slug, description, icon_name, color_accent, sort_order)
values
  (
    'Automobile',
    'automobile',
    'Conception véhicule, mobilité électrique, groupes motopropulseurs, industrialisation et essais automobiles.',
    'Car',
    '#E11D48',
    1
  ),
  (
    'Électronique et systèmes embarqués',
    'electronique-embarque',
    'Microcontrôleurs, IoT industriel, cartes électroniques, capteurs intelligents, temps réel et firmware.',
    'Cpu',
    '#0284C7',
    2
  ),
  (
    'Énergie et production énergétique',
    'energie',
    'Énergies renouvelables, réseaux électriques intelligents, hydrogène, efficacité énergétique et centrales.',
    'Zap',
    '#059669',
    3
  ),
  (
    'Industrie et production',
    'industrie-production',
    'Automatisation, robotique industrielle, maintenance 4.0, génie mécanique, méthodes et amélioration continue.',
    'Factory',
    '#D97706',
    4
  ),
  (
    'Informatique et technologies numériques',
    'informatique-numerique',
    'Développement logiciel, cloud, cybersécurité, systèmes distribués, data engineering et plateformes web.',
    'Code2',
    '#4F46E5',
    5
  ),
  (
    'Logistique et supply chain',
    'logistique-supply-chain',
    'Planification des flux, entrepôts automatisés, transport multimodal, achats industriels et traçabilité.',
    'Truck',
    '#0D9488',
    6
  ),
  (
    'Bâtiment et construction',
    'batiment-construction',
    'Génie civil, BIM, ouvrages d''art, éco-construction, études structurelles et conduite de travaux.',
    'HardHat',
    '#EA580C',
    7
  )
on conflict (slug) do nothing;

-- ----------------------------------------------------------------------------
-- 11. TABLE & SCHEMA GRANTS (Required alongside RLS for anon & authenticated)
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on
  public.domains,
  public.companies,
  public.company_domains,
  public.publications,
  public.publication_domains,
  public.job_offers,
  public.mini_projects,
  public.student_activities
to anon;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
