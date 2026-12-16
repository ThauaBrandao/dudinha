# A frase nas estrelas — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** No encerramento, as estrelas escrevem "Dudinha, eu te amo demais!" (em vez do coração), como no protótipo validado.

**Architecture:** A matemática pura (quebrar a frase em linhas, espalhar pontos sobre a tinta das letras, ligar vizinhas) fica em `lib/estrelas.ts`, testada no jsdom. `lib/frase-no-canvas.ts` escreve cada linha numa tela auxiliar e devolve os pontos (testada com um pincel falso). `components/sections/ceu-frase.tsx` é o `<canvas>` animado, portado do protótipo. A `Finale` usa o céu da frase quando `extras.fraseNoCeu` existe; sem ela, o coração de hoje fica intacto.

**Tech Stack:** Next 15 (App Router, `next/font/google`), React 19, motion 12, Canvas 2D, Vitest + jsdom, Playwright (só para conferir visualmente).

**Spec:** [docs/superpowers/specs/2026-12-15-frase-nas-estrelas-design.md](../specs/2026-12-15-frase-nas-estrelas-design.md). O protótipo validado [2026-12-15-nome-nas-estrelas-prototipo.html](../specs/2026-12-15-nome-nas-estrelas-prototipo.html) é a fonte dos valores visuais. A combinação usada é `modo=juntas`, `fonte=caligrafia`, `linhas=com`.

## Global Constraints

- Frase: `"Dudinha, eu te amo demais!"`, guardada em `extras.fraseNoCeu`. Sem esse campo, o coração de hoje continua sem nenhuma mudança.
- `content/conteudo.json` é do usuário. Ele autorizou só acrescentar `"fraseNoCeu": "Dudinha, eu te amo demais!"` dentro de `extras`.
- **Sem commits**: o usuário não pediu. Além disso, `app/page.tsx`, `content/schema.ts` e `tests/unit/conteudo.test.ts` já têm mudanças dele pendentes, e `conteudo.json` nunca entra em commit nosso. No fim, oferecer commit só dos arquivos desta mudança que não têm outras pendências.
- Letras: a linha até a primeira vírgula (inclusive) vai em Great Vibes 400. O resto vai em Fraunces itálica 300.
- Linhas: celular (largura < 640) → `Dudinha,` / `eu te amo` / `demais!`. Computador → `Dudinha,` / `eu te amo demais!`.
- Teto de estrelas da frase: 950 no celular e 1700 no computador. `devicePixelRatio` limitado a 2.
- Lighthouse mobile ≥ 90. As fontes novas usam `preload: false` e não entram em `fontVariables`.
- `<canvas>` com `aria-hidden`. A frase vai num `<p className="sr-only">`.
- Reduzir movimento: a frase aparece já formada, com as linhas, sem estrela cadente e sem brilho correndo.
- Verificação sem brigar com o dev do usuário: build em `NEXT_DIST_DIR=.next/verificacao` e servidor na porta 3100. Nunca tocar na porta 3000. Parar só os PIDs que nós iniciamos.
- Suíte completa: `npx vitest run --maxWorkers=2`. Com paralelismo padrão, a máquina lenta dá timeouts aleatórios.

## Review Focus

1. **Fonte ainda não carregada** quando a seção aparece (rede lenta): as estrelas esperam pelas fontes e nunca desenham com a fonte reserva. Coberto pela Task 4, Step 7.
2. **Tela baixa** (celular deitado, 844×390): a frase não pode cobrir o texto. A seção ganha altura e as estrelas não saem da faixa. Coberto pela Task 3 (teste da faixa vazia) e pela Task 4 (espaçador + Step 7).
3. **Frase trocada depois** (longa, sem vírgula, só "Dudinha,"): continua cabendo na largura útil e entre o topo e a base. Coberto pelas Tasks 1 e 3.
4. **Girar o celular ou redimensionar no meio da animação**: os alvos são recalculados sem recomeçar o relógio, e o texto que já apareceu não some. Coberto pela Task 4, Step 7.
5. **Sair da seção ou da aba e voltar**: a animação pausa e continua de onde estava, sem recomeçar. Coberto pela Task 4, Step 7.

---

### Task 1: Matemática da frase em `lib/estrelas.ts`

**Files:**
- Modify: `lib/estrelas.ts`
- Test: `tests/unit/estrelas.test.ts`

**Interfaces:**
- Produces:
  - `type LinhaDaFrase = { texto: string; caligrafia: boolean; escala: number }`
  - `quebrarFrase(frase: string, estreito: boolean): LinhaDaFrase[]`
  - `espalharSobreTinta(rgba: ArrayLike<number>, largura: number, altura: number, distMin: number, aleatorio?: () => number): Ponto[]`, com coordenadas locais em pixels
  - `ligarVizinhas(pontos: readonly { x: number; y: number; linha: number; distMin: number }[], vizinhas?: number): [number, number][]`

- [ ] **Step 1: Escrever os testes que falham**, acrescentando três `describe` ao arquivo. Use um gerador com semente no próprio teste (mulberry32) para `aleatorio`.

```ts
describe("quebrarFrase", () => {
  it("celular: nome em caligrafia e o resto em duas linhas equilibradas", () => {
    expect(quebrarFrase("Dudinha, eu te amo demais!", true)).toEqual([
      { texto: "Dudinha,", caligrafia: true, escala: 1 },
      { texto: "eu te amo", caligrafia: false, escala: 0.56 },
      { texto: "demais!", caligrafia: false, escala: 0.56 },
    ]);
  });
  it("computador: o resto numa linha só", () => {
    expect(quebrarFrase("Dudinha, eu te amo demais!", false)).toEqual([
      { texto: "Dudinha,", caligrafia: true, escala: 1 },
      { texto: "eu te amo demais!", caligrafia: false, escala: 0.5 },
    ]);
  });
  it("sem vírgula: tudo em itálico, equilibrado no celular", () => {
    expect(quebrarFrase("Te amo demais", true)).toEqual([
      { texto: "Te amo", caligrafia: false, escala: 1 },
      { texto: "demais", caligrafia: false, escala: 1 },
    ]);
    expect(quebrarFrase("Te amo demais", false)).toEqual([{ texto: "Te amo demais", caligrafia: false, escala: 1 }]);
  });
  it("só o nome", () => {
    expect(quebrarFrase("Dudinha,", true)).toEqual([{ texto: "Dudinha,", caligrafia: true, escala: 1 }]);
  });
  it("junta espaços repetidos e ignora frase vazia", () => {
    expect(quebrarFrase("  Dudinha,   te   amo ", false)).toEqual([
      { texto: "Dudinha,", caligrafia: true, escala: 1 },
      { texto: "te amo", caligrafia: false, escala: 0.5 },
    ]);
    expect(quebrarFrase("   ", true)).toEqual([]);
  });
});

describe("espalharSobreTinta", () => {
  // imagem 40×40 com tinta (alfa 255) só onde x < 20
  it("sem tinta, sem pontos (alfa até 120 não conta)", () => { /* alfa 0 → []; alfa 120 → [] */ });
  it("respeita a distância mínima e só cai na tinta", () => {
    /* distMin 4: todo par com distância ≥ 4; todo ponto com 0 ≤ x < 21 e 0 ≤ y < 41 */
  });
  it("cobre a tinta toda", () => {
    /* todo pixel de tinta (x + 0,5, y + 0,5) tem um ponto a ≤ distMin + 1,5 */
  });
  it("mesma semente, mesmos pontos", () => { /* toEqual entre duas chamadas com mulberry32(7) */ });
});

describe("ligarVizinhas", () => {
  it("liga em sequência e não pula vizinha distante", () => {
    const p = [0, 3, 6].map((x) => ({ x, y: 0, linha: 0, distMin: 2 })); // limite 2,1 × 2 = 4,2
    expect(ligarVizinhas(p)).toEqual([[0, 1], [1, 2]]);
  });
  it("não liga estrelas de linhas diferentes", () => {
    expect(ligarVizinhas([{ x: 0, y: 0, linha: 0, distMin: 2 }, { x: 1, y: 0, linha: 1, distMin: 2 }])).toEqual([]);
  });
  it("sem arestas repetidas, sempre [menor, maior]", () => {
    /* grade 3×3 com espaçamento 1 e distMin 1: todo [i, j] tem i < j e não se repete */
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run tests/unit/estrelas.test.ts`
Expected: FAIL. `quebrarFrase`, `espalharSobreTinta` e `ligarVizinhas` não são exportadas.

- [ ] **Step 3: Implementar as três funções em `lib/estrelas.ts`**
  - `quebrarFrase`: juntar espaços repetidos e aparar as pontas. A cabeça é o trecho até a primeira vírgula, inclusive; o resto é o que vem depois, aparado.
    - Com cabeça: `[cabeça (caligrafia, 1)]`, seguida do resto. No celular o resto vem em duas linhas (escala 0.56); no computador, em uma (escala 0.5).
    - Sem vírgula: a frase inteira com `caligrafia: false` e escala 1, em duas linhas no celular.
    - "Duas linhas equilibradas": quebrar entre palavras no primeiro ponto que minimiza a diferença de caracteres entre as duas metades. Uma palavra só fica numa linha.
  - `espalharSobreTinta`: portar `amostrar()` do protótipo (linhas 250–301), da parte "tinta" em diante.
    - Tinta é `rgba[(y·largura + x)·4 + 3] > 120`.
    - Embaralhar com Fisher–Yates usando `aleatorio`, deslocar cada candidato com `+ aleatorio()`, e usar uma grade de célula `distMin/√2` consultando ±2 células.
  - `ligarVizinhas` (padrão `vizinhas = 2`): para cada ponto, pegar as `vizinhas` mais próximas da mesma `linha` com distância < `2,1 × distMin` do ponto. Eliminar repetições e devolver `[menor, maior]` na ordem em que são achadas. Usar O(n²) mesmo: roda uma vez por montagem, com n ≤ 1700.

- [ ] **Step 4: Rodar e ver passar**

Run: `npx vitest run tests/unit/estrelas.test.ts`
Expected: PASS, incluindo os 4 testes antigos de `pontosCoracao`.

---

### Task 2: Campo `extras.fraseNoCeu`

**Files:**
- Modify: `content/schema.ts` (objeto `extras`, ~linha 253)
- Modify: `content/conteudo.json` (bloco `extras`, ~linha 315). Só esta linha, autorizada pelo usuário.
- Test: `tests/unit/conteudo.test.ts`

**Interfaces:**
- Produces: `Conteudo["extras"]["fraseNoCeu"]: string | undefined`, aparado e nunca vazio.

- [ ] **Step 1: Escrever os testes que falham** (no `describe("carregarConteudo")`, usando `clonar()` e `erroDe()`, que já existem)

```ts
it("aceita a frase do céu e apara espaços", () => {
  const raw = clonar();
  raw.extras.fraseNoCeu = "  Dudinha, eu te amo demais! ";
  expect(carregarConteudo(raw).extras.fraseNoCeu).toBe("Dudinha, eu te amo demais!");
});
it("rejeita frase do céu vazia", () => {
  const raw = clonar();
  raw.extras.fraseNoCeu = "   ";
  expect(erroDe(raw).message).toContain("extras.fraseNoCeu");
});
it("frase do céu é opcional", () => {
  const raw = clonar();
  delete raw.extras.fraseNoCeu;
  expect(carregarConteudo(raw).extras.fraseNoCeu).toBeUndefined();
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run tests/unit/conteudo.test.ts`
Expected: FAIL nos dois primeiros. O zod descarta a chave desconhecida, então o valor sai `undefined` e o vazio não dá erro.

- [ ] **Step 3: Em `extras`, acrescentar `fraseNoCeu: texto.optional()`**, com o comentário de uma linha "Frase que as estrelas escrevem no fim (sem ela, formam um coração).". `texto` é o helper do topo do arquivo, que já apara e exige mínimo 1.

- [ ] **Step 4: Acrescentar em `content/conteudo.json`**, depois de `"fraseFinal"`, a linha `"fraseNoCeu": "Dudinha, eu te amo demais!"`. Não mudar nada mais no arquivo. Conferir com `git diff content/conteudo.json`: deve aparecer só essa linha e a vírgula na linha anterior.

- [ ] **Step 5: Rodar e ver passar**

Run: `npx vitest run tests/unit/conteudo.test.ts`
Expected: PASS.

---

### Task 3: `pontosDaFrase` em `lib/frase-no-canvas.ts`

**Files:**
- Create: `lib/frase-no-canvas.ts`
- Test: `tests/unit/frase-no-canvas.test.ts`

**Interfaces:**
- Consumes: `quebrarFrase`, `espalharSobreTinta` (Task 1)
- Produces:
  - `type FontesDaFrase = { caligrafia: string; italico: string }`: listas de `font-family` do CSS
  - `type AreaDaFrase = { largura: number; topo: number; base: number }`
  - `type PontoDaFrase = { x: number; y: number; linha: number; distMin: number }`
  - `type PincelAuxiliar = Pick<CanvasRenderingContext2D, "font" | "fillStyle" | "textAlign" | "textBaseline" | "measureText" | "fillText" | "getImageData"> & { canvas: { width: number; height: number } }`
  - `pontosDaFrase(pincel: PincelAuxiliar, frase: string, area: AreaDaFrase, fontes: FontesDaFrase): PontoDaFrase[]`

- [ ] **Step 1: Escrever os testes que falham**, com um pincel falso:
  - `measureText(t)`: lê o tamanho de `this.font` (`/([\d.]+)px/`) e devolve `{ actualBoundingBoxLeft: 0, actualBoundingBoxRight: t.length·tam·0,5, actualBoundingBoxAscent: tam·0,7, actualBoundingBoxDescent: tam·0,2 }`.
  - `fillText`: anota `[texto, font]`.
  - `getImageData(0, 0, w, h)`: devolve `{ data: new Uint8ClampedArray(w·h·4).fill(255) }`, ou seja, a caixa inteira é tinta.

```ts
const FONTES = { caligrafia: "GV", italico: "FI" };
const CELULAR = { largura: 390, topo: 59, base: 442 };
const COMPUTADOR = { largura: 1440, topo: 64, base: 330 };

it("celular: 3 linhas, dentro de 86% da largura e entre topo e base", () => {
  const pts = pontosDaFrase(pincelFalso(), "Dudinha, eu te amo demais!", CELULAR, FONTES);
  expect(new Set(pts.map((p) => p.linha))).toEqual(new Set([0, 1, 2]));
  for (const p of pts) {
    expect(p.x).toBeGreaterThanOrEqual(390 * 0.07 - 3); expect(p.x).toBeLessThanOrEqual(390 * 0.93 + 3);
    expect(p.y).toBeGreaterThanOrEqual(59 - 3); expect(p.y).toBeLessThanOrEqual(442 + 3);
  }
  expect(pts.length).toBeLessThanOrEqual(950);
});
it("computador: 2 linhas e no máximo 1700 estrelas", () => { /* linhas {0, 1}; length ≤ 1700; x dentro de 78% */ });
it("caligrafia só na primeira linha", () => {
  /* fillText anotado: o 1º usa `400 …px GV`; os outros `italic 300 …px FI` */
});
it("frase longa sem vírgula também cabe", () => {
  /* "Eu te amo mais do que todas as estrelas do céu" no CELULAR: mesmos limites de x e y */
});
it("faixa sem altura → nenhuma estrela", () => {
  expect(pontosDaFrase(pincelFalso(), "Dudinha, eu te amo demais!", { largura: 390, topo: 100, base: 90 }, FONTES)).toEqual([]);
});
it("frase vazia → nenhuma estrela", () => { /* "" → [] */ });
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run tests/unit/frase-no-canvas.test.ts`
Expected: FAIL. O módulo não existe.

- [ ] **Step 3: Implementar `pontosDaFrase`**, portando `caixa()` e `pontosDoNome()` (linhas 243–339 do protótipo) e o laço do teto em `preparar()` (linhas 354–360). Valores fixados:
  - `estreito = largura < 640`. As linhas vêm de `quebrarFrase(frase, estreito)`. Se a lista vier vazia ou `base − topo < 1`, devolver `[]`.
  - Fonte da linha: `400 ${tam}px ${fontes.caligrafia}` quando `caligrafia`; senão `italic 300 ${tam}px ${fontes.italico}`. `tam = s × escala`.
  - Largura útil `largura × (estreito ? 0.86 : 0.78)`. Vão entre as caixas de tinta: `0.2 × tam` da linha de baixo. Teto do tamanho `s`: 100 no celular e 170 no computador.
  - Ajuste de `s` medindo no próprio tamanho: até 6 voltas, parando quando `|Δs| < 0.3`. A Fraunces muda de proporção com o tamanho óptico, então escalar a medida de 100px erra.
  - Cada linha fica centralizada pela caixa de tinta, e o bloco fica centralizado verticalmente entre `topo` e `base`.
  - Densidade de 0.058 na caligrafia e 0.07 no itálico. `distMin = max(2.4, min(estreito ? 4.2 : 5, tam × densidade)) × fator`.
  - Teto de 950 ou 1700 estrelas: `fator *= sqrt(n / teto) × 1.03`, até 5 vezes.
  - Cada linha é desenhada no `pincel.canvas` dimensionado para a caixa de tinta + margem de 3px, passa por `espalharSobreTinta` e é levada às coordenadas da seção.

- [ ] **Step 4: Rodar e ver passar**

Run: `npx vitest run tests/unit/frase-no-canvas.test.ts tests/unit/estrelas.test.ts`
Expected: PASS.

---

### Task 4: Fontes, `CeuFrase` e a `Finale`

**Files:**
- Modify: `app/fonts.ts`
- Create: `components/sections/ceu-frase.tsx`
- Modify: `components/sections/finale.tsx`
- Modify: `app/page.tsx` (~linhas 106–112)
- Test: `tests/unit/finale.test.tsx`

**Interfaces:**
- Consumes: `pontosDaFrase`, `FontesDaFrase` (Task 3); `ligarVizinhas` (Task 1); `extras.fraseNoCeu` (Task 2)
- Produces:
  - `export const greatVibes`, `export const frauncesItalico` em `app/fonts.ts`
  - `CeuFrase(props: { frase: string; fontes: FontesDaFrase; textoRef: RefObject<HTMLElement | null>; aoFormar: () => void })`
  - `Finale` ganha `ceu?: { frase: string; fontes: FontesDaFrase }`

- [ ] **Step 1: Escrever os testes que falham** em `tests/unit/finale.test.tsx`. Usar `movimentoReduzido(false)` de `tests/fixtures/estante`, porque o jsdom não tem `matchMedia`.

```tsx
const props = { frase: "Essa é só a primeira página.", apelido: "meu bem", ele: "Thauã" };

it("com frase no céu: o leitor de tela lê a frase e o canvas fica escondido", () => {
  const { container } = render(
    <Finale {...props} ceu={{ frase: "Dudinha, eu te amo demais!", fontes: { caligrafia: "GV", italico: "FI" } }} />,
  );
  expect(screen.getByText("Dudinha, eu te amo demais!")).toBeInTheDocument();
  expect(container.querySelector("canvas")).toHaveAttribute("aria-hidden", "true");
});
it("sem frase no céu: só o coração de hoje (nenhuma frase extra)", () => {
  render(<Finale {...props} />);
  expect(screen.queryByText("Dudinha, eu te amo demais!")).toBeNull();
  expect(screen.getByText("Te amo, meu bem.")).toBeInTheDocument();
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run tests/unit/finale.test.tsx`
Expected: FAIL. O primeiro teste não acha a frase, porque `ceu` ainda não existe.

- [ ] **Step 3: Fontes em `app/fonts.ts`**

```ts
// Só o céu do final usa: não pré-carregar (a abertura do site continua leve).
export const greatVibes = Great_Vibes({ weight: "400", subsets: ["latin"], preload: false, display: "swap" });
export const frauncesItalico = Fraunces({ subsets: ["latin"], style: "italic", axes: ["opsz"], preload: false, display: "swap" });
```

Não acrescentar as duas a `fontVariables`.

- [ ] **Step 4: Criar `components/sections/ceu-frase.tsx`** (`"use client"`), portando do protótipo os sprites e `estrela()` (linhas 213–237), `preparar()` (346–444) e `quadro()` (456–548) com `modo=juntas` e `linhas=com`. Os valores numéricos ficam idênticos. O que muda em relação ao protótipo:
  - O `<canvas aria-hidden className="absolute inset-0 size-full" />` é o mesmo de hoje.
  - No efeito, pegar o `getContext("2d")` **primeiro** e sair se vier `null` (é o caso do jsdom, que também não tem `document.fonts`).
  - Pontos: `pontosDaFrase` com um canvas auxiliar (`getContext("2d", { willReadFrequently: true })`). A área é `{ largura, topo: alt × (estreito ? 0.07 : 0.08), base: textoRef.current.offsetTop − alt × (estreito ? 0.05 : 0.07) }`. As arestas vêm de `ligarVizinhas`.
  - Antes de calcular, esperar `document.fonts.load(\`400 48px ${fontes.caligrafia}\`, frase)` e `document.fonts.load(\`italic 300 48px ${fontes.italico}\`, frase)`.
  - Relógio: começa na primeira vez que a seção está visível (IntersectionObserver com `threshold: 0.25`) **e** os pontos estão prontos. Pausar o rAF fora da tela e com a aba oculta (`visibilitychange`), como o `Ceu` de hoje faz. Ao voltar, continuar o mesmo relógio.
  - `ResizeObserver`: recalcular pontos, arestas e estrelas cadentes **mantendo o relógio**. Nunca chamar `aoFormar` de novo.
  - Chamar `aoFormar()` uma vez só, quando `t ≥ tFim + 0.1`.
  - Com `prefereMenosMovimento()`: desenhar um quadro estático com tudo chegado e linhas cheias, sem onda e sem estrela cadente, sem rAF, e chamar `aoFormar()` logo.

- [ ] **Step 5: `Finale` e `page.tsx`**
  - `Finale`: com `ceu`, renderizar `<CeuFrase>` no lugar do `<Ceu>` de hoje, mais `<p className="sr-only">{ceu.frase}</p>` e um `ref` no `div.container-page`. Guardar `formado` em estado. O h2, o "Te amo" e o bloco do botão animam com `animate={formado ? { opacity: 1, y: 0 } : undefined}`, atrasos 0 / 0.8 / 1.6 s e durações 1.2 / 1.2 / 1 s com `EASE_OUT_SOFT`, como hoje.
  - Na versão com frase, pôr antes do bloco de texto um espaçador `aria-hidden` com `h-[clamp(14rem,40svh,24rem)]`. Assim a seção cresce em telas baixas em vez de a frase cobrir o texto.
  - Sem `ceu`: o JSX de hoje intacto (`Ceu` do coração + `whileInView` com 1.8 / 2.6 / 3.4 s).
  - `page.tsx`: importar `greatVibes, frauncesItalico` de `@/app/fonts` e passar `ceu={c.extras.fraseNoCeu ? { frase: c.extras.fraseNoCeu, fontes: { caligrafia: greatVibes.style.fontFamily, italico: frauncesItalico.style.fontFamily } } : undefined}`.

- [ ] **Step 6: Rodar testes, tipos e lint**

Run: `npx vitest run tests/unit/finale.test.tsx tests/unit/estrelas.test.ts tests/unit/frase-no-canvas.test.ts && npm run typecheck && npm run lint`
Expected: tudo PASS, 0 erros de tipo e 0 avisos.

- [ ] **Step 7: Conferir no navegador** (build de produção na 3100)

Run (em segundo plano, guardando o PID): `NEXT_DIST_DIR=.next/verificacao npm run build && NEXT_DIST_DIR=.next/verificacao npm run start -- -p 3100`

Escrever um script Playwright no scratchpad, fora do repositório. Ele usa `addInitScript(() => localStorage.setItem("nh:aberto", "true"))`, rola até `#fim` e fotografa a seção. Conferir cada caso olhando a foto:
  - **Celular 390×844, DPR 2, ~9 s depois de ver a seção**: três linhas, "Dudinha," em caligrafia, linhas de constelação, e texto + botão visíveis. Deve bater com o protótipo em `?tela=celular&modo=juntas&fonte=caligrafia&linhas=com`.
  - **Computador 1440×860**: duas linhas, sem encostar no "Essa é só a primeira página.".
  - **`reducedMotion: "reduce"`, ~1 s**: frase já formada e texto visível.
  - **Fonte lenta**: `page.route("**/*.woff2", …)` atrasando 3 s. A frase sai em caligrafia e itálico, nunca na fonte reserva.
  - **Celular deitado, 844×390**: a frase fica acima do texto, sem sobrepor.
  - **Redimensionar no meio** (`setViewportSize` 390→430 aos 3 s): a frase termina de se formar normalmente e o texto aparece uma vez.
  - **Sair e voltar**: rolar para o topo aos 2 s e voltar 3 s depois. A animação continua de onde estava, sem recomeçar.

---

### Task 5: Verificação final

- [ ] **Step 1: Suíte completa**

Run: `npx vitest run --maxWorkers=2`
Expected: tudo PASS (eram 164 testes antes, mais os novos).

- [ ] **Step 2: Lighthouse** com o servidor da 3100 da Task 4 ainda de pé

Run: `npm run lighthouse -- http://localhost:3100`
Expected: mediana de desempenho ≥ 90 (era 99).

- [ ] **Step 3: Parar o servidor da 3100**, só pelo PID que nós iniciamos. Conferir em `git status` que nada fora dos arquivos deste plano mudou, e que `conteudo.json` só ganhou a linha da frase.
