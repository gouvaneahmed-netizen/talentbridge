-- ============================================================================
-- TalentBridge — ONE-CLICK COMBINED SUPABASE SETUP
-- ============================================================================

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
drop policy if exists "Authenticated users can view active profiles" on public.profiles;
create policy "Authenticated users can view active profiles"
  on public.profiles for select to authenticated using (true);
drop policy if exists "Users can update own profile or admin" on public.profiles;
create policy "Users can update own profile or admin"
  on public.profiles for update to authenticated using (auth.uid() = id or public.is_admin());

-- Domains (Publicly readable, Admin writable)
drop policy if exists "Anyone can view active domains" on public.domains;
create policy "Anyone can view active domains"
  on public.domains for select using (true);
drop policy if exists "Admins manage domains" on public.domains;
create policy "Admins manage domains"
  on public.domains for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Candidate Profiles & Sub-tables
drop policy if exists "Authenticated users can read candidate profiles" on public.candidate_profiles;
create policy "Authenticated users can read candidate profiles"
  on public.candidate_profiles for select to authenticated using (true);
drop policy if exists "Candidates manage own profile" on public.candidate_profiles;
create policy "Candidates manage own profile"
  on public.candidate_profiles for all to authenticated
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

drop policy if exists "Candidates manage own domains" on public.candidate_domains;
create policy "Candidates manage own domains"
  on public.candidate_domains for all to authenticated
  using (auth.uid() = candidate_id or public.is_admin())
  with check (auth.uid() = candidate_id or public.is_admin());

drop policy if exists "Authenticated read candidate experiences" on public.candidate_experiences;
create policy "Authenticated read candidate experiences"
  on public.candidate_experiences for select to authenticated using (true);
drop policy if exists "Candidates manage own experiences" on public.candidate_experiences;
create policy "Candidates manage own experiences"
  on public.candidate_experiences for all to authenticated
  using (auth.uid() = candidate_id) with check (auth.uid() = candidate_id);

drop policy if exists "Authenticated read candidate projects" on public.candidate_projects;
create policy "Authenticated read candidate projects"
  on public.candidate_projects for select to authenticated using (true);
drop policy if exists "Candidates manage own projects" on public.candidate_projects;
create policy "Candidates manage own projects"
  on public.candidate_projects for all to authenticated
  using (auth.uid() = candidate_id) with check (auth.uid() = candidate_id);

drop policy if exists "Authenticated read candidate certifications" on public.candidate_certifications;
create policy "Authenticated read candidate certifications"
  on public.candidate_certifications for select to authenticated using (true);
drop policy if exists "Candidates manage own certifications" on public.candidate_certifications;
create policy "Candidates manage own certifications"
  on public.candidate_certifications for all to authenticated
  using (auth.uid() = candidate_id) with check (auth.uid() = candidate_id);

-- Companies & Company Domains
drop policy if exists "Public can view verified companies and owners/admins view all" on public.companies;
create policy "Public can view verified companies and owners/admins view all"
  on public.companies for select
  using (verification_status = 'verified' or owner_id = auth.uid() or public.is_admin());
drop policy if exists "Company owners insert own company" on public.companies;
create policy "Company owners insert own company"
  on public.companies for insert to authenticated
  with check (owner_id = auth.uid() or public.is_admin());
drop policy if exists "Company owners or admins update company" on public.companies;
create policy "Company owners or admins update company"
  on public.companies for update to authenticated
  using (owner_id = auth.uid() or public.is_admin());

drop policy if exists "Public can view company domains" on public.company_domains;
create policy "Public can view company domains"
  on public.company_domains for select using (true);
drop policy if exists "Company owners manage company domains" on public.company_domains;
create policy "Company owners manage company domains"
  on public.company_domains for all to authenticated
  using (
    exists (select 1 from public.companies c where c.id = company_id and (c.owner_id = auth.uid() or public.is_admin()))
  )
  with check (
    exists (select 1 from public.companies c where c.id = company_id and (c.owner_id = auth.uid() or public.is_admin()))
  );

drop policy if exists "Candidates manage company follows" on public.company_follows;
create policy "Candidates manage company follows"
  on public.company_follows for all to authenticated
  using (auth.uid() = candidate_id) with check (auth.uid() = candidate_id);
drop policy if exists "Anyone can count follows" on public.company_follows;
create policy "Anyone can count follows"
  on public.company_follows for select using (true);

-- Publications & Extensions
drop policy if exists "Public can view published publications" on public.publications;
create policy "Public can view published publications"
  on public.publications for select
  using (
    status = 'published'
    or public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  );
drop policy if exists "Company owners manage own publications" on public.publications;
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

drop policy if exists "Public read publication domains" on public.publication_domains;
create policy "Public read publication domains"
  on public.publication_domains for select using (true);
drop policy if exists "Company owners manage publication domains" on public.publication_domains;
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

drop policy if exists "Public read job offers" on public.job_offers;
create policy "Public read job offers"
  on public.job_offers for select using (true);
drop policy if exists "Company owners manage job offers" on public.job_offers;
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

drop policy if exists "Public read mini projects" on public.mini_projects;
create policy "Public read mini projects"
  on public.mini_projects for select using (true);
drop policy if exists "Company owners manage mini projects" on public.mini_projects;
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

drop policy if exists "Public read student activities" on public.student_activities;
create policy "Public read student activities"
  on public.student_activities for select using (true);
drop policy if exists "Company owners manage student activities" on public.student_activities;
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
drop policy if exists "Candidates and target company view applications" on public.applications;
create policy "Candidates and target company view applications"
  on public.applications for select to authenticated
  using (
    candidate_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  );
drop policy if exists "Candidates create own applications" on public.applications;
create policy "Candidates create own applications"
  on public.applications for insert to authenticated
  with check (candidate_id = auth.uid());
drop policy if exists "Target company or candidate updates application" on public.applications;
create policy "Target company or candidate updates application"
  on public.applications for update to authenticated
  using (
    candidate_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  );

drop policy if exists "Candidates and target company view registrations" on public.activity_registrations;
create policy "Candidates and target company view registrations"
  on public.activity_registrations for select to authenticated
  using (
    candidate_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  );
drop policy if exists "Candidates create own registrations" on public.activity_registrations;
create policy "Candidates create own registrations"
  on public.activity_registrations for insert to authenticated
  with check (candidate_id = auth.uid());
drop policy if exists "Target company updates registrations" on public.activity_registrations;
create policy "Target company updates registrations"
  on public.activity_registrations for update to authenticated
  using (
    candidate_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.companies c where c.id = company_id and c.owner_id = auth.uid())
  );

-- Favorites, Notifications, Reports
drop policy if exists "Candidates manage own favorites" on public.favorites;
create policy "Candidates manage own favorites"
  on public.favorites for all to authenticated
  using (candidate_id = auth.uid()) with check (candidate_id = auth.uid());

drop policy if exists "Users view and mark own notifications" on public.notifications;
create policy "Users view and mark own notifications"
  on public.notifications for all to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "Authenticated users create reports" on public.reports;
create policy "Authenticated users create reports"
  on public.reports for insert to authenticated
  with check (reporter_id = auth.uid());
drop policy if exists "Admins manage reports" on public.reports;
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


-- ============================================================================
-- TalentBridge — Private Storage Bucket & RLS Policies (Blueprint Volume 3 Ch.7)
-- Path convention: {userId}/{featureName}/{itemId}/{fileName}
-- Example: 8b12.../cv/profile/cv-ingenieur.pdf
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'talentbridge-files',
  'talentbridge-files',
  false,
  10485760, -- 10 MB limit
  array['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

-- 1. Users can upload files strictly inside their own {userId}/... folder
drop policy if exists "Users can upload to their own folder" on storage.objects;
create policy "Users can upload to their own folder"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'talentbridge-files'
  and (select auth.uid()::text) = (string_to_array(name, '/'))[1]
);

-- 2. Users can view their own files, OR companies/admins reviewing an application can generate signed URLs
drop policy if exists "Owners, reviewing companies, and admins can read files" on storage.objects;
create policy "Owners, reviewing companies, and admins can read files"
on storage.objects for select
to authenticated
using (
  bucket_id = 'talentbridge-files'
  and (
    (select auth.uid()::text) = (string_to_array(name, '/'))[1]
    or public.is_admin()
    or exists (
      select 1 from public.applications a
      join public.companies c on c.id = a.company_id
      where a.candidate_id::text = (string_to_array(name, '/'))[1]
        and c.owner_id = auth.uid()
    )
  )
);

-- 3. Users can update/replace files in their own folder
drop policy if exists "Users can update their own files" on storage.objects;
create policy "Users can update their own files"
on storage.objects for update
to authenticated
using (
  bucket_id = 'talentbridge-files'
  and (select auth.uid()::text) = (string_to_array(name, '/'))[1]
);

-- 4. Users can delete files in their own folder
drop policy if exists "Users can delete their own files" on storage.objects;
create policy "Users can delete their own files"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'talentbridge-files'
  and (select auth.uid()::text) = (string_to_array(name, '/'))[1]
);


-- ============================================================================
-- TalentBridge — Realistic French Industrial & Academic Seed Data (supabase/seed.sql)
-- Run AFTER 001_talentbridge_schema.sql and 002_storage_rls.sql in Supabase SQL Editor
-- ============================================================================

do $$
declare
  d_auto uuid;
  d_elec uuid;
  d_ener uuid;
  d_indu uuid;
  d_info uuid;
  d_logi uuid;
  d_bati uuid;

  c_voltdrive uuid := '11111111-1111-4111-8111-111111111101';
  c_embedsys  uuid := '11111111-1111-4111-8111-111111111102';
  c_heliogrid uuid := '11111111-1111-4111-8111-111111111103';
  c_mecaprod  uuid := '11111111-1111-4111-8111-111111111104';
  c_novacloud uuid := '11111111-1111-4111-8111-111111111105';
  c_batistruc uuid := '11111111-1111-4111-8111-111111111106';

  p_pub1 uuid := '22222222-2222-4222-8222-222222222201';
  p_pub2 uuid := '22222222-2222-4222-8222-222222222202';
  p_pub3 uuid := '22222222-2222-4222-8222-222222222203';
  p_pub4 uuid := '22222222-2222-4222-8222-222222222204';
  p_pub5 uuid := '22222222-2222-4222-8222-222222222205';
  p_pub6 uuid := '22222222-2222-4222-8222-222222222206';
begin
  select id into d_auto from public.domains where slug = 'automobile';
  select id into d_elec from public.domains where slug = 'electronique-embarque';
  select id into d_ener from public.domains where slug = 'energie';
  select id into d_indu from public.domains where slug = 'industrie-production';
  select id into d_info from public.domains where slug = 'informatique-numerique';
  select id into d_logi from public.domains where slug = 'logistique-supply-chain';
  select id into d_bati from public.domains where slug = 'batiment-construction';

  -- Insert Verified Showcase Companies
  insert into public.companies (
    id, name, slug, tagline, description, sector, city, address, contact_email, website_url,
    products_services, core_activities, technologies_used, job_roles_present,
    technical_challenges, innovation_needs, industrial_problems, recruitment_difficulties, sought_market_skills,
    verification_status, verified_at
  ) values
  (
    c_voltdrive,
    'VoltDrive Mobility Systems',
    'voltdrive-mobility',
    'Ingénierie des groupes motopropulseurs électriques et gestion thermique batterie.',
    'VoltDrive conçoit des calculateurs de gestion batterie (BMS) et des onduleurs haute efficacité pour la nouvelle génération de véhicules électriques européens.',
    'Industrie Automobile & Électromobilité',
    'Lyon',
    'Parc Technologique Gerland, 69007 Lyon',
    'campus@voltdrive-mobility.fr',
    'https://voltdrive-mobility.example.com',
    array['Systèmes BMS 800V', 'Onduleurs SiC', 'Bancs d''essais HIL'],
    array['Conception électronique de puissance', 'Validation HIL/SIL', 'Industrialisation série'],
    array['C/C++ Embarqué', 'AUTOSAR', 'MATLAB/Simulink', 'CAN-FD', 'Altium Designer'],
    array['Ingénieur Systèmes Embarqués', 'Ingénieur Essais HIL', 'Architecte Électronique de Puissance', 'Chef de Projet Industrialisation'],
    'Réduction des pertes de commutation sur onduleurs carbure de silicium (SiC) et estimation précise de l''état de santé (SoH) batterie en conditions extrêmes.',
    'Prototypage rapide de jumeaux numériques thermiques temps réel embarquables sur microcontrôleur automobile.',
    'Cadences de test en fin de ligne d''assemblage et traçabilité unitaire des modules cellules.',
    'Pénurie de profils juniors maîtrisant à la fois l''électronique de puissance et le code C embarqué normé ISO 26262.',
    array['C Embarqué', 'MATLAB/Simulink', 'Bus CAN', 'Électronique de puissance', 'ISO 26262'],
    'verified',
    now()
  ),
  (
    c_embedsys,
    'NexaEmbed Technologies',
    'nexaembed-technologies',
    'Cartes électroniques critiques, IoT industriel et capteurs intelligents embarqués.',
    'Partenaire technologique des équipementiers industriels et ferroviaires, NexaEmbed développe des systèmes embarqués basse consommation et temps réel.',
    'Électronique & Systèmes Embarqués',
    'Toulouse',
    '14 Avenue de l''Aéropôle, 31700 Blagnac',
    'talents@nexaembed.fr',
    'https://nexaembed.example.com',
    array['Passerelles IoT LoRaWAN/5G', 'Cartes STM32 & FPGA', 'Capteurs vibratoires'],
    array['Routage PCB multicouches', 'Développement FreeRTOS / Zephyr', 'Qualification CEM'],
    array['STM32', 'Zephyr RTOS', 'VHDL/Verilog', 'KiCad', 'Python TestBench', 'MQTT'],
    array['Concepteur Hardware PCB', 'Développeur Firmware RTOS', 'Ingénieur Test & Qualification CEM'],
    'Conception d''architectures ultra-basse consommation capables de tenir 8 ans sur pile industrielle avec chiffrement matériel.',
    'Mise à jour firmware sécurisée (OTA) résiliente aux coupures réseau en milieu industriel dense.',
    'Gestion de l''obsolescence composants et qualification multi-sources des microcontrôleurs.',
    'Difficulté à recruter des jeunes diplômés à l''aise avec l''instrumentation laboratoire (oscilloscope, analyseur logique) et le débogage bas niveau.',
    array['STM32', 'FreeRTOS', 'I2C/SPI/UART', 'Lecture de schémas PCB', 'C/C++'],
    'verified',
    now()
  ),
  (
    c_heliogrid,
    'HelioGrid Énergie',
    'heliogrid-energie',
    'Micro-réseaux intelligents, stockage stationnaire et centrales photovoltaïques hybrides.',
    'HelioGrid déploie et supervise des infrastructures de production solaire et de stockage d''énergie pour sites industriels électro-intensifs.',
    'Énergie & Smart Grids',
    'Grenoble',
    'Presqu''île Scientifique, 38000 Grenoble',
    'recrutement@heliogrid.fr',
    'https://heliogrid.example.com',
    array['Centrales PV industrielles', 'Conteneurs de stockage BESS', 'EMS de pilotage énergétique'],
    array['Études électrotechniques HTA/BT', 'Supervision SCADA', 'Mise en service sur site'],
    array['SCADA', 'Modbus TCP', 'IEC 61850', 'AutoCAD Electrical', 'Python', 'PVsyst'],
    array['Ingénieur Études Électriques', 'Automaticien Smart Grid', 'Chargé d''Affaires Énergie'],
    'Équilibrage sous la seconde des micro-réseaux industriels lors de l''îlotage et intégration des bornes de recharge poids lourds.',
    'Optimisation déterministe du délestage industriel selon la tarification horosaisonnière.',
    'Raccordement HTA sur sites industriels anciens en maintien d''exploitation continue.',
    'Besoin fort d''étudiants PFE maîtrisant les normes électriques HTA/BT et les protocoles industriels Modbus/IEC 61850.',
    array['Électrotechnique HTA/BT', 'PVsyst', 'Modbus TCP', 'SCADA', 'Schémas électriques'],
    'verified',
    now()
  ),
  (
    c_mecaprod,
    'MécaProd Robotique 4.0',
    'mecaprod-robotique',
    'Cellules robotisées clés en main, vision industrielle et lignes d''assemblage automatisées.',
    'Intégrateur français de référence pour la modernisation d''usines manufacturières, la robotique collaborative et la logistique interne automatisée.',
    'Industrie, Robotique & Supply Chain',
    'Nantes',
    'Pôle Jules Verne, 44300 Nantes',
    'carrieres@mecaprod40.fr',
    'https://mecaprod40.example.com',
    array['Îlots robotisés 6 axes', 'Systèmes de contrôle vision', 'Convoyeurs intelligents AGV'],
    array['Conception mécanique CAO', 'Programmation automates & robots', 'Mise au point atelier'],
    array['Siemens TIA Portal', 'SolidWorks', 'Fanuc / KUKA', 'OPC-UA', 'Lean Six Sigma'],
    array['Ingénieur Automaticien', 'Concepteur Mécanique SolidWorks', 'Ingénieur Méthodes & Lean', 'Chef de Chantier Robotique'],
    'Synchronisation haute cadence entre robots polyarticulés et contrôle qualité optique zéro défaut.',
    'Standardisation modulaire des cellules d''assemblage reconfigurables en moins de 15 minutes (SMED).',
    'Intégration mécanique dans des ateliers contraints sans arrêt prolongé des lignes existantes.',
    'Recherche d''étudiants de 4e et 5e année capables de passer de la CAO SolidWorks à la mise en service automate réelle.',
    array['TIA Portal', 'SolidWorks', 'Grafcet / IEC 61131-3', 'Robotique industrielle', 'Lean Manufacturing'],
    'verified',
    now()
  ),
  (
    c_novacloud,
    'NovaCloud Digital Systems',
    'novacloud-digital',
    'Plateformes logicielles souveraines, cybersécurité industrielle et ingénierie cloud.',
    'NovaCloud accompagne les grands comptes industriels et logistiques dans la conception d''applications critiques, portails métiers et architectures cloud sécurisées.',
    'Informatique & Technologies Numériques',
    'Paris',
    '58 Rue de Châteaudun, 75009 Paris',
    'stages@novacloud.fr',
    'https://novacloud.example.com',
    array['Portails SaaS B2B', 'Plateformes Data & APIs', 'Audit Cybersécurité'],
    array['Ingénierie Full-Stack TypeScript/Python', 'Architecture Cloud & DevSecOps', 'Observabilité'],
    array['Next.js', 'TypeScript', 'PostgreSQL', 'Python', 'Docker', 'Kubernetes', 'OpenTelemetry'],
    array['Ingénieur Full-Stack', 'Ingénieur DevSecOps', 'Architecte Données', 'Product Engineer'],
    'Haute disponibilité multi-régions et isolation stricte des données multi-locataires (RLS) à très faible latence.',
    'Outils de diagnostic temps réel pour flottes d''équipements connectés.',
    'Migration progressive de systèmes ERP historiques sans interruption des opérations logistiques.',
    'Identifier des profils juniors rigoureux sur la modélisation SQL relationnelle, la sécurité applicative et les tests automatisés.',
    array['TypeScript', 'React / Next.js', 'PostgreSQL', 'API REST', 'Docker', 'Git'],
    'verified',
    now()
  ),
  (
    c_batistruc,
    'BâtiStruct Ingénierie & BIM',
    'batistruct-ingenierie',
    'Bureau d''études structures bas-carbone, jumeaux BIM et ouvrages industriels.',
    'BâtiStruct conçoit des bâtiments industriels nouvelle génération, ouvrages de génie civil et réhabilitations énergétiques complexes.',
    'Bâtiment & Génie Civil',
    'Lille',
    'EuraTechnologies, 59000 Lille',
    'rh@batistruct.fr',
    'https://batistruct.example.com',
    array['Études béton/métal/bois', 'Synthèse BIM 3D/4D', 'Maîtrise d''œuvre d''exécution'],
    array['Calcul de structures Eurocodes', 'Modélisation Revit BIM', 'Suivi de chantier'],
    array['Autodesk Revit', 'Robot Structural Analysis', 'AutoCAD', 'IFC / OpenBIM', 'RE2020'],
    array['Ingénieur Structure', 'BIM Modeleur / Coordinateur', 'Conducteur de Travaux'],
    'Optimisation structurelle mixte bois-béton bas-carbone conforme aux seuils RE2020 2028.',
    'Continuité numérique BIM de la phase conception jusqu''à la maintenance d''exploitation.',
    'Coordination multi-lots en milieu urbain dense et maîtrise des délais d''approvisionnement chantier.',
    'Manque de jeunes ingénieurs maîtrisant simultanément les Eurocodes et la coordination BIM sous Revit.',
    array['Revit BIM', 'Eurocodes', 'Robot Structural Analysis', 'AutoCAD', 'Conduite de chantier'],
    'verified',
    now()
  )
  on conflict (id) do nothing;

  -- Link Companies to Domains
  insert into public.company_domains (company_id, domain_id) values
    (c_voltdrive, d_auto), (c_voltdrive, d_elec), (c_voltdrive, d_ener),
    (c_embedsys, d_elec), (c_embedsys, d_indu), (c_embedsys, d_info),
    (c_heliogrid, d_ener), (c_heliogrid, d_elec),
    (c_mecaprod, d_indu), (c_mecaprod, d_auto), (c_mecaprod, d_logi),
    (c_novacloud, d_info), (c_novacloud, d_logi),
    (c_batistruc, d_bati), (c_batistruc, d_ener)
  on conflict do nothing;

  -- Seed Publications across Offers, Trainings, Visits & Mini-Projects
  insert into public.publications (
    id, company_id, publication_type, title, short_description, full_description, location,
    target_study_levels, target_specialties, status, deadline_date
  ) values
  (
    p_pub1, c_voltdrive, 'offer',
    'Stage PFE — Développement Firmware BMS 800V & Validation HIL',
    'Intégrez notre équipe Systèmes Batterie à Lyon pour concevoir et valider des algorithmes d''équilibrage cellule sur cible embarquée.',
    'Au sein du pôle Électromobilité de VoltDrive, vous participerez au développement en C embarqué des modules de diagnostic BMS et à leur validation sur banc Hardware-in-the-Loop.',
    'Lyon (Hybride)',
    array['5e année', 'Master / Ingénieur', 'Jeune diplômé'],
    array['Génie Électrique', 'Systèmes Embarqués', 'Mécatronique'],
    'published',
    now() + interval '45 days'
  ),
  (
    p_pub2, c_voltdrive, 'company_visit',
    'Visite d''usine & Laboratoire d''Essais Batterie Haute Tension',
    'Journée d''immersion dédiée aux étudiants ingénieurs : découverte des bancs climatiques, chambres CEM et ligne pilote onduleurs SiC.',
    'Nos ingénieurs essais et responsables industrialisation vous ouvrent les portes du centre technique de Lyon Gerland pour comprendre concrètement la validation d''un pack batterie série.',
    'Lyon — Centre Technique Gerland',
    array['3e année', '4e année', '5e année'],
    array['Génie Électromécanique', 'Électronique', 'Automobile', 'Énergie'],
    'published',
    now() + interval '20 days'
  ),
  (
    p_pub3, c_embedsys, 'mini_project',
    'Mini-Projet Débutant — Driver Capteur Température I2C & Télémesure UART sur STM32',
    'Relevez ce défi technique concret proposé par nos ingénieurs firmware pour démontrer votre rigueur en C embarqué et enrichir votre portfolio.',
    'Conception modulaire d''un driver I2C non-bloquant avec filtrage glissant et trame de diagnostic CRC8 documentée.',
    'En ligne / À distance',
    array['3e année', '4e année', '5e année', 'Jeune diplômé'],
    array['Électronique', 'Systèmes Embarqués', 'Informatique Industrielle'],
    'published',
    now() + interval '30 days'
  ),
  (
    p_pub4, c_heliogrid, 'online_training',
    'Formation Technique — Architecture d''un Micro-Réseau Solaire + Stockage Industriel',
    'Atelier intensif en ligne animé par le bureau d''études HelioGrid : dimensionnement HTA/BT, couplage BESS et communication Modbus TCP.',
    'Apprenez à lire un schéma unifilaire industriel et à paramétrer une boucle de régulation énergétique réelle à partir d''études de cas terrain.',
    'En ligne (Visioconférence interactive)',
    array['3e année', '4e année', '5e année', 'Jeune diplômé'],
    array['Génie Électrique', 'Énergies Renouvelables', 'Électrotechnique'],
    'published',
    now() + interval '15 days'
  ),
  (
    p_pub5, c_mecaprod, 'offer',
    'Premier Emploi — Ingénieur Automaticien & Cellules Robotisées Junior (H/F)',
    'Participez à la programmation TIA Portal, à l''intégration de robots 6 axes et à la mise en service chez nos clients industriels.',
    'Accompagné par un référent technique senior durant vos 6 premiers mois, vous interviendrez de l''analyse fonctionnelle jusqu''aux essais de réception atelier.',
    'Nantes',
    array['5e année', 'Jeune diplômé'],
    array['Automatisme', 'Robotique', 'Génie Industriel', 'Électromécanique'],
    'published',
    now() + interval '60 days'
  ),
  (
    p_pub6, c_novacloud, 'offer',
    'Stage 4e/5e année — Ingénieur Full-Stack TypeScript & PostgreSQL',
    'Concevez des tableaux de bord temps réel pour la traçabilité logistique et l''observabilité d''équipements industriels.',
    'Vous rejoindrez une squad produit à taille humaine pratiquant la revue de code bienveillante, le design relationnel PostgreSQL strict et les tests E2E.',
    'Paris (Télétravail partiel)',
    array['4e année', '5e année', 'Master / Ingénieur'],
    array['Informatique', 'Génie Logiciel', 'Systèmes d''Information'],
    'published',
    now() + interval '40 days'
  )
  on conflict (id) do nothing;

  insert into public.publication_domains (publication_id, domain_id) values
    (p_pub1, d_auto), (p_pub1, d_elec),
    (p_pub2, d_auto), (p_pub2, d_ener), (p_pub2, d_indu),
    (p_pub3, d_elec), (p_pub3, d_auto),
    (p_pub4, d_ener), (p_pub4, d_elec),
    (p_pub5, d_indu), (p_pub5, d_auto), (p_pub5, d_logi),
    (p_pub6, d_info), (p_pub6, d_logi)
  on conflict do nothing;

  insert into public.job_offers (
    publication_id, opportunity_type, missions, experience_required, software_and_tools, behavioral_skills,
    mandatory_skills, desirable_skills, post_hire_skills, recommended_trainings
  ) values
  (
    p_pub1, 'pfe',
    array[
      'Développer des modules C embarqué pour le suivi tension/température des cellules Li-Ion',
      'Automatiser des scénarios de défauts sur banc HIL',
      'Rédiger les rapports de validation selon les exigences qualité automobile'
    ],
    'Stage de fin d''études (6 mois) — Projets académiques embarqués appréciés',
    array['C Embarqué', 'Git', 'CANalyzer', 'MATLAB/Simulink'],
    array['Rigueur analytique', 'Esprit d''équipe', 'Curiosité technique'],
    array['Langage C', 'Microcontrôleurs 32 bits', 'Bases électronique'],
    array['Protocole CAN / CAN-FD', 'Modélisation Simulink'],
    array['Norme ISO 26262', 'Architecture AUTOSAR', 'Bancs HIL Vector'],
    '[{"title": "Initiation aux bus CAN & architectures embarquées véhicules", "provider": "VoltDrive Academy", "duration": "4h"}]'::jsonb
  ),
  (
    p_pub5, 'premier_emploi',
    array[
      'Programmer des automates Siemens S7-1500 sous TIA Portal',
      'Configurer les échanges OPC-UA avec la supervision usine',
      'Participer aux mises en route sur sites industriels'
    ],
    '0 à 2 ans (Jeunes diplômés bienvenus avec alternance ou stage significatif)',
    array['Siemens TIA Portal', 'SolidWorks Viewer', 'OPC-UA', 'HMI WinCC'],
    array['Sens pratique terrain', 'Communication client', 'Autonomie progressive'],
    array['Logique séquentielle / Grafcet', 'Lecture de schémas électriques', 'Bases TIA Portal'],
    array['Notions de robotique Fanuc ou KUKA', 'Réseaux Profinet'],
    array['Certification sécurité machines ISO 13849', 'Calibration vision industrielle'],
    '[{"title": "Atelier Pratique TIA Portal & Sécurité Cellules Robotisées", "provider": "MécaProd Campus", "duration": "1 jour"}]'::jsonb
  ),
  (
    p_pub6, 'stage',
    array[
      'Concevoir des composants React/Next.js accessibles et performants',
      'Modéliser des schémas PostgreSQL normalisés avec politiques RLS',
      'Écrire des tests d''intégration fiables'
    ],
    'Étudiant en 4e ou 5e année d''école d''ingénieurs ou Master Informatique',
    array['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS', 'Git'],
    array['Clarté d''écriture', 'Goût du produit bien fini', 'Collaboration'],
    array['TypeScript / JavaScript moderne', 'React', 'SQL relationnel'],
    array['Next.js App Router', 'Tailwind CSS'],
    array['Optimisation PostgreSQL avancée', 'OpenTelemetry & CI/CD industrielle'],
    '[{"title": "Architecture Relationnelle & Sécurité RLS PostgreSQL", "provider": "NovaCloud Engineering", "duration": "3h"}]'::jsonb
  )
  on conflict (publication_id) do nothing;

  insert into public.student_activities (
    publication_id, activity_category, sub_type, target_audience, event_date, duration,
    venue_or_online_link, is_online, seats_total, seats_remaining, participation_conditions, price_info, registration_modalities
  ) values
  (
    p_pub2, 'company_visit', 'Visite de laboratoire & chaîne pilote',
    'Étudiants 3e, 4e et 5e année en génie électrique, électromécanique ou automobile',
    now() + interval '24 days', 'Demi-journée (13h30 – 17h30)',
    'Centre Technique VoltDrive, 69007 Lyon (EPI fournis sur place)', false,
    25, 9, 'Carte d''étudiant en cours de validité et chaussures fermées.', 'Gratuit',
    'Demande d''inscription via TalentBridge soumise à validation par l''équipe Campus.'
  ),
  (
    p_pub4, 'online_training', 'Webinaire technique & étude de cas',
    'Étudiants ingénieurs & jeunes diplômés intéressés par la transition énergétique',
    now() + interval '16 days', '2h30 (17h00 – 19h30)',
    'Lien visioconférence transmis après confirmation d''inscription', true,
    80, 34, 'Notions de base en électrotechnique triphasée.', 'Gratuit',
    'Inscription directe en 1 clic — support PDF et cas pratique fournis.'
  )
  on conflict (publication_id) do nothing;

  insert into public.mini_projects (
    publication_id, linked_offer_id, company_id, title, description, objectives,
    required_skills, instructions, expected_deliverables, deadline
  ) values
  (
    p_pub3, p_pub1, c_embedsys,
    'Driver Capteur Température I2C & Télémesure UART sur STM32',
    'Projet pratique conçu pour permettre aux étudiants sans longue expérience en entreprise de prouver leur qualité de structuration de code C embarqué.',
    array[
      'Structurer un driver matériel découplé (.h / .c) testable sur simulateur ou carte Nucleo',
      'Implémenter une gestion d''erreurs bus I2C propre (timeout, NACK)',
      'Formater une trame de télémesure série vérifiable par CRC8'
    ],
    array['Langage C', 'Protocole I2C', 'UART', 'Git'],
    'Écrire un module C portable (sans dépendance bloquante HAL infinie), documenter le diagramme d''états et fournir un court jeu de tests unitaires sur PC.',
    array['Dépôt Git propre avec README explicatif', 'Code source C (.c/.h) commenté', 'Capture ou log d''exécution des tests'],
    now() + interval '30 days'
  )
  on conflict (publication_id) do nothing;
end;
$$;
