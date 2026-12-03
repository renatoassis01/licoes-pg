# Página a página

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Frenatoassis01%2Flicoes-pg&project-name=licoes-pg&repository-name=licoes-pg)

Lições ilustradas sobre como um banco de dados encontra, grava e protege seus dados, com PostgreSQL. Cada lição tem um mecanismo para mexer, não só para ler: uma B-tree que se divide quando você insere chaves, um plano de `EXPLAIN` que se explica linha a linha, uma fila de locks que trava na sua frente.

## As lições

| # | Lição | Do que trata |
| --- | --- | --- |
| 1 | Por que índices existem | Varredura sequencial contra uma busca na árvore: quantas páginas cada uma lê. |
| 2 | B-tree por dentro | Nós, folhas, divisões e por que três ou quatro níveis bastam para centenas de milhões de linhas. |
| 3 | Sequencial ou UUID | Como a escolha da chave primária muda quantas páginas cada inserção toca. |
| 4 | Multicoluna, único, parcial | A ordem das colunas, os operadores que a B-tree entende e os outros tipos de índice. |
| 5 | Lendo um EXPLAIN | Custo, linhas, loops e a conta que o planejador faz antes de escolher um plano. |
| 6 | MVCC, transações e VACUUM | Como o Postgres atualiza linhas sem travar leitores: versões, isolamento, bloat e faxina. |
| 7 | Locks e concorrência | Quem espera quem: os modos de lock do Postgres e a fila que derruba produção. |
| 8 | Lock pessimista e otimista | Travar antes ou conferir a versão depois: dois usuários disputando o último ingresso. |
| 9 | Desempenho em 10 alavancas | Do índice ao particionamento: o que puxar primeiro quando o banco fica lento. |

## Rodando localmente

Precisa de Node 18.20.8, 20.3 ou 22 em diante (o mínimo do Astro 5).

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # gera o site estático em dist/
npm run preview   # serve o dist/ para conferir o build
```

O build gera páginas como arquivos (`b-tree.html`) com o CSS embutido e só links relativos, então o `dist/` funciona servido de qualquer pasta ou hospedagem estática.

## Estrutura

```
src/
  pages/        uma página .astro por lição, com a figura interativa e o texto
  layouts/      Base.astro: cabeçalho, trilha de lições, navegação e fontes
  data/         licoes.js (ordem, títulos e fontes) e minis.js (ícones da capa)
  styles/       tokens.css, base.css e global.css
public/
  btree.js      a B+tree usada pelas lições 2 e 3 (inserção, busca e desenho em SVG)
```

Para adicionar uma lição: crie `src/pages/<slug>.astro` usando o layout `Base` e acrescente a entrada em `src/data/licoes.js`. A trilha, a capa e a navegação anterior e próxima se atualizam sozinhas.

## Publicando

Na Vercel, o botão acima clona o repositório e publica. O framework Astro é detectado sozinho: o comando de build é `npm run build` e a pasta de saída é `dist`. Qualquer hospedagem estática (Netlify, GitHub Pages, Cloudflare Pages) serve o mesmo `dist/`.

## Fontes

O conteúdo junta notas de estudo com material público de referência:

- [Documentação do PostgreSQL](https://www.postgresql.org/docs/current/): Indexes, Using EXPLAIN, Explicit Locking, Transaction Isolation
- Markus Winand, [Use The Index, Luke!](https://use-the-index-luke.com/)
- Ben Dicken, [B-trees and database indexes](https://planetscale.com/blog/btrees-and-database-indexes) (PlanetScale)
- Hironobu Suzuki, [The Internals of PostgreSQL](https://www.interdb.jp/pg/)
- Hussein Nasser, [Database Indexing Explained](https://www.youtube.com/watch?v=-qNSXK7s7_w)
- ByteByteGo, [A cheatsheet on database performance](https://bytebytego.com/guides/a-cheatsheet-on-database-performance/) e [Database locks explained](https://bytebytego.com/guides/what-are-the-differences-among-database-locks/)
