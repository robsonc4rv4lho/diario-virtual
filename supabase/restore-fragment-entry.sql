-- Acrescenta o registro vazio que o autor decidiu preservar.
-- Não apaga nem altera nenhuma outra lembrança.

begin;

insert into public.archive_entries
  (id, entry_date, title, body_html, movement_index, source_order)
values
  ('original-97', '01 de outubro de 2026', 'Um dia guardado em fragmentos', '<p class="sem-texto">Este registro ainda não tem texto.</p>', 5, 97)
on conflict (id) do nothing;

commit;

select id, entry_date, title, movement_index, source_order
from public.archive_entries
where id = 'original-97';
