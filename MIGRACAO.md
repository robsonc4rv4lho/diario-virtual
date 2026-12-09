# Arquivo Vivo — inventário de migração

Branch de trabalho: `arquivo-vivo-migracao`

## Preservação

- O `index.html` original foi copiado integralmente para `arquivo-original/index.html`.
- O original da branch `main` permanece intocado.
- Nenhuma lembrança, texto ou imagem foi apagada ou reescrita nesta etapa.

## Conteúdo identificado no HTML original

- 31 cartões `<article>`: 30 entradas datadas e 1 cartão especial sem data.
- O cartão especial é **“Por Obrigação ou Por Prazer?”**, o TCC. Ele aparece primeiro no HTML e contém o texto acadêmico, seções internas, citações, cronologia e imagens de capas de livros.
- As outras 30 entradas estão em ordem cronológica no HTML, de outubro de 2019 a 1 de outubro de 2026.
- Há 35 títulos `<h1>–<h6>`; quatro deles são seções internas do TCC, não cartões independentes.
- O HTML não explicita os seis movimentos cronológicos solicitados. Eles não serão inventados: a organização em seis movimentos exige uma etapa editorial separada, baseada no conteúdo integral.

## Entradas encontradas

1. Por Obrigação ou Por Prazer? — TCC, cartão especial
2. O Princípio e a Primeira Saída de Casa — Outubro de 2019
3. O Nascimento de Helena — 1 de Março de 2020
4. Mudanças, estresse e a cerca de madeira — 19 de Agosto de 2020
5. O pavor diante das mudanças da vida — 20 de Agosto de 2020
6. O peso do rancor e o cheiro de gato — 18 de Setembro de 2020
7. Pressão 17/11 e o desespero no SESMT — 21 de Setembro de 2020
8. O Maior Cajueiro do Mundo e o carinho dos avós — 13 de Outubro de 2020
9. O triciclo novo e o refúgio em Parnamirim — 16 de Novembro de 2020
10. A infecção pelo Covid-19 e o medo de falhar — 15 de Março de 2021
11. Bricolage, gambiarras e a paz das plantas — 20 de Maio de 2022
12. A cabeça é ruim, mas o coração é bom — 21 de Junho de 2023
13. A gente se acostuma muito rápido com o que é bom — 24 de Junho de 2023
14. A vida, meus amigos, é uma caixinha de surpresas — 29 de Junho de 2023
15. Novo emprego e os recomeços de Spy x Family — 1 de Agosto de 2023
16. Ser feliz comigo mesmo e fazer somente o que quero — 5 de Agosto de 2023
17. Cada escolha tem uma consequência — 17 de Agosto de 2023
18. Vender não é obrigatório, mas a oferta é — 22 de Outubro de 2023
19. Planos indo por água abaixo e a ansiedade de volta — 10 de Novembro de 2023
20. Quiero darte un beso, perder contigo mi tiempo — 15 de Abril de 2024
21. A dor de ficar longe e a busca pelo equilíbrio — 1 de Agosto de 2026
22. Memórias do início de setembro — 5 de Setembro de 2026
23. Outro momento especial — 5 de Setembro de 2026
24. Reflexão do dia — 6 de Setembro de 2026
25. Momentos que marcam — 11 de Setembro de 2026
26. Continuação do dia — 11 de Setembro de 2026
27. Beleza de um novo dia — 12 de Setembro de 2026
28. A presença da minha filha ilumina tudo — 19 de Setembro de 2026
29. O equilíbrio e a leveza ao lado da Glênia — 20 de Setembro de 2026
30. Quase quatro meses de namoro e cumplicidade — 22 de Setembro de 2026
31. Hoje ficou guardado em quatro imagens — 1 de Outubro de 2026

## Arquivos de imagem no repositório

- `1.png`, `2.png`, `3.png`, `4.png`
- `Helena.jpg`
- `memoria_05_setembro_01.jpg`, `memoria_05_setembro_02.png`, `memoria_05_setembro_03.png`
- `memoria_06_setembro_01.jpg`
- `memoria_11_setembro_01.jpg`, `memoria_11_setembro_02.jpg`
- `memoria_12_setembro_2026.jpg`

O HTML referencia `Glênia.jpg`, mas esse arquivo não está presente no repositório. O arquivo `memoria_05_setembro_03.png` existe no repositório, mas não é referenciado no HTML. Nenhum dos dois casos foi alterado nesta etapa.

## Próximas etapas técnicas

1. Inspecionar visualmente as imagens antes de qualquer exclusão ou associação.
2. Extrair cada cartão integralmente, preservando texto, data, título, ordem, mídia e cartão especial.
3. Conferir o total com o histórico de origem; o HTML atual contém 31 cartões, portanto ainda não comprova a existência dos 97 registros mencionados anteriormente.
4. Só então implementar a nova interface e a persistência. GitHub Pages sozinho não fornece banco de dados; a sincronização entre dispositivos exige um backend.
