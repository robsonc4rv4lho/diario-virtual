# Histórias, Passos e Recomeços
### Arquivo Vivo

Um lugar para voltar, lembrar e continuar. Um arquivo autobiográfico organizado em seis movimentos cronológicos, com um espaço especial para o TCC.

**Idealizado por Robson Carvalho.**

[ Abrir o Arquivo Vivo ](https://robsonc4rv4lho.github.io/historias-recomecos/)

## O que a aplicação oferece
- Leitura pública dos registros; escrita e edição restritas à conta proprietária.
- Busca por palavras, títulos e datas, com filtro pelos seis movimentos.
- Cartões com variações emocionais de cor e opção de visual discreto.
- Criação e edição de lembranças com salvamento no Supabase.
- Associação de links de música/vídeo e envio de fotografias privadas.
- O TCC permanece como peça especial, separada dos registros comuns.

## Dados e segurança
O conjunto histórico contém **92 registros**, incluindo “Um dia guardado em fragmentos”. Os textos originais são preservados; registros sem texto não são inventados nem preenchidos.

Para preparar o banco em uma instalação nova, execute `supabase/import-archive.sql`. Para habilitar o envio privado de fotografias, execute também `supabase/setup-private-media.sql`. O arquivo `supabase/check-security.sql` permite conferir as políticas de leitura pública e escrita exclusiva do proprietário.

## Desenvolvimento
Aplicação React + TypeScript + Vite. O build é validado automaticamente em pull requests e na branch `app-web`.
