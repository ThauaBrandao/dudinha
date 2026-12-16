# Bloqueio das cartas: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** ela abre no máximo uma carta nova a cada `intervaloDias` dias. A espera conta a partir do `inicio` (18/12) ou do dia da última carta que ela abriu, o que for mais recente.

**Arquitetura:**
- A regra fica em funções puras em `lib/bloqueio.ts`, que trabalham com dias `AAAA-MM-DD` no horário de São Paulo.
- O dia da última carta aberta fica no `localStorage`, gravado pelo `useLidos`. Um hook novo, `useHoje`, fornece o dia atual e o atualiza.
- O `CapituloNatal` calcula a trava e repassa para a grade (linha + cadeado) e para o diálogo (aviso no lugar do "Terminei!").

**Tecnologias:** Next.js (App Router), React, Zod, Vitest + Testing Library, lucide-react (ícone `LockKeyhole`, já instalado).

**Spec:** [docs/superpowers/specs/2026-12-15-bloqueio-das-cartas-design.md](../specs/2026-12-15-bloqueio-das-cartas-design.md)

## Regras gerais

- **Sem commits.** O Thauã ainda não autorizou commit nesta branch. Onde o fluxo pediria "Commit", pare depois da verificação.
- **`content/conteudo.json` tem dados reais.** A única mudança permitida é acrescentar `"bloqueio": { "inicio": "2026-12-18", "intervaloDias": 7 }` dentro de `estante`. Não reformate nem toque no resto.
- **Sem dependência nova.**
- **Dias no relógio de São Paulo:** reuse `relogioSP` de `lib/contador.ts`. Um dia vira à 00:00 de SP.
- **Textos exatos:**
  - aviso: título `"Ei, curiosa!"` e texto `"A próxima carta só abre em {dia e mês}. {cadência}, combinado? 😌"`;
  - cadência: 7 dias → `"Uma por semana"`, 1 dia → `"Uma por dia"`, N dias → `"Uma a cada N dias"`;
  - linha acima da grade: `"A próxima carta abre em {dia e mês} (daqui a N dias)."`, e com 1 dia: `"A próxima carta abre amanhã, {dia e mês}."`;
  - botão do aviso: `"Tá bom"`;
  - log do build: `"Cartas: a primeira abre em {data longa}."`, por exemplo "25 de dezembro de 2026".
- **Sem o bloco `bloqueio`, tudo funciona como hoje.** Os testes atuais de `cartas.test.tsx` precisam continuar passando sem mudança.
- **Verificação de produção:** `NEXT_DIST_DIR=.next/verificacao` na porta 3100. Nunca mexa no `npm run dev` da porta 3000 nem pare processos que você não iniciou.
- **Testes:** se a suíte inteira der timeouts aleatórios, rode de novo com `npx vitest run --maxWorkers=2` antes de culpar a mudança.

## Pontos de atenção na revisão

1. **Página aberta virando a meia-noite (SP), sem recarregar:** a carta destrava sozinha em até 1 minuto. Teste: Task 2, `useHoje`.
2. **`ultimaCarta` anterior ao `inicio`** (o Thauã testou no próprio celular): a espera conta do `inicio`. Teste: Task 1.
3. **Relógio adiantado e depois voltado** (`ultimaCarta` no futuro): a trava vai até `ultimaCarta + intervalo`, com `dias` positivo, sem NaN. Teste: Task 1.
4. **Carta trancada aberta pelo "Ver a carta deste livro" da estante:** mostra o aviso, não o "Terminei!". Teste: Task 3.
5. **Lixo em `nh:estante:ultimaCarta`:** vira `null`, sem erro. Teste: Task 2.

---

### Task 1: A regra do bloqueio

**Arquivos:**
- Modificar: `content/schema.ts` (objeto `estante`, por volta da linha 212; tipos no fim do arquivo)
- Modificar: `lib/datas.ts`
- Criar: `lib/bloqueio.ts`
- Testes: `tests/unit/bloqueio.test.ts` (novo), `tests/unit/datas.test.ts`, `tests/unit/conteudo.test.ts`

**Interfaces:**
- **Produz:**
  - `content/schema.ts`: `export type Bloqueio = NonNullable<Estante["bloqueio"]>`, que é `{ inicio: string; intervaloDias: number }`.
  - `lib/datas.ts`: `formatarDiaEMes(dataISO: string): string`, por exemplo `"2026-12-25"` → `"25 de dezembro"` e `"2027-01-01"` → `"1º de janeiro"`.
  - `lib/bloqueio.ts`:
    - `diaSP(instante: Date): string`, que devolve o dia `AAAA-MM-DD` no relógio de SP;
    - `somarDias(dia: string, n: number): string`, que faz a conta no calendário (use `Date.UTC`, sem fuso);
    - `normalizarDia(bruto: unknown): string | null`, que aceita só uma string `AAAA-MM-DD` de uma data que existe;
    - `type Trava = { abreEm: string; dias: number }`, em que `dias ≥ 1` é quanto falta a partir de hoje;
    - `primeiraAbertura(b: Bloqueio): string`, que devolve `somarDias(b.inicio, b.intervaloDias)`;
    - `travaDasCartas(b: Bloqueio | undefined, ultimaCarta: string | null, hoje: string): Trava | null`. Ela calcula `abreEm = somarDias(o mais recente entre b.inicio e ultimaCarta, b.intervaloDias)` e devolve `null` quando não há `b` ou quando `hoje >= abreEm`. As strings ISO podem ser comparadas como texto;
    - `linhaDaTrava(t: Trava): string`;
    - `avisoDaTrava(t: Trava, intervaloDias: number): { titulo: string; texto: string }`.

- [ ] **Passo 1: Escrever os testes que devem falhar**

`tests/unit/bloqueio.test.ts`, com `const b = { inicio: "2026-12-18", intervaloDias: 7 }`:

```ts
// diaSP
expect(diaSP(new Date("2026-12-25T02:30:00Z"))).toBe("2026-12-24"); // 23:30 em SP
expect(diaSP(new Date("2026-12-25T03:00:00Z"))).toBe("2026-12-25"); // 00:00 em SP
// somarDias
expect(somarDias("2026-12-25", 7)).toBe("2027-01-01");
expect(somarDias("2027-02-25", 7)).toBe("2027-03-04");
// normalizarDia
expect(normalizarDia("2026-12-25")).toBe("2026-12-25");
for (const lixo of [123, null, "25/12/2026", "2026-02-30", ["2026-12-25"]]) expect(normalizarDia(lixo)).toBeNull();
// travaDasCartas
expect(travaDasCartas(undefined, null, "2026-12-20")).toBeNull();
expect(travaDasCartas(b, null, "2026-12-20")).toEqual({ abreEm: "2026-12-25", dias: 5 });
expect(travaDasCartas(b, null, "2026-12-25")).toBeNull();
expect(travaDasCartas(b, "2026-12-25", "2026-12-31")).toEqual({ abreEm: "2027-01-01", dias: 1 });
expect(travaDasCartas(b, "2026-12-10", "2026-12-20")).toEqual({ abreEm: "2026-12-25", dias: 5 }); // antes do início
expect(travaDasCartas(b, "2027-03-01", "2027-01-10")).toEqual({ abreEm: "2027-03-08", dias: 57 }); // relógio voltado
expect(primeiraAbertura(b)).toBe("2026-12-25");
// textos
expect(linhaDaTrava({ abreEm: "2026-12-25", dias: 7 })).toBe("A próxima carta abre em 25 de dezembro (daqui a 7 dias).");
expect(linhaDaTrava({ abreEm: "2027-01-01", dias: 1 })).toBe("A próxima carta abre amanhã, 1º de janeiro.");
expect(avisoDaTrava({ abreEm: "2026-12-25", dias: 5 }, 7)).toEqual({
  titulo: "Ei, curiosa!",
  texto: "A próxima carta só abre em 25 de dezembro. Uma por semana, combinado? 😌",
});
expect(avisoDaTrava({ abreEm: "2026-12-25", dias: 5 }, 10).texto).toBe(
  "A próxima carta só abre em 25 de dezembro. Uma a cada 10 dias, combinado? 😌",
);
expect(avisoDaTrava({ abreEm: "2026-12-25", dias: 1 }, 1).texto).toBe(
  "A próxima carta só abre em 25 de dezembro. Uma por dia, combinado? 😌",
);
```

Em `tests/unit/datas.test.ts`, um `describe("formatarDiaEMes")` com os dois exemplos das Interfaces.

Em `tests/unit/conteudo.test.ts`, dentro de `describe("estante")`, usando `comEstante()`:
- `raw.estante.bloqueio = { inicio: "2026-12-18" }` → `carregarConteudo(raw).estante!.bloqueio` igual a `{ inicio: "2026-12-18", intervaloDias: 7 }`.
- Sem `bloqueio` → `estante!.bloqueio` é `undefined`.
- `{ inicio: "18/12/2026" }` → a mensagem contém `"estante.bloqueio.inicio"` e `"use o formato AAAA-MM-DD"`.
- `{ inicio: "2026-12-18", intervaloDias: 0 }` e `{ inicio: "2026-12-18", intervaloDias: 61 }` → a mensagem contém `"intervaloDias entre 1 e 60"`.

- [ ] **Passo 2: Rodar e confirmar que falha**

Rode `npx vitest run tests/unit/bloqueio.test.ts tests/unit/datas.test.ts tests/unit/conteudo.test.ts`.
Resultado esperado: FALHA. `lib/bloqueio` não existe, `formatarDiaEMes` não está exportado e `bloqueio` some no parse.

- [ ] **Passo 3: Implementar**

- **Schema:** em `content/schema.ts`, dentro do objeto `estante` e depois de `cartao`, acrescente `bloqueio: z.object({ inicio: data, intervaloDias: z.number().int().min(1, "intervaloDias entre 1 e 60").max(60, "intervaloDias entre 1 e 60").default(7) }).optional()`. Use a constante `data` que já existe na linha 14.
- **Tipo:** exporte `Bloqueio` junto de `Estante`.
- **`formatarDiaEMes`:** fica em `lib/datas.ts`, ao lado de `formatarDataLonga`, com a mesma regra do "1º".
- **`lib/bloqueio.ts`:**
  - Importa `relogioSP` de `@/lib/contador` e `formatarDiaEMes` de `@/lib/datas`.
  - `dias` é a diferença em dias de calendário via `Date.UTC`.

- [ ] **Passo 4: Rodar e confirmar que passa**

Rode o mesmo comando do Passo 2. Resultado esperado: PASSA.

---

### Task 2: Dia da última carta e o "hoje"

**Arquivos:**
- Modificar: `lib/use-lidos.ts`
- Criar: `lib/use-hoje.ts`
- Testes: `tests/unit/use-lidos.test.tsx`, `tests/unit/use-hoje.test.tsx` (novo)

**Interfaces:**
- **Consome:** `diaSP` e `normalizarDia` de `@/lib/bloqueio` (Task 1).
- **Produz:**
  - `lib/use-lidos.ts`:
    - `export const CHAVE_ULTIMA = "estante:ultimaCarta"`;
    - `useLidos(ids)` passa a devolver `{ lidos, marcar, ultimaCarta: string | null }`.
  - `lib/use-hoje.ts`: `useHoje(): string | null`. Devolve `null` no primeiro render (como o `useLidos`, para não divergir do HTML do servidor). Depois de montar, devolve `diaSP(new Date())` e recalcula:
    - no `visibilitychange`, quando `document.visibilityState === "visible"`;
    - a cada 60 000 ms, com `setInterval`.

  As duas assinaturas são removidas na desmontagem.

- [ ] **Passo 1: Escrever os testes que devem falhar**

Em `tests/unit/use-lidos.test.tsx`, use `vi.useFakeTimers({ toFake: ["Date"] })` e `vi.setSystemTime(new Date("2026-12-25T10:00:00-03:00"))`. Restaure no `afterEach`. Testes:
- `"usa a chave estante:ultimaCarta"` → `CHAVE_ULTIMA` é `"estante:ultimaCarta"`.
- `"grava o dia (SP) ao marcar um livro novo"` → depois de `marcar("a")`:
  - `localStorage.getItem("nh:estante:ultimaCarta")` é `'"2026-12-25"'`;
  - `result.current.ultimaCarta` é `"2026-12-25"`.
- `"marcar de novo um livro já lido não muda o dia"`:
  1. Comece com `nh:estante:lidos = '["a"]'` e `nh:estante:ultimaCarta = '"2026-12-20"'`.
  2. Chame `marcar("a")`.
  3. Confira que o valor salvo continua `'"2026-12-20"'`.
- `"lê o dia salvo"` → `ultimaCarta` é `"2026-12-20"`.
- `"ignora dia corrompido"`: com `'{quebrado'` e com `'"25/12/2026"'`, `ultimaCarta` é `null`.

Em `tests/unit/use-hoje.test.tsx`, use `vi.useFakeTimers()` (Date e timers) com o relógio em `2026-12-24T23:59:00-03:00`:
- `"devolve o dia de SP depois de montar"` → `"2026-12-24"`.
- `"vira o dia quando a aba volta a ficar visível"`:
  1. Mude o relógio para `2026-12-25T00:01:00-03:00`.
  2. Rode `act(() => document.dispatchEvent(new Event("visibilitychange")))`.
  3. Confira que o hook devolve `"2026-12-25"`.

  (O jsdom do Vitest roda com `pretendToBeVisual`, então `visibilityState` é `"visible"`.)
- `"vira o dia sozinho com a página aberta"` → `act(() => vi.advanceTimersByTime(2 * 60_000))` faz o relógio passar da meia-noite e o hook devolve `"2026-12-25"`.

- [ ] **Passo 2: Rodar e confirmar que falha**

Rode `npx vitest run tests/unit/use-lidos.test.tsx tests/unit/use-hoje.test.tsx`.
Resultado esperado: FALHA. `CHAVE_ULTIMA` e `use-hoje` não existem.

- [ ] **Passo 3: Implementar**

- **Leitura:** o `useLidos` lê `CHAVE_ULTIMA` no mesmo efeito de montagem, com `normalizarDia(lerJSON(...))`.
- **Gravação:** quando `marcar` recebe um id que ainda não estava lido, grava `diaSP(new Date())` com `gravarJSON(CHAVE_ULTIMA, dia)` e atualiza o estado. Um id repetido não muda nada.
  - Hoje os efeitos colaterais rodam dentro do updater do `setLista`. Faça a gravação continuar idempotente.
  - Em StrictMode, o updater roda duas vezes.
- **`useHoje`:** guarda o dia em `useState`. Chamar o setter com a mesma string não re-renderiza.

- [ ] **Passo 4: Rodar e confirmar que passa**

Rode o mesmo comando do Passo 2. Resultado esperado: PASSA.

---

### Task 3: Cadeado, linha e aviso na tela, e ligação com o conteúdo

**Arquivos:**
- Modificar: `components/sections/estante/grade-de-cartas.tsx`
- Modificar: `components/sections/estante/dialogo-carta.tsx`
- Modificar: `components/sections/estante/capitulo-natal.tsx`
- Modificar: `app/page.tsx` (bloco do `CapituloNatal` e avisos do build no topo de `Home`)
- Modificar: `content/conteudo.json` (só o acréscimo descrito nas Regras gerais)
- Testes: `tests/unit/cartas.test.tsx`, `tests/unit/conteudo.test.ts`

**Interfaces:**
- **Consome:**
  - da Task 1: `Bloqueio`, `Trava`, `travaDasCartas`, `linhaDaTrava`, `avisoDaTrava`, `primeiraAbertura` e `formatarDiaEMes`;
  - da Task 2: `useLidos(...).ultimaCarta` e `useHoje()`.
- **Produz:**
  - `GradeDeCartas` ganha a prop `trava: Trava | null`;
  - `DialogoCarta` ganha a prop `aviso: { titulo: string; texto: string } | null`;
  - `CapituloNatal` ganha a prop opcional `bloqueio?: Bloqueio`.

- [ ] **Passo 1: Escrever os testes que devem falhar**

Em `tests/unit/cartas.test.tsx`, faça três mudanças.

1. Mude `renderizar` para aceitar `{ whatsapp?: string; bloqueio?: Bloqueio }`, mantendo o padrão atual.
2. Crie o helper `envelopeTrancado(titulo, dia) = getByRole("button", { name: \`Carta: abra quando terminar ${titulo} (trancada até ${dia})\` })`.
3. Acrescente um `describe("bloqueio")` **dentro** de `describe("CapituloNatal: cartas")`, para herdar o `beforeEach` (`localStorage.clear()` e `movimentoReduzido(true)`). Use `const b = { inicio: "2026-12-18", intervaloDias: 7 }`, `vi.useFakeTimers({ toFake: ["Date"] })` e o relógio em `2026-12-20T12:00:00-03:00`, com `vi.useRealTimers()` no `afterEach`. Os testes:

- `"mostra quando a próxima carta abre"` → `getByText("A próxima carta abre em 25 de dezembro (daqui a 5 dias).")` e `envelopeTrancado("Coroa da Meia-Noite", "25 de dezembro")` existem.
- `"carta trancada mostra o aviso, sem 'Terminei!'"`:
  1. Clique no envelope trancado.
  2. Dentro do diálogo, procure:
     - o heading `"Ei, curiosa!"`;
     - o texto `"A próxima carta só abre em 25 de dezembro. Uma por semana, combinado? 😌"`;
     - nenhum botão `"Terminei!"`.
  3. Clique em `"Tá bom"`.
  4. Confira que o diálogo fecha e que `localStorage.getItem(CHAVE)` é `null`.
- `"no dia de abrir, abre uma e tranca as outras por uma semana"`:
  1. Ponha o relógio em `2026-12-25T00:00:30-03:00` e renderize.
  2. Confira que o texto `/A próxima carta abre/` não aparece.
  3. Chame `terminar("Coroa da Meia-Noite")`.
  4. Confira que `localStorage.getItem("nh:estante:ultimaCarta")` é `'"2026-12-25"'`.
  5. Feche o diálogo.
  6. Confira que `envelopeTrancado("Quarta Asa", "1º de janeiro")` existe.
- `"carta já aberta continua abrindo com a trava ativa"`:
  1. Comece com `CHAVE = '["coroa-da-meia-noite"]'` e `nh:estante:ultimaCarta = '"2026-12-19"'`.
  2. Clique em `envelope("Coroa da Meia-Noite", "aberta")`.
  3. Confira que aparece `"Carta do livro 3."`.
- `"'Ver a carta deste livro' com a trava ativa leva ao aviso"`:
  1. Abra o livro na estante.
  2. Clique em "Ver a carta deste livro".
  3. Confira que aparece o heading `"Ei, curiosa!"`.

Em `tests/unit/conteudo.test.ts`, acrescente `"o conteudo.json tranca as cartas a partir de 18/12"`: `carregarConteudo(exemplo).estante!.bloqueio` igual a `{ inicio: "2026-12-18", intervaloDias: 7 }`.

- [ ] **Passo 2: Rodar e confirmar que falha**

Rode `npx vitest run tests/unit/cartas.test.tsx tests/unit/conteudo.test.ts`.
Resultado esperado: FALHAM os testes novos. Os antigos passam.

- [ ] **Passo 3: Implementar**

- **`GradeDeCartas`:**
  - Com `trava` presente, logo abaixo do `textoDoProgresso`, um `<p className="text-sm text-muted">` mostra `linhaDaTrava(trava)`.
  - Em cada envelope ainda não aberto:
    - o rótulo para leitor de tela termina em `(trancada até ${formatarDiaEMes(trava.abreEm)})` no lugar de `(lacrada)`;
    - um `LockKeyhole` pequeno (`aria-hidden`, cerca de 0,9 em) aparece ao lado de "abra quando terminar".
  - Envelopes abertos não mudam.
- **`DialogoCarta`:**
  - Quando `!lido && aviso`, no lugar do bloco da pergunta aparece:
    - o mesmo cartão com `Envelope estado="lacrada"`;
    - um `<h3 id="carta-trancada-titulo">{aviso.titulo}</h3>` e um `<p>` com `aviso.texto`;
    - um único `<Button>` "Tá bom", que fecha o diálogo.
  - O `aria-labelledby` aponta para `carta-trancada-titulo` nesse caso.
- **`CapituloNatal`:**
  - `hoje = useHoje()`;
  - `trava = hoje ? travaDasCartas(bloqueio, ultimaCarta, hoje) : null`;
  - `aviso = trava && bloqueio ? avisoDaTrava(trava, bloqueio.intervaloDias) : null`;
  - repassa `trava` para a grade e `aviso` para o `DialogoCarta`.
- **`app/page.tsx`:**
  - passe `bloqueio={c.estante.bloqueio}`;
  - perto dos avisos de exemplo, quando `c.estante?.bloqueio` existir, rode `console.info(\`Cartas: a primeira abre em ${formatarDataLonga(primeiraAbertura(c.estante.bloqueio))}.\`)`.
- **`content/conteudo.json`:** acrescente `"bloqueio": { "inicio": "2026-12-18", "intervaloDias": 7 }` depois de `"cartao"`, dentro de `estante`. Faça uma edição pontual, mantendo a vírgula e a indentação de 4 espaços.

- [ ] **Passo 4: Rodar e confirmar que passa**

Rode o mesmo comando do Passo 2. Resultado esperado: PASSA, incluindo todos os testes antigos.

---

### Task 4: Verificação completa

**Arquivos:** nenhum novo. Corrija o que aparecer.

- [ ] **Passo 1: Suíte, tipos e lint**

Rode `npx vitest run --maxWorkers=2 && npm run typecheck && npm run lint`.
Resultado esperado: todos os testes passam, sem erros de tipo e com 0 avisos de lint.

- [ ] **Passo 2: Build de verificação**

Rode `NEXT_DIST_DIR=.next/verificacao npm run build`.
Resultado esperado: o build conclui, e o log mostra `Cartas: a primeira abre em 25 de dezembro de 2026.`

- [ ] **Passo 3: Conferir no navegador (porta 3100)**

Rode `NEXT_DIST_DIR=.next/verificacao npm run start -- -p 3100`, em segundo plano, e guarde o PID.
Depois tire screenshots com Playwright, em 390 px e no desktop, com o relógio de hoje (antes de 25/12). Confira:
- a linha "A próxima carta abre em 25 de dezembro (daqui a N dias).";
- o cadeado nos envelopes;
- o aviso ao tocar num envelope, no modo dia e no modo noite.

- [ ] **Passo 4: Encerrar**

Pare só o PID iniciado no Passo 3. Não faça commit: relate o resultado ao Thauã.
