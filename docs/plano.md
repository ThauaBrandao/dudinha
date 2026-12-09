# Nossa História — Plano de implementação

> **Para agentes:** execute com superpowers:executing-plans (escolhido: execução nativa, tarefa por tarefa, commit ao fim de cada uma). Passos com `- [ ]`.

**Objetivo:** single page narrativa, mobile-first e instalável, que conta a história do casal a partir de um único `content/conteudo.json`.

**Arquitetura:** `app/page.tsx` (server) valida o conteúdo com Zod no build, resolve as fotos pelo manifesto gerado e passa props para seções client. Lógica pura fica em `lib/` com testes Vitest; efeitos pesados (mapa, lightbox, confete) entram por import dinâmico.

**Stack:** Next.js 15.5, React 19, TypeScript, Tailwind v4, Motion 12, Lenis, Howler, Embla, yet-another-react-lightbox, react-leaflet, canvas-confetti, Zod 4, sharp, Vitest, Testing Library, Playwright.

**Spec:** [site-amor-especificacao.md](../site-amor-especificacao.md) + [design](superpowers/specs/2026-12-09-nossa-historia-design.md)

## Restrições globais

- Idioma pt-BR; tom carinhoso, nunca brega; sem erros de português.
- Mobile-first: 360×640, 390×844, 430×932 sem rolagem horizontal.
- Alvos de toque ≥ 44×44 px; foco visível; `alt` em toda imagem; contraste AA (4,5:1).
- Animar só `transform`/`opacity`; `whileInView` com `once: true`; stagger 60–100 ms.
- Tokens: `--ease-out-soft: cubic-bezier(0.22,1,0.36,1)`, `--ease-in-out: cubic-bezier(0.65,0,0.35,1)`, spring `{ stiffness: 120, damping: 18 }`.
- `prefers-reduced-motion`: sem parallax, partículas, Ken Burns, giro do vinil; fades simples.
- Toda animação longa tem "pular".
- Música só depois de um gesto.
- Conteúdo pessoal só em `content/conteudo.json`, `fotos-originais/`, `public/audio/`.
- Lighthouse mobile ≥ 90 em Performance, Acessibilidade e Boas práticas.

## Review Focus

1. **`localStorage` indisponível** (aba anônima do Safari, navegador interno do WhatsApp): tudo funciona, nada persiste. → teste em `tests/unit/storage.test.ts`.
2. **Foto ausente** (nome no JSON sem arquivo, manifesto vazio): cartão placeholder, sem quebrar build nem página. → `tests/unit/fotos.test.ts`.
3. **Início no dia 31** e meses curtos / data futura: contador e mesversário corretos, nunca negativos. → `tests/unit/contador.test.ts`.
4. **Música faltando ou com erro**: o presente abre igual e o player mostra "música indisponível". → `tests/e2e/fluxo.spec.ts` (sem arquivo de áudio no exemplo).
5. **Listas vazias** (0 motivos, 0 cupons...): a seção some e some do sumário. → `tests/unit/secoes.test.ts`.

---

## Fase 1 — Fundação

### Tarefa 1: Setup do projeto
**Arquivos:** `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.prettierrc`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `tests/unit/smoke.test.ts`
- [ ] Instalar Next 15.5, React 19, Tailwind v4 (`@tailwindcss/postcss`), Vitest + jsdom + Testing Library, Playwright, ESLint (`eslint-config-next`), Prettier.
- [ ] `next.config.ts`: `images.formats = ['image/avif','image/webp']`, header `X-Robots-Tag: noindex, nofollow`.
- [ ] `.gitignore` inclui `fotos-originais/`, `.next/`, `node_modules/`, `test-results/`, `playwright-report/`.
- [ ] Teste smoke `expect(1+1).toBe(2)`; rodar `npm test` → PASS; `npm run build` → sucesso.
- [ ] Commit `chore: setup Next.js + Tailwind + Vitest + Playwright`.

### Tarefa 2: Design system e componentes base
**Arquivos:** `docs/design-system.md`, `app/globals.css` (tokens `@theme`), `app/fonts.ts` (Fraunces, DM Sans, Caveat via `next/font`), `lib/cn.ts`, `components/ui/{button,card,section,handwritten-text}.tsx`, `components/effects/{grain-overlay,blobs}.tsx`
- [ ] Tokens de cor da seção 8 + modo noite (`.night` no `<html>`), raios 16–24 px, sombras quentes, escala fluida `clamp()`.
- [ ] `Button` com variantes `primary | soft | ghost`, tamanhos com altura mínima 44 px. `Section({ id, titulo, subtitulo, numero, children })` renderiza `<section id aria-labelledby>`.
- [ ] Commit `feat: design system e componentes base`.

### Tarefa 3: Schema Zod e loader do conteúdo (TDD)
**Arquivos:** `content/schema.ts`, `content/carregar.ts`, `content/conteudo.json`, `content/index.ts`, `tests/unit/conteudo.test.ts`, `tests/unit/secoes.test.ts`
**Produz:** `type Conteudo`, `carregarConteudo(raw: unknown): Conteudo` (lança `ErroConteudo` com lista `caminho: mensagem`), `conteudo` (já validado), `secoesAtivas(c: Conteudo): SecaoId[]`.
- [ ] Testes: exemplo válido passa; sem `casal.ela` → mensagem contém `casal.ela`; `quiz[0].correta` fora das opções → erro em `quiz.0.correta`; `inicioNamoro` inválido → erro; `sonhos` aceita string e objeto (string vira `{ texto, realizado: false }`); `secoesAtivas` omite `motivos` quando vazio e `pedido` quando `ativo: false`.
- [ ] Implementar; `npm test` → PASS. Commit `feat: schema do conteúdo com Zod`.

### Tarefa 4: Script de fotos e resolvedor (TDD no resolvedor)
**Arquivos:** `scripts/otimizar-fotos.ts`, `lib/fotos.ts`, `content/fotos.gerado.json`, `tests/unit/fotos.test.ts`
**Produz:** `type FotoInfo = { src; width; height; blurDataURL }`, `chaveFoto(caminho: string): string` (`/fotos/Capa.JPG` → `capa`), `resolverFoto(caminho, manifesto): FotoInfo | null`.
- [ ] Testes: chave ignora pasta, extensão e caixa; foto ausente → `null`; manifesto vazio → `null`.
- [ ] Script: `fotos-originais/*.{jpg,jpeg,png,heic,webp}` → `.rotate()` + resize 1920 (inside, sem ampliar) + `webp({ quality: 80 })` sem metadados → `public/fotos/<chave>.webp`; blur 16 px base64; grava manifesto. `npm run fotos`.
- [ ] Commit `feat: pipeline de fotos sem EXIF com blur`.

### Tarefa 5: Smooth scroll e Reveal
**Arquivos:** `components/effects/smooth-scroll.tsx`, `components/effects/reveal.tsx`, `lib/scroll.ts`
**Produz:** `<SmoothScroll>` (Lenis, desligado em reduced motion), `rolarPara(alvo: string | number)`, `<Reveal delay? y?>`.
- [ ] Commit `feat: smooth scroll e Reveal`.

## Fase 2 — MVP

### Tarefa 6: GiftGate + MusicPlayer
**Arquivos:** `lib/hash.ts`, `lib/storage.ts`, `scripts/hash-senha.ts`, `components/audio/audio-provider.tsx`, `components/audio/music-player.tsx`, `components/sections/gift-gate.tsx`, `components/effects/floating-hearts.tsx`, `tests/unit/{hash,storage}.test.ts`
**Produz:** `sha256Hex(s): string`, `normalizarResposta(s): string`, `conferirResposta(resposta, hash): boolean`, `lerJSON<T>(chave, padrao): T`, `gravarJSON(chave, valor): boolean`, `useAudio(): { tocar(): void; pausar(); alternar(); volume; setVolume(v); fadePara(v, ms); tocando; status: 'ocioso'|'carregando'|'pronto'|'erro'; volumeControlavel }`.
- [ ] Testes: `sha256Hex('abc')` = `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`; `normalizarResposta(' 12/03/2023 ')` = `12032023`; `'Ação'` → `acao`; storage com `localStorage` lançando erro → devolve padrão e `gravarJSON` → `false`; JSON corrompido → padrão.
- [ ] Gate: caixa SVG, tampa abre com spring, reveal circular (`clip-path` circle), libera áudio no mesmo toque, grava `nh:aberto`.
- [ ] Commit `feat: portão do presente e player de música`.

### Tarefa 7: HeroCounter (TDD primeiro)
**Arquivos:** `lib/contador.ts`, `lib/datas.ts`, `components/sections/hero-counter.tsx`, `components/ui/flip-digit.tsx`, `tests/unit/{contador,datas}.test.ts`
**Produz:** `relogioSP(d: Date): Relogio`, `diferenca(inicio: Date, agora: Date): Partes` (`anos, meses, dias, horas, minutos, segundos`), `totalDias`, `curiosidades(inicio, agora): { dias; batidas; finsDeSemana; luasCheias }`, `formatarDataLonga('2023-03-12')` → `12 de março de 2023`.
- [ ] Testes: início `2023-03-12T20:30:00-03:00`, agora `2024-03-12T20:30:00-03:00` → 1 ano exato; bissexto `2024-02-29` → em `2025-02-28T23:59:59-03:00` ainda 0 anos; início dia 31 jan, agora 29 fev → 0 anos 1 mês (mesversário no último dia); agora antes do início → tudo 0; virada de mês às 23:59:59 SP; data com fuso UTC não muda o dia em SP.
- [ ] Componente: Ken Burns, título manuscrito, dígitos com slide, curiosidades, indicador "role".
- [ ] Commit `feat: capa com contador ao vivo`.

### Tarefa 8: Timeline
**Arquivos:** `components/sections/timeline.tsx`, `components/ui/photo.tsx` (next/image ou placeholder), `components/ui/lightbox.tsx` (dinâmico)
- [ ] Linha desenhada por `useScroll` + `scaleY`; coração acompanha; marcos alternados no desktop; toque abre lightbox.
- [ ] Commit `feat: linha do tempo`.

### Tarefa 9: PolaroidGallery
**Arquivos:** `lib/aleatorio.ts` (`rotacaoPolaroid(i): number` determinística em [-6, 6]), `components/sections/polaroid-gallery.tsx`, `tests/unit/aleatorio.test.ts`
- [ ] Teste: mesma entrada → mesma saída; faixa [-6, 6].
- [ ] Desktop: masonry + drag; mobile: Embla; lightbox com zoom, legenda e data.
- [ ] Commit `feat: galeria de polaroids`.

### Tarefa 10: ReasonsDeck
**Arquivos:** `components/sections/reasons-deck.tsx`, `lib/confete.ts` (`chuvaDeCoracoes()`, import dinâmico do canvas-confetti)
- [ ] Flip 3D, swipe ou toque, "Motivo 7 de 50", final com confete e "E ainda faltam infinitos motivos ♾️".
- [ ] Commit `feat: baralho de motivos`.

### Tarefa 11: LoveLetter
**Arquivos:** `lib/digitacao.ts` (`useDigitacao(texto, { ativo, cps })`), `components/sections/love-letter.tsx`, `tests/unit/digitacao.test.tsx`
- [ ] Teste: com timers falsos o texto cresce; `pular()` mostra tudo; reduced motion mostra tudo de cara.
- [ ] Envelope, selo que quebra, aba 3D, carta sobe; texto completo para leitor de tela.
- [ ] Commit `feat: carta com envelope animado`.

### Tarefa 12: Finale
**Arquivos:** `lib/estrelas.ts` (`pontosCoracao(n, cx, cy, escala)`), `components/sections/finale.tsx`, `tests/unit/estrelas.test.ts`
- [ ] Teste: `n` pontos, todos finitos, simétricos em x.
- [ ] Commit `feat: encerramento com céu de estrelas`.

### Tarefa 13: Navegação
**Arquivos:** `components/nav/{section-dots,mobile-bar,chapters-sheet}.tsx`, `lib/secoes.ts` (metadados: id, rótulo, ícone)
- [ ] Pontos laterais no desktop, barra inferior + sumário no mobile, seção ativa via IntersectionObserver.
- [ ] Commit `feat: navegação entre capítulos`.

### Tarefa 14: Verificação do MVP
- [ ] `npm run lint && npm test && npm run build` sem erros; Lighthouse mobile ≥ 90.

## Fase 3 — v2

### Tarefa 15: LoveMap — `components/sections/love-map.tsx` (dinâmico, `ssr:false`), tiles CARTO Positron, marcadores coração, polyline pontilhada animada, "Ver todos" (`fitBounds`).
### Tarefa 16: CoupleQuiz (TDD) — `lib/quiz.ts`: `estadoInicial(total)`, `quizReducer(estado, acao)` com ações `responder(indice, correta)`, `proxima`, `reiniciar`; acerto só conta na 1ª tentativa; `mensagemResultado(acertos, total)`. Testes cobrem acerto, erro e retry, fim, reinício.
### Tarefa 17: LoveCoupons (TDD) — `lib/cupons.ts`: `idCupom(titulo, i)`, `resgatar(mapa, id, data)`, `linkWhatsApp(numero, cupom)` (texto com `encodeURIComponent`). Raspadinha em canvas com "revelar" acessível por botão.
### Tarefa 18: DreamsList — caderno, checkbox SVG desenhado, risco animado.
### Tarefa 19: SpecialQuestion — `lib/fuga.ts` `posicaoFuga(...)` sempre dentro dos limites (TDD); "Sim" cresce; confete + `fadePara(1)`.
### Tarefa 20: Easter eggs + modo noite — `lib/datas-especiais.ts` (`mesversario(inicio, agora)`, `ehAniversario(mmdd, agora)`, TDD); 5 toques no nome; "teamo" no teclado; banner; tema festa; toggle lua/sol sem flash.

Cada tarefa da fase 3: testes (quando há lógica) → implementação → `npm test` → commit `feat: <seção>`.

## Fase 4 — Entrega

### Tarefa 21: PWA + Open Graph + noindex + middleware — `app/manifest.ts`, `scripts/gerar-icones.ts` → `public/icons/*`, `app/opengraph-image.tsx` (sem fotos), `app/robots.ts`, `middleware.ts` (Basic Auth só com `SITE_PASSWORD`).
### Tarefa 22: E2E Playwright — projetos Pixel 7 e iPhone 13 (Chromium): abre o presente com senha de exemplo, contador visível, navega pelo sumário, vira um motivo, abre a carta e pula a digitação, sem rolagem horizontal em 360 px.
### Tarefa 23: Code review (superpowers:requesting-code-review) + correções.
### Tarefa 24: README com como editar conteúdo, gerar senha, otimizar fotos e publicar na Vercel. (Deploy em si depende da conta do usuário.)
