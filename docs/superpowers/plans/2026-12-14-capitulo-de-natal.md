# Capítulo de Natal: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** um capítulo novo no site, com uma estante dos 9 livros de Natal e uma carta lacrada por livro, mais uma página `/cartao` que imprime o cartão com o QR do site.

**Architecture:**
- O bloco `estante` do `conteudo.json` é validado por Zod e achatado por `lib/estante.ts` numa lista de `LivroNaEstante`.
- Um componente cliente, `CapituloNatal`, guarda o progresso de leitura (`useLidos`, no `localStorage`) e os dois diálogos nativos (livro aberto e carta). Ele monta depois do portão, via `DepoisDeAbrir`.
- A rota `/cartao`, fora do portão, gera o QR no navegador com `uqr`, a partir de `window.location.origin`.

**Tech Stack:** Next.js 15.5 (App Router), React 19, TypeScript, Tailwind v4 (tokens de `app/globals.css`), `motion/react` (`m`), Zod 4, Vitest + Testing Library (jsdom), Playwright (verificação), `uqr` 0.1.3 (QR), `jsqr` 1.4.0 (só nos testes).

**Spec:** [docs/superpowers/specs/2026-12-14-capitulo-de-natal-design.md](../specs/2026-12-14-capitulo-de-natal-design.md)

**Referência visual:** [protótipo aprovado](../specs/2026-12-14-capitulo-de-natal-prototipo.html). As medidas das lombadas, cores, envelopes e diálogos saem dele.

## Global Constraints

- **`content/conteudo.json` tem dados reais.**
  - Só acrescentar o bloco `estante`.
  - Nunca dar `git add` nele.
  - Nunca usar `git add -A` ou `git add .`: adicionar arquivo por arquivo.
- **Commits** só se o usuário autorizou. Se não autorizou, pule os passos de commit.
- **Dependências com versão exata, sem `^`:** `"uqr": "0.1.3"` em `dependencies` e `"jsqr": "1.4.0"` em `devDependencies`.
- **Textos de interface em pt-BR, exatamente assim:**
  - "abra quando terminar"
  - "Terminei!" / "Ainda não"
  - "Você terminou *{título}*?" (título em itálico)
  - "A carta desse livro só abre depois da última página."
  - "Esperando por você. A carta dele ainda está lacrada." / "✓ Lido. A carta dele já foi aberta."
  - "Ver a carta deste livro"
  - "texto de exemplo"
  - "Contar pro {ele}"
  - mensagem do WhatsApp: "Terminei *{título}*! Abri a carta 💌"
  - cartão: "Para {ela}" e "aponte a câmera do celular"
  - aviso do cartão: "Isso ainda não é o site publicado. Publique antes de imprimir."
- **Padrões do `conteudo.json`:**
  - título "Capítulo de Natal"
  - subtítulo "as próximas páginas são suas"
  - vazios `{ quantidade: 2, legenda: "os próximos, a gente escolhe junto" }`
  - cartão `{ frase: "Esse presente tem mais uma parte." }`
- **Progresso** em `lib/storage.ts`, chave `"estante:lidos"` (vira `nh:estante:lidos`).
- **Prefixo de texto de exemplo:** `EXEMPLO:`.
- **Modais** com `<dialog>` nativo (`showModal`), como em `components/nav/navegacao.tsx`.
- **Movimento** respeita `prefereMenosMovimento()` (`lib/scroll.ts`) e `motion-safe:`.
- **Sem arte das capas reais.** As lombadas são desenhadas em CSS.
- **Verificação** no build `.next/verificacao`, porta 3100. Nunca derrubar o `npm run dev` da porta 3000.
- **Lighthouse mobile ≥ 90.**

## Review Focus

1. **Progresso salvo corrompido ou antigo** (não é array, tem ids de títulos renomeados): é ignorado sem quebrar. O teste fica na Tarefa 2 (`normalizarLidos` e `useLidos` com lixo).
2. **Toque duplo em "Terminei!"**: marca uma vez só, e o confete dispara uma vez só. O teste fica na Tarefa 4.
3. **Tela de 360 px com "Império de Tempestades"**: nada estoura para o lado (`scrollWidth === innerWidth`). A checagem fica na Tarefa 6.
4. **`/cartao` aberto em localhost, IP ou http**: mostra o aviso. Em https publicado, não mostra. Os testes ficam na Tarefa 5.
5. **Diálogo fechado com Esc ou toque fora**: a lombada volta para a prateleira, sem estado preso. O teste fica na Tarefa 3.

---

### Task 1: Conteúdo (schema, seção e exemplo)

**Files:**
- Modify: `content/schema.ts` (novos `lombada`, `livro`, `grupoEstante`, `estante`; `conteudoSchema.estante` opcional; `export type Estante`)
- Modify: `content/secoes.ts` (`"estante"` depois de `"carta"` em `ORDEM_SECOES`; `ROTULOS.estante = "Presente de Natal"`; `tem.estante = Boolean(c.estante)`)
- Modify: `components/nav/icones.ts` (`estante: Gift`)
- Modify: `content/conteudo.json` (só o bloco `estante`, **sem commit**)
- Test: `tests/unit/conteudo.test.ts`, `tests/unit/secoes.test.ts`

**Interfaces:**
- Produces: `type Estante = NonNullable<Conteudo["estante"]>`. Forma de saída:
  - `{ titulo: string; subtitulo: string; grupos: Grupo[]; vazios: { quantidade: number; legenda: string }; cartao: { frase: string } }`
  - `Grupo = { nome: string; estojo: boolean; dedicatoria?: string; livros: Livro[] }`
  - `Livro = { titulo: string; edicao?: string; capaDura: boolean; dedicatoria?: string; carta: string; lombada: { cor?: string; espessura?: number } }`
- Produces: `SecaoId` passa a incluir `"estante"`.

- [ ] **Passo 1: escrever os testes que falham.** Em `conteudo.test.ts`, criar `describe("estante")` com:
  - **Fixture base:** `raw.estante = { grupos: [{ nome: "box", dedicatoria: "D", livros: [{ titulo: "A", carta: "C" }] }] }`.
  - `"aplica os padrões"`:
    - `titulo` é `"Capítulo de Natal"`;
    - `subtitulo` é `"as próximas páginas são suas"`;
    - `vazios` é igual a `{ quantidade: 2, legenda: "os próximos, a gente escolhe junto" }`;
    - `cartao.frase` é `"Esse presente tem mais uma parte."`;
    - `grupos[0].estojo` é `false`;
    - `livros[0].capaDura` é `false`;
    - `livros[0].lombada` é igual a `{}`.
  - `"exige carta em cada livro"`: sem `carta`, a mensagem contém `"estante.grupos.0.livros.0.carta: campo obrigatório"`.
  - `"exige dedicatória no livro ou no grupo"`: sem a dedicatória do grupo, a mensagem contém `"estante.grupos.0.livros.0.dedicatoria"` e `"escreva uma dedicatória no livro ou no grupo"`.
  - `"rejeita títulos repetidos"`: com os livros `"Trono de Vidro"` e `"trono de vidro"`, a mensagem contém `"título repetido"`.
  - `"rejeita cor de lombada inválida"`: com `cor: "azul"`, a mensagem contém `"use uma cor como #2c5a68"`.
  - `"o conteudo.json traz o box e a Quarta Asa"`: `carregarConteudo(exemplo).estante!.grupos.map((g) => g.livros.length)` é igual a `[8, 1]`.
  - Em `secoes.test.ts`, o teste `"inclui a estante logo depois da carta e omite sem o bloco"` verifica que:
    - `ids.indexOf("estante")` é `ids.indexOf("carta") + 1`;
    - com `c.estante = undefined`, a lista não contém `"estante"`.
- [ ] **Passo 2: rodar e ver falhar.** `npx vitest run tests/unit/conteudo.test.ts tests/unit/secoes.test.ts` deve dar FAIL nos testes novos.
- [ ] **Passo 3: implementar o schema.**
  - `cor`: regex `/^#[0-9a-fA-F]{6}$/`.
  - `espessura`: número entre 18 e 60.
  - `livros`: `.min(1)`.
  - `grupos`: `.min(1)`.
  - `vazios.quantidade`: inteiro de 0 a 4.
  - `vazios` e `cartao` usam **`.prefault({})`**, porque no Zod 4 o `.default({})` não aplica os padrões internos.
  - `superRefine` no `estante` adiciona dois erros:
    - livro sem dedicatória própria nem do grupo, no `path` `["grupos", g, "livros", l, "dedicatoria"]`;
    - título repetido, comparando pelo `slug` da Tarefa 2. Como `lib/estante.ts` ainda não existe aqui, use uma normalização local (minúsculas, sem acento, `trim`) e troque pelo `slug` na Tarefa 2.
- [ ] **Passo 4: atualizar seção e ícone.** Mudar `secoes.ts` e `icones.ts` como listado em Files.
- [ ] **Passo 5: acrescentar o bloco `estante` no `conteudo.json`.**
  - Grupo `{ "nome": "box Trono de Vidro", "estojo": true }` com os 8 livros na ordem da spec.
  - Grupo `{ "nome": "Quarta Asa" }` com `{ "titulo": "Quarta Asa", "edicao": "edição especial", "capaDura": true }`.
  - Todas as `dedicatoria` e `carta` começam com `EXEMPLO:`. Os textos podem ser os do protótipo, que só falam de sentimentos e não inventam memórias.
  - Cores e espessuras do protótipo, nesta ordem:
    - `#2c5a68/27`, `#24495f/25`, `#1f3a58/27`, `#3a3058/32`, `#2b2444/37`, `#1e3548/38`, `#3b4a5e/35`, `#2d2632/48`;
    - Quarta Asa: `#151016/34`.
- [ ] **Passo 6: rodar os testes de novo.** `npx vitest run tests/unit/conteudo.test.ts tests/unit/secoes.test.ts` deve dar PASS, e `npm run typecheck` deve passar sem erros.
- [ ] **Passo 7: commit.** `git add content/schema.ts content/secoes.ts components/nav/icones.ts tests/unit/conteudo.test.ts tests/unit/secoes.test.ts`, depois `git commit -m "feat(estante): bloco estante no conteúdo e seção no sumário"`.

### Task 2: Lógica da estante e progresso de leitura

**Files:**
- Create: `lib/estante.ts`, `lib/use-lidos.ts`
- Modify: `content/schema.ts` (o título repetido passa a usar `slug`)
- Test: `tests/unit/estante.test.ts`, `tests/unit/use-lidos.test.tsx`

**Interfaces:**
- Consumes: `Estante` (Tarefa 1).
- Produces, em `lib/estante.ts`:
  - `type TextoMarcado = { texto: string; exemplo: boolean }`. O texto já vem sem o prefixo.
  - `type LivroNaEstante = { id: string; titulo: string; edicao?: string; capaDura: boolean; grupo: string; estojo: boolean; posicao: number; totalNoGrupo: number; dedicatoria: TextoMarcado; carta: TextoMarcado; cor: string; espessura: number }`
  - `const PREFIXO_EXEMPLO = "EXEMPLO:"`
  - `const PALETA_LOMBADAS: readonly string[]`, com as 8 cores do box listadas na Tarefa 1.
  - `function slug(titulo: string): string`
  - `function marcarTexto(t: string): TextoMarcado`
  - `function livrosDaEstante(e: Estante): LivroNaEstante[]`
  - `function textosDeExemplo(e: Estante): string[]`
  - `function linkWhatsApp(numero: string, titulo: string): string`
  - `function normalizarLidos(bruto: unknown, ids: readonly string[]): string[]`
- Produces, em `lib/use-lidos.ts` (`"use client"`):
  - `const CHAVE_LIDOS = "estante:lidos"`
  - `function useLidos(ids: readonly string[]): { lidos: ReadonlySet<string>; marcar: (id: string) => void }`

- [ ] **Passo 1: escrever os testes que falham.**
  - `slug("A Lâmina da Assassina")` é `"a-lamina-da-assassina"`.
  - `slug("Coroa da Meia-Noite")` é `"coroa-da-meia-noite"`.
  - `slug("  Império de Tempestades ")` é `"imperio-de-tempestades"`.
  - `marcarTexto("EXEMPLO: Oi")` é igual a `{ texto: "Oi", exemplo: true }`.
  - `marcarTexto("Oi")` é igual a `{ texto: "Oi", exemplo: false }`.
  - `livrosDaEstante(e)` com um grupo `estojo: true` de 3 livros (o segundo com dedicatória própria) e um grupo de 1 livro:
    - a lista tem 4 itens, na ordem do conteúdo;
    - o item [1] tem `posicao` 2, `totalNoGrupo` 3, `estojo` `true` e a dedicatória dele próprio;
    - os itens [0] e [2] herdam a dedicatória do grupo;
    - um livro sem `lombada` recebe `cor` de `PALETA_LOMBADAS` (índice da posição global, módulo o tamanho da paleta) e `espessura` 30.
  - `textosDeExemplo(e)` é igual a `['dedicatória do grupo "box"', 'carta de "B"']` quando só esses dois começam com `EXEMPLO:`.
  - `linkWhatsApp("5573998139123", "Coroa da Meia-Noite")` é `"https://wa.me/5573998139123?text=" + encodeURIComponent("Terminei *Coroa da Meia-Noite*! Abri a carta 💌")`.
  - `normalizarLidos(["c", "x", "c", 3, "a"], ["a", "b", "c"])` é igual a `["a", "c"]`, na ordem de `ids` e sem repetição.
  - `normalizarLidos("lixo", ids)` é igual a `[]`, e `normalizarLidos(null, ids)` também.
  - `useLidos`, com `renderHook`:
    - com o `localStorage` em `nh:estante:lidos = '["b"]'`, `lidos.has("b")` é verdadeiro depois do efeito;
    - `marcar("a")` grava `'["a","b"]'`;
    - `marcar("a")` duas vezes mantém o tamanho 2;
    - com o `localStorage` em `"{quebrado"`, `lidos.size` é 0;
    - um id desconhecido em `marcar` é ignorado.
- [ ] **Passo 2: rodar e ver falhar.** `npx vitest run tests/unit/estante.test.ts tests/unit/use-lidos.test.tsx` deve dar FAIL, porque os módulos ainda não existem.
- [ ] **Passo 3: implementar `lib/estante.ts` e `lib/use-lidos.ts`.**
  - `slug`: `normalize("NFD")`, remover os diacríticos, minúsculas, trocar o que não for alfanumérico por `-` e aparar os `-` das pontas.
  - `useLidos` lê com `lerJSON` dentro de `useEffect` (nada de `localStorage` no render) e grava com `gravarJSON`, sempre passando por `normalizarLidos`.
  - Em `content/schema.ts`, trocar a normalização local pelo `slug` importado.
- [ ] **Passo 4: rodar os testes de novo.** O mesmo comando deve dar PASS, e `npm run typecheck` também.
- [ ] **Passo 5: commit.** `git add lib/estante.ts lib/use-lidos.ts content/schema.ts tests/unit/estante.test.ts tests/unit/use-lidos.test.tsx`, depois `git commit -m "feat(estante): livros achatados, textos de exemplo, WhatsApp e progresso"`.

### Task 3: Estante na página (prateleira e livro aberto)

**Files:**
- Create: `components/sections/estante/capitulo-natal.tsx`, `components/sections/estante/prateleira.tsx`, `components/sections/estante/dialogo-livro.tsx`
- Modify: `app/page.tsx` (`CapituloNatal` em `<DepoisDeAbrir ordem={4}>`, o `Finale` passa para `ordem={5}`, aviso de exemplos)
- Modify: `tests/setup.ts` (polyfill de `HTMLDialogElement.prototype.showModal`/`close` para o jsdom: liga e desliga `open` e dispara o evento `close`)
- Test: `tests/unit/capitulo-natal.test.tsx`

**Interfaces:**
- Consumes: `LivroNaEstante`, `livrosDaEstante`, `textosDeExemplo` e `useLidos` (Tarefa 2), mais `Section` (`components/ui/section.tsx`).
- Produces:
  - `CapituloNatal(props: { numero: number; titulo: string; subtitulo: string; livros: LivroNaEstante[]; vazios: { quantidade: number; legenda: string }; ele: string; whatsapp?: string })`, renderizado como `<Section id="estante">`.
  - `Prateleira({ livros, lidos, vazios, aoEscolher }: { livros: LivroNaEstante[]; lidos: ReadonlySet<string>; vazios: { quantidade: number; legenda: string }; aoEscolher: (id: string) => void })`
  - `DialogoLivro({ livro, lido, ele, aoFechar, aoVerCarta }: { livro: LivroNaEstante | null; lido: boolean; ele: string; aoFechar: () => void; aoVerCarta: (id: string) => void })`
  - O `aoVerCarta` fica ligado a um `console`/no-op até a Tarefa 4.

- [ ] **Passo 1: escrever os testes que falham.** Usar `movimentoReduzido(true)`, como em `digitacao.test.tsx`, e 9 livros de exemplo.
  - Existem 9 botões, e um deles tem o nome `"Coroa da Meia-Noite. Tirar da estante"`.
  - Com `nh:estante:lidos = '["coroa-da-meia-noite"]'`, o nome vira `"Coroa da Meia-Noite, lido. Tirar da estante"`.
  - Clicar na lombada abre o diálogo com:
    - heading `"Coroa da Meia-Noite"`;
    - texto `"box Trono de Vidro · livro 3 de 8"`;
    - a dedicatória sem o `EXEMPLO:`;
    - `"texto de exemplo"` visível;
    - `"Esperando por você. A carta dele ainda está lacrada."`.
  - O livro de grupo único mostra `"Quarta Asa · edição especial"`.
  - Depois de `dialog.close()`, a lombada perde `data-puxado`.
  - Um clique no próprio `<dialog>` (o fundo, com `target === dialog`) também fecha o livro aberto.
  - A legenda `"os próximos, a gente escolhe junto"` aparece, junto com 2 espaços vazios.
- [ ] **Passo 2: rodar e ver falhar.** `npx vitest run tests/unit/capitulo-natal.test.tsx` deve dar FAIL.
- [ ] **Passo 3: implementar os três componentes.** Seguir o protótipo:
  - unidade `--u: min(1.3px, calc((100vw - 2.5rem) / 440))`;
  - altura de 196u (216u na capa dura);
  - frisos dourados e título em `writing-mode: vertical-rl`;
  - número do volume dentro do estojo;
  - marcador dourado no topo quando lido;
  - no clique, a lombada fica com `data-puxado`, sobe com `translateY(-46u) rotate(-2deg)`, e o diálogo abre 320 ms depois (na hora, com movimento reduzido);
  - livro aberto em duas páginas a partir de `sm`, empilhadas no celular, com letra capitular na dedicatória e a assinatura `ele` em `font-hand`;
  - linha de cima do livro aberto:
    - `totalNoGrupo > 1` → `"{grupo} · livro {posicao} de {totalNoGrupo}"`;
    - senão, com `edicao` → `"{grupo} · {edicao}"`;
    - senão → `"{grupo}"`;
  - o evento `close` do `<dialog>` chama `aoFechar`, que limpa o livro escolhido;
  - cores de papel fixas (`#fbf6ee` / `#2a1b22`), que valem também no modo noite.
- [ ] **Passo 4: ligar na página.**
  - Em `app/page.tsx`:
    - `const livros = c.estante ? livrosDaEstante(c.estante) : []`;
    - `{tem("estante") && c.estante ? <DepoisDeAbrir ordem={4}><CapituloNatal numero={numero("estante")} … whatsapp={c.casal.whatsapp} /></DepoisDeAbrir> : null}`.
  - Aviso: se `textosDeExemplo(c.estante)` não vier vazio, `console.warn("⚠ Textos de exemplo na estante (troque antes de publicar): " + lista.join(", "))`.
- [ ] **Passo 5: rodar tudo.** `npx vitest run`, `npm run typecheck` e `npm run lint` devem passar.
- [ ] **Passo 6: commit.** `git add components/sections/estante/ app/page.tsx tests/setup.ts tests/unit/capitulo-natal.test.tsx`, depois `git commit -m "feat(estante): prateleira com os livros e livro aberto com dedicatória"`.

### Task 4: Cartas "Abra quando terminar"

**Files:**
- Create: `components/ui/selo-de-cera.tsx` (o `Selo` sai de `love-letter.tsx` sem mudar o visual)
- Create: `components/sections/estante/grade-de-cartas.tsx`, `components/sections/estante/dialogo-carta.tsx`
- Modify: `components/sections/love-letter.tsx` (importar `SeloDeCera`)
- Modify: `components/sections/estante/capitulo-natal.tsx` (grade, diálogo da carta, `aoVerCarta`)
- Test: `tests/unit/cartas.test.tsx`

**Interfaces:**
- Consumes: `useLidos`, `linkWhatsApp` e `LivroNaEstante` (Tarefa 2), mais `explosaoDeCoracoes` (`lib/confete.ts`) e `vibrar` (`lib/haptics.ts`).
- Produces:
  - `SeloDeCera({ quebrado, className }: { quebrado: boolean; className?: string })`
  - `GradeDeCartas({ livros, lidos, aoEscolher }: { livros: LivroNaEstante[]; lidos: ReadonlySet<string>; aoEscolher: (id: string) => void })`
  - `DialogoCarta({ livro, lido, ele, whatsapp, aoTerminar, aoFechar }: { livro: LivroNaEstante | null; lido: boolean; ele: string; whatsapp?: string; aoTerminar: (id: string) => void; aoFechar: () => void })`

- [ ] **Passo 1: escrever os testes que falham.** Usar `vi.mock("@/lib/confete")` e movimento reduzido.
  - **Barra de progresso:**
    - com 0 lidos: `"Nenhum livro terminado ainda. As 9 cartas estão lacradas."`;
    - com 3 lidos: `"3 de 9 livros terminados."`;
    - com 9 lidos: `"Os 9 livros terminados. Todas as cartas abertas ♥"`.
  - **Envelope lacrado:** o botão `"Carta: abra quando terminar Coroa da Meia-Noite (lacrada)"` abre o diálogo com `"Você terminou Coroa da Meia-Noite?"` e os botões `"Terminei!"` e `"Ainda não"`.
  - **"Ainda não"** fecha o diálogo, e `nh:estante:lidos` continua ausente.
  - **"Terminei!":**
    - o texto da carta (sem `EXEMPLO:`) aparece, com o selo `"texto de exemplo"` quando `carta.exemplo`;
    - o `localStorage` passa a conter `"coroa-da-meia-noite"`;
    - o envelope vira `"(aberta)"`;
    - a lombada vira `"…, lido. Tirar da estante"`.
  - **Clique duplo em "Terminei!"**: um único id salvo.
  - **Link do WhatsApp:**
    - um link com o nome `"Contar pro Thauã"` tem `href` igual a `linkWhatsApp("5573998139123", "Coroa da Meia-Noite")`;
    - sem `whatsapp`, o link não existe.
  - **Carta já lida:** abre direto, sem a pergunta.
  - **Confete:**
    - ao marcar o 9º livro, `explosaoDeCoracoes` é chamada uma vez;
    - ao marcar do 1º ao 8º, ela não é chamada;
    - marcar de novo um livro já lido também não chama.
  - **Na estante,** `"Ver a carta deste livro"` fecha o livro aberto e abre o diálogo da carta daquele livro.
- [ ] **Passo 2: rodar e ver falhar.** `npx vitest run tests/unit/cartas.test.tsx` deve dar FAIL.
- [ ] **Passo 3: extrair o selo e implementar as cartas.**
  - O `SeloDeCera` mantém os paths e a animação atuais da Carta.
  - **Envelopes como no protótipo,** em camadas: fundo, carta, bolso, aba e selo.
  - **Grade:** `repeat(auto-fill, minmax(9.25rem, 1fr))`, com `padding-top` de 2.6rem por item para caber a aba aberta (`rotateX(180deg) scaleY(.62)`).
  - **Barra de progresso:** 9 segmentos.
  - **"Terminei!"** dispara `vibrar([10, 30, 10])` e a quebra do selo (850 ms; 0 com movimento reduzido), depois mostra a carta pautada e chama `aoTerminar`.
  - **`CapituloNatal`** chama `explosaoDeCoracoes()` quando `marcar` leva o total a `livros.length`, e só na transição. O `useRef` guarda o total anterior.
- [ ] **Passo 4: rodar tudo.** `npx vitest run`, `npm run typecheck` e `npm run lint` devem passar, incluindo os testes da Carta, que não mudam.
- [ ] **Passo 5: commit.** `git add components/ui/selo-de-cera.tsx components/sections/love-letter.tsx components/sections/estante/ tests/unit/cartas.test.tsx`, depois `git commit -m "feat(estante): cartas 'abra quando terminar' com selo, WhatsApp e confete"`.

### Task 5: Página `/cartao` com o QR

**Files:**
- Modify: `package.json` / `package-lock.json` (`npm install uqr@0.1.3 --save-exact` e `npm install -D jsqr@1.4.0 --save-exact`)
- Create: `lib/qr.ts`, `components/cartao/cartao-qr.tsx`, `app/cartao/page.tsx`
- Modify: `components/effects/blobs.tsx`, `components/effects/grain-overlay.tsx` (classe `print:hidden` no elemento raiz)
- Test: `tests/unit/qr.test.ts`, `tests/unit/cartao-qr.test.tsx`

**Interfaces:**
- Consumes: `conteudo` (`@/content`, só no servidor), com `casal.ela` e `estante?.cartao.frase`.
- Produces:
  - `urlDoSite(origin: string): string`
  - `ehEnderecoPublicado(origin: string): boolean`
  - `svgDoQr(url: string): string` (usa `renderSVG` do `uqr` com `{ ecc: "M", border: 4 }`)
  - `CartaoQr({ ela, frase }: { ela: string; frase: string })`

- [ ] **Passo 1: escrever os testes que falham.**
  - `urlDoSite("https://nossa-historia.vercel.app")` e `urlDoSite("https://nossa-historia.vercel.app/")` são `"https://nossa-historia.vercel.app/"`.
  - `ehEnderecoPublicado` é verdadeiro para `"https://nossa-historia.vercel.app"` e `"https://meudominio.com.br"`.
  - `ehEnderecoPublicado` é falso para `"http://localhost:3000"`, `"https://localhost"`, `"http://127.0.0.1:3000"`, `"http://192.168.0.5:3000"`, `"https://10.0.0.2"` e `"http://exemplo.com"`.
  - **O QR decodifica:**
    - `encode(url, { ecc: "M", border: 4 }).data` é convertido em RGBA com escala 8 (preto 0, branco 255);
    - `jsQR(pixels, w, h)?.data` deve ser igual a `"https://nossa-historia.vercel.app/"`.
  - `svgDoQr(url)` começa com `"<svg"`.
  - **`CartaoQr`**, na origem do jsdom (`http://localhost:3000`):
    - aparece `"Isso ainda não é o site publicado. Publique antes de imprimir."`;
    - aparece `"Para Maria Eduarda"`;
    - o botão `"Imprimir"` chama `window.print` (mock).
- [ ] **Passo 2: rodar e ver falhar.** `npx vitest run tests/unit/qr.test.ts tests/unit/cartao-qr.test.tsx` deve dar FAIL.
- [ ] **Passo 3: instalar as duas dependências** com os comandos listados em Files.
- [ ] **Passo 4: implementar `lib/qr.ts`.**
  - `ehEnderecoPublicado` exige `https:`.
  - Ele também recusa hostname `localhost`, `*.local`, IPv4 e `[…]` (IPv6).
- [ ] **Passo 5: implementar `CartaoQr`** (`"use client"`).
  - A origem fica em estado preenchido num `useEffect`.
  - **Na tela:** a prévia de um cartão, o botão "Imprimir", o aviso (quando a origem não é publicada) e a instrução "Abra esta página no endereço publicado, clique em Imprimir e recorte."
  - **Na impressão:**
    - `@page { size: A4 landscape; margin: 10mm }`;
    - 2 cartões de 100 × 140 mm lado a lado, com linhas de corte tracejadas;
    - QR de 50 mm;
    - "Para {ela}", a `frase` e "aponte a câmera do celular";
    - cores fixas da paleta, que valem também no modo noite;
    - só os cartões aparecem.
- [ ] **Passo 6: criar `app/cartao/page.tsx`.**
  - É um server component com `export const metadata = { title: "Cartão do presente" }`.
  - Ele renderiza `<CartaoQr ela={conteudo.casal.ela} frase={conteudo.estante?.cartao.frase ?? "Esse presente tem mais uma parte."} />`.
  - Acrescentar `print:hidden` em `Blobs` e `GrainOverlay`.
- [ ] **Passo 7: rodar tudo.** `npx vitest run`, `npm run typecheck` e `npm run lint` devem passar.
- [ ] **Passo 8: commit.** `git add package.json package-lock.json lib/qr.ts components/cartao/ app/cartao/ components/effects/blobs.tsx components/effects/grain-overlay.tsx tests/unit/qr.test.ts tests/unit/cartao-qr.test.tsx`, depois `git commit -m "feat(cartao): página de impressão com QR para o site"`.

### Task 6: Verificação no navegador e Lighthouse

**Files:** nenhum arquivo do projeto. Scripts e screenshots vão para a pasta temporária.

- [ ] **Passo 1: build de verificação.** `NEXT_DIST_DIR=.next/verificacao npm run build` deve dar "Compiled successfully". O aviso "⚠ Textos de exemplo na estante" é esperado.
- [ ] **Passo 2: subir o servidor de verificação.** `NEXT_DIST_DIR=.next/verificacao npx next start -p 3100`, em segundo plano. Não tocar na porta 3000.
- [ ] **Passo 3: Playwright.**
  - Pular o portão com `localStorage["nh:aberto"]="true"` antes do `goto`.
  - Testar em 360, 390 e 1280 px de largura, no modo claro e no modo noite.
  - Fluxo:
    - rolar até `#estante`;
    - tirar "Coroa da Meia-Noite" da prateleira;
    - "Ver a carta deste livro";
    - "Terminei!";
    - recarregar e ver o envelope aberto e o marcador na lombada.
  - Checar que `scrollWidth === innerWidth` em 360 px.
  - Conferir os screenshots contra o protótipo.
- [ ] **Passo 4: imprimir o `/cartao`.**
  - Gerar o PDF com `page.pdf({ landscape: true, format: "A4", printBackground: true })`.
  - Conferir que há 2 cartões numa página, o QR legível e nenhum Blob nem grão aparecendo.
- [ ] **Passo 5: Lighthouse.** `npm run lighthouse -- http://localhost:3100/` deve dar mediana de performance ≥ 90 no mobile. A máquina é lenta: confiar no script calibrado.
- [ ] **Passo 6: encerrar.** Derrubar só o processo da porta 3100.
- [ ] **Passo 7: relatar ao Thauã.**
  - o que foi verificado, com screenshots;
  - quais textos ainda são `EXEMPLO:`;
  - o próximo passo dele: escrever os 11 textos, publicar na Vercel, abrir `/cartao` no endereço publicado, imprimir e testar o QR com o celular antes do dia 25.
