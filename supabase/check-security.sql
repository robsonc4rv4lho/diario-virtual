-- Auditoria das permissões do Arquivo Vivo.
-- Execute no SQL Editor e confira as linhas das quatro tabelas.

select
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual as using_expression,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename in (
    'archive_entries',
    'archive_media',
    'archive_movements',
    'archive_special_cards'
  )
order by tablename, policyname;

-- Confirma o usuário proprietário cadastrado no Auth.
-- Compare o UUID retornado com o UUID do proprietário que você identificou.
select id, email
from auth.users
order by created_at;
