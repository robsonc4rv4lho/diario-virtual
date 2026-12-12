-- Bucket privado para fotografias do Arquivo Vivo.
-- A leitura pública do diário não expõe os arquivos de imagem.
-- Somente a conta proprietária pode enviar, assinar URLs e remover fotografias.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'archive-media',
  'archive-media',
  false,
  12582912,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Archive owner can read private photos" on storage.objects;
drop policy if exists "Archive owner can upload private photos" on storage.objects;
drop policy if exists "Archive owner can delete private photos" on storage.objects;

create policy "Archive owner can read private photos"
on storage.objects for select to authenticated
using (
  bucket_id = 'archive-media'
  and auth.uid() = '8db2a965-6861-49d2-b4f0-9af2e68427b6'::uuid
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Archive owner can upload private photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'archive-media'
  and auth.uid() = '8db2a965-6861-49d2-b4f0-9af2e68427b6'::uuid
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Archive owner can delete private photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'archive-media'
  and auth.uid() = '8db2a965-6861-49d2-b4f0-9af2e68427b6'::uuid
  and (storage.foldername(name))[1] = auth.uid()::text
);
