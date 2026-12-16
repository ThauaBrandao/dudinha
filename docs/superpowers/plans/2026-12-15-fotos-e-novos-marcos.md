# Fotos reais, novos marcos e música — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pôr as 5 fotos reais na capa, na linha do tempo e na galeria, adicionar os marcos do pai (11/12) e da mãe (pendente, previsão em texto livre) e ligar a música de fundo.

**Architecture:** Quase tudo é conteúdo (`content/conteudo.json`) mais o pipeline de fotos já existente (`npm run fotos`). O único código novo é o campo opcional `quando` no marco e o rótulo que o usa (`rotuloDoMarco` em `lib/datas.ts`), além do enquadramento da foto de capa.

**Tech Stack:** Next 15, Zod, Vitest, sharp, ffmpeg.

**Spec:** `docs/superpowers/specs/2026-12-15-fotos-e-novos-marcos-design.md`

## Global Constraints

- `content/conteudo.json` tem dados reais: editar só os trechos da spec. Não fazer commit (nem desse arquivo nem dos outros, porque a árvore tem trabalho não commitado de outras frentes): o Thauã decide quando commitar.
- Fotos originais nunca vão para `public/` nem para o git.
- Verificação de produção: `NEXT_DIST_DIR=.next/verificacao`, porta 3100. Nunca mexer na porta 3000.
- Textos exatamente como na spec.

## Review Focus

- Marco pendente com `quando` e sem `data`: o rótulo deve mostrar o texto livre, não "sem data prevista".
- `quando` vazio ou só espaços: rejeitado pelo schema, como os outros textos.
- Foto de capa vertical no desktop: os rostos não podem ficar cortados (conferir em print 1440×900).
- `thaua_maria_isaac` deve aparecer em pé na galeria e no lightbox.
- A música é de 6min41: o player deve tocar em loop sem baixar o arquivo inteiro antes (o Howler já usa `html5: true`).

---

### Task 1: Campo `quando` no marco

**Files:**
- Modify: `content/schema.ts` (objeto `marco`)
- Modify: `lib/datas.ts`
- Modify: `components/sections/timeline.tsx` (`rotuloData` → `rotuloDoMarco`)
- Test: `tests/unit/conteudo.test.ts`, `tests/unit/datas.test.ts`

**Interfaces:**
- Produces: `rotuloDoMarco(mc: { data?: string; quando?: string }): string` em `lib/datas.ts`. A ordem é `quando`, depois `formatarDataLonga(data)`, depois `"sem data prevista"`.
- Produces: `Marco.quando?: string`, validado como os outros textos (`texto`: trim, mínimo 1).

- [ ] **Step 1: Testes que falham**
  - `datas.test.ts` › `rotuloDoMarco`: `{quando: "fim de dezembro ou começo de janeiro"}` → esse texto; `{data: "2026-12-11"}` → `"11 de dezembro de 2026"`; `{data: "2027"}` → `"2027"`; `{}` → `"sem data prevista"`; `{data: "2027", quando: "virada do ano"}` → `"virada do ano"`.
  - `conteudo.test.ts` › "aceita previsão em texto livre (quando) num marco pendente": `{pendente: true, quando: "fim de dezembro ou começo de janeiro", ...}` carrega com `quando` preservado. › "rejeita quando vazio": `quando: "  "` → erro contendo `linhaDoTempo.0.quando`.
- [ ] **Step 2:** `npx vitest run tests/unit/datas.test.ts tests/unit/conteudo.test.ts`. Esperado: FAIL (`rotuloDoMarco` não existe; `quando` ignorado).
- [ ] **Step 3:** Adicionar `quando: texto.optional()` ao `marco` e `rotuloDoMarco` em `lib/datas.ts`. Na timeline, usar `rotuloDoMarco` no rótulo e na descrição do lightbox. O `<time dateTime>` continua só quando há `data`.
- [ ] **Step 4:** rodar os mesmos testes. Esperado: PASS.

### Task 2: Fotos

**Files:**
- Modify: `fotos-originais/thaua_maria_isaac.jpeg` (girar 90° horário; backup no scratchpad antes)
- Generated: `public/fotos/*.webp`, `content/fotos.gerado.json` (via `npm run fotos`)
- Modify: `components/sections/hero-counter.tsx` (classe `object-[50%_30%]` na `Photo` da capa)

- [ ] **Step 1:** Girar com sharp (`.rotate(90).jpeg({ quality: 95 })`) para um arquivo temporário e substituir o original. Conferir que o resultado tem 1277×738 e que a imagem está em pé.
- [ ] **Step 2:** `npm run fotos`. Esperado: 5 `.webp` em `public/fotos/` e 5 chaves no manifesto (`familia-inteira`, `thaua-isaac`, `thaua-isaac-2`, `thaua-maria-isaac`, `thaua-maria-isaac-2`), sem EXIF.
- [ ] **Step 3:** Passar `className="object-[50%_30%]"` na `Photo` da capa. A foto é vertical: no desktop só ~40% da altura aparece, e os rostos ficam entre 20% e 56% da altura.

### Task 3: Conteúdo e música

**Files:**
- Modify: `content/conteudo.json` (`casal.fotoCapa`, `musica`, `linhaDoTempo`, `galeria`)
- Create: `public/audio/nossa-musica.mp3`

- [ ] **Step 1:** `ffmpeg -i "<mp3 da raiz>" -map 0:a -c:a libmp3lame -b:a 128k -map_metadata -1 public/audio/nossa-musica.mp3`. Esperado: cerca de 6 MB e 6min41. O mp3 da raiz fica onde está (é do Thauã).
- [ ] **Step 2:** Editar o `conteudo.json` exatamente como a spec:
  - `fotoCapa` → `/fotos/thaua_maria_isaac_2.jpeg`.
  - `musica` → título "Quando Bate Aquela Saudade", artista "Rubel (instrumental)".
  - Linha do tempo: o marco do pai substitui o pendente "Conhecer seu pai", com foto `familia_inteira`, local "Opa Bier, Araquari" e data 2026-12-11. Entra o marco da mãe com `quando`. O texto do pedido de namoro é atualizado.
  - Galeria: "Nossa primeira foto" → `thaua_maria_isaac` + data 2026-12-11. Entram as polaroids "Eu e o Isaac" e "O Isaac fazendo careta", com data 2026-12-11.
- [ ] **Step 3:** `npm run typecheck && npm run lint && npm test`. Esperado: tudo passa.

### Task 4: Verificação no navegador

- [ ] **Step 1:** `NEXT_DIST_DIR=.next/verificacao npm run build`, depois `npm run start -- -p 3100` (guardar o PID).
- [ ] **Step 2:** Prints com Playwright (pulando o portão com `localStorage["nh:aberto"]="true"`): capa em 1440×900 e 390×844, linha do tempo, galeria e lightbox da foto girada. Conferir rostos, ordem e textos.
- [ ] **Step 3:** `npm run lighthouse -- http://localhost:3100` (mediana calibrada). Esperado: Performance mobile ≥ 90.
- [ ] **Step 4:** Parar só o PID iniciado no Step 1.
