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
create policy "Users can upload to their own folder"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'talentbridge-files'
  and (select auth.uid()::text) = (string_to_array(name, '/'))[1]
);

-- 2. Users can view their own files, OR companies/admins reviewing an application can generate signed URLs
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
create policy "Users can update their own files"
on storage.objects for update
to authenticated
using (
  bucket_id = 'talentbridge-files'
  and (select auth.uid()::text) = (string_to_array(name, '/'))[1]
);

-- 4. Users can delete files in their own folder
create policy "Users can delete their own files"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'talentbridge-files'
  and (select auth.uid()::text) = (string_to_array(name, '/'))[1]
);
