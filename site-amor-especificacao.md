# 💌 Projeto: "Nossa História" — Site/App Romântico Personalizado

> Documento de especificação para desenvolvimento com Claude Code.
> Use junto com as skills **Superpowers** (fluxo de desenvolvimento) e **UI/UX** (design).
> Tudo entre `{{CHAVES}}` deve ser substituído pelos dados reais do casal.

---

## 0. Instruções para o agente (leia primeiro)

Você vai construir um site/app romântico, moderno e cheio de animações, como presente de {{SEU_NOME}} para {{NOME_DELA}}. A pessoa vai abrir principalmente **no celular**, a partir de um link enviado por WhatsApp. Ela precisa sentir que **cada detalhe foi feito para ela**.

### Fluxo obrigatório com a skill Superpowers

Siga o fluxo da skill Superpowers nesta ordem e **não pule etapas**:

1. **Brainstorming** (`superpowers:brainstorming`): leia este documento inteiro, faça no máximo 5 perguntas sobre o que estiver ambíguo e confirme o escopo do MVP antes de escrever código.
2. **Plano** (`superpowers:writing-plans`): gere um plano em `docs/plano.md` com tarefas pequenas (2–5 min cada), na ordem da seção 11 deste documento.
3. **Ambiente isolado** (`superpowers:using-git-worktrees`): trabalhe numa branch `feat/nossa-historia`.
4. **Execução** (`superpowers:executing-plans` ou `superpowers:subagent-driven-development`): implemente tarefa por tarefa e faça um commit ao final de cada uma.
5. **TDD** (`superpowers:test-driven-development`): escreva os testes antes do código da lógica (contador, quiz, cupons, parsing do `conteudo.json`).
6. **Debug** (`superpowers:systematic-debugging`): quando algo quebrar, ache a causa raiz antes de corrigir.
7. **Verificação** (`superpowers:verification-before-completion`): rode build, testes e Lighthouse antes de dizer que terminou.
8. **Revisão** (`superpowers:requesting-code-review`): faça a revisão final antes do deploy.

### Uso obrigatório da skill de UI/UX

Antes de codar qualquer tela, use a skill de UI/UX (por exemplo `ui-ux-pro-max` ou `frontend-design`) para:

- Gerar o **design system** (paleta, tipografia, espaçamentos, raios, sombras, tokens de animação) e salvar em `docs/design-system.md`.
- Validar cada seção contra o checklist da seção 9 (acessibilidade, contraste, toque e performance).
- Evitar visual "genérico de template". O site precisa ter uma identidade própria, delicada e memorável.

---

## 1. Visão geral

| Item | Definição |
|---|---|
| Nome do projeto | Nossa História |
| Público | Uma pessoa só: {{NOME_DELA}} 💗 |
| Plataforma | Web app responsivo, mobile-first, instalável (PWA) |
| Sensação desejada | Emoção, nostalgia, surpresa, delicadeza e um toque de diversão |
| Idioma | Português do Brasil |
| Tom dos textos | Carinhoso, íntimo e leve. Nunca brega demais |

### Objetivo

Reunir num só lugar a história do casal: fotos, datas, memórias, uma carta, brincadeiras e surpresas. A experiência deve ser **narrativa**, como um livro que ela vai folheando ao rolar a página.

---

## 2. Stack técnica

| Camada | Tecnologia | Motivo |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | SSG, otimização de imagens e deploy fácil |
| Estilo | **Tailwind CSS v4** + CSS variables (tokens) | Rapidez e consistência |
| Componentes | **shadcn/ui** (base) | Acessíveis e customizáveis |
| Animações | **Motion (Framer Motion)** | Animações de entrada, gestos e layout |
| Scroll | **Lenis** (smooth scroll) + **GSAP ScrollTrigger** (seções cinematográficas) | Narrativa ao rolar |
| Efeitos | **canvas-confetti**, **tsParticles** (corações flutuando) | Momentos de celebração |
| Mapa | **react-leaflet** + tiles do OpenStreetMap/CARTO (tema claro e suave) | Mapa dos nossos lugares, sem chave de API |
| Carrossel/galeria | **Embla Carousel** + **yet-another-react-lightbox** | Galeria fluida com zoom |
| Áudio | **Howler.js** | Trilha sonora com controle |
| Fontes | `next/font`, ver seção 8 | Performance |
| Testes | **Vitest** + **Testing Library** + **Playwright** (e2e mobile) | TDD |
| Deploy | **Vercel** | Grátis e com link compartilhável |

> Se o agente sugerir alternativas, justifique-as na etapa de brainstorming antes de trocar.

---

## 3. Conteúdo editável (uma fonte só)

**Todo o conteúdo pessoal fica num único arquivo**, para que {{SEU_NOME}} edite sem mexer em código.

`/content/conteudo.json` (validado com **Zod** no build; erro claro se faltar campo):

```json
{
  "casal": {
    "ele": "{{SEU_NOME}}",
    "ela": "{{NOME_DELA}}",
    "apelidoDela": "{{APELIDO_CARINHOSO}}",
    "inicioNamoro": "{{AAAA-MM-DD}}T{{HH:MM}}:00-03:00",
    "fotoCapa": "/fotos/capa.jpg"
  },
  "senha": {
    "ativa": true,
    "pergunta": "Qual a data do nosso primeiro beijo? (DDMMAAAA)",
    "respostaHash": "{{SHA256_DA_RESPOSTA}}"
  },
  "musica": { "arquivo": "/audio/nossa-musica.mp3", "titulo": "{{NOME_DA_MUSICA}}" },
  "linhaDoTempo": [
    { "data": "{{AAAA-MM-DD}}", "titulo": "O dia em que te conheci", "texto": "...", "foto": "/fotos/conheci.jpg", "local": "..." }
  ],
  "galeria": [
    { "foto": "/fotos/g01.jpg", "legenda": "...", "data": "{{AAAA-MM-DD}}" }
  ],
  "motivos": ["Seu sorriso de manhã", "..."],
  "lugares": [
    { "nome": "Onde nos conhecemos", "lat": -23.55, "lng": -46.63, "foto": "/fotos/l01.jpg", "memoria": "..." }
  ],
  "quiz": [
    { "pergunta": "Onde foi nosso primeiro encontro?", "opcoes": ["A", "B", "C"], "correta": 1, "reacao": "Você lembrou! 🥹" }
  ],
  "cupons": [
    { "titulo": "Vale uma massagem", "emoji": "💆‍♀️", "descricao": "...", "validade": "sem validade" }
  ],
  "sonhos": ["Conhecer a Itália juntos", "..."],
  "carta": "Texto longo da carta, com quebras de parágrafo.\n\n...",
  "pedido": { "ativo": false, "pergunta": "Quer casar comigo?" }
}
```

### Fotos

- Pasta: `/public/fotos/`. O agente deve criar um **script `scripts/otimizar-fotos.ts`** (com `sharp`) que:
  - converte para **WebP/AVIF**, máx. 1920 px no maior lado, qualidade ~80;
  - gera um **blur placeholder** (base64) para cada foto;
  - **remove os metadados EXIF** (localização GPS!) por privacidade.
- Usar sempre `next/image` com `placeholder="blur"` e `sizes` corretos.
- Enquanto não houver fotos reais, usar placeholders neutros com gradiente e coração, **nunca** fotos de banco de pessoas.

---

## 4. Mapa do site (seções, na ordem da rolagem)

O site é uma **single page narrativa**, com navegação por pontos laterais (desktop) ou barra inferior (mobile). Cada seção tem uma âncora.

| # | Seção | Componente | Prioridade |
|---|---|---|---|
| 0 | Tela de senha / "Abra seu presente" | `GiftGate` | MVP |
| 1 | Capa + contador ao vivo | `HeroCounter` | MVP |
| 2 | Linha do tempo da nossa história | `Timeline` | MVP |
| 3 | Galeria de memórias (polaroids) | `PolaroidGallery` | MVP |
| 4 | Motivos pelos quais eu te amo | `ReasonsDeck` | MVP |
| 5 | Mapa dos nossos lugares | `LoveMap` | v2 |
| 6 | Quiz do casal | `CoupleQuiz` | v2 |
| 7 | Cupons de amor | `LoveCoupons` | v2 |
| 8 | Nossos sonhos / bucket list | `DreamsList` | v2 |
| 9 | Carta (envelope animado) | `LoveLetter` | MVP |
| 10 | Pedido especial (opcional) | `SpecialQuestion` | v2 (flag) |
| 11 | Encerramento | `Finale` | MVP |
| — | Player de música flutuante | `MusicPlayer` | MVP |

---

## 5. Especificação de cada seção

### 0. `GiftGate`: tela de entrada
- Fundo com gradiente animado suave e corações flutuando (tsParticles, baixa densidade).
- Uma **caixa de presente** em SVG animada; ao tocar, a tampa abre com mola (spring) e a tela faz um *reveal* circular para a capa.
- Se `senha.ativa`, pede a resposta da pergunta antes de abrir. Comparar via SHA-256 no cliente. Isso não é segurança real, é só charme e alguma privacidade.
- O toque de abertura **libera o áudio**, já que os navegadores bloqueiam autoplay: a música começa em fade-in.
- Guardar em `localStorage` que ela já abriu, envolvido em try/catch.

### 1. `HeroCounter`: capa + contador
- Foto de capa em tela cheia com leve **Ken Burns** (zoom lento) e overlay em gradiente.
- Título manuscrito: "{{NOME_DELA}} & {{SEU_NOME}}".
- Contador **ao vivo**: anos, meses, dias, horas, minutos e segundos desde `inicioNamoro`. Cada dígito troca com animação de *flip* ou *slide*.
- Abaixo: "São {{N}} dias te amando 💗" e curiosidades calculadas, como "≈ {{N}} batidas do meu coração por você" e "{{N}} fins de semana juntos".
- Indicador "role para baixo" animado.
- **Lógica do contador com testes** (TDD): anos bissextos, fuso de São Paulo, virada de mês.

### 2. `Timeline`: nossa história
- Linha vertical que **vai se desenhando** conforme a rolagem (SVG `stroke-dashoffset` + ScrollTrigger).
- Cada marco entra alternando esquerda e direita no desktop, empilhado no mobile, com foto, data formatada ("12 de março de 2023"), título e texto.
- Um pequeno coração percorre a linha acompanhando o scroll.
- Tocar no marco abre a foto em lightbox.

### 3. `PolaroidGallery`: memórias
- Fotos em estilo **polaroid** com leve rotação aleatória (determinística por índice), sombra e fita adesiva decorativa.
- Layout masonry; ao entrar na tela, as fotos "caem" na mesa com stagger.
- Arrastar (drag) as polaroids no desktop; no mobile, carrossel com swipe (Embla).
- Lightbox com zoom, legenda e data.

### 4. `ReasonsDeck`: motivos pelos quais eu te amo
- Um **baralho de cartas**: ela toca ou faz swipe e uma carta vira (flip 3D) revelando um motivo.
- Contador "Motivo 7 de 50".
- Ao terminar: confete de corações e a mensagem "E ainda faltam infinitos motivos ♾️".

### 5. `LoveMap`: nossos lugares
- Mapa com tema claro e suave; marcadores em forma de coração.
- Ao tocar: card com foto, nome e memória.
- Uma linha pontilhada animada liga os lugares em ordem cronológica.
- Botão "Ver todos" ajusta o zoom para mostrar todos os pontos.

### 6. `CoupleQuiz`: quiz do casal
- Uma pergunta por vez, com barra de progresso.
- Resposta certa: a opção pulsa em verde-rosado e aparece a `reacao`. Resposta errada: um leve *shake* e "Hmm, tenta de novo 😏".
- Resultado final com mensagem personalizada pela pontuação e confete.
- Lógica de pontuação testada.

### 7. `LoveCoupons`: cupons de amor
- Cupons com borda picotada (CSS mask) e emoji grande.
- Botão "Resgatar": o cupom é **raspado** (efeito raspadinha em canvas) ou rasgado, e fica marcado como "Resgatado em {{data}}" (salvo em localStorage).
- Botão opcional "Avisar ele no WhatsApp" que abre `https://wa.me/{{SEU_NUMERO}}?text=...` com a mensagem do cupom.

### 8. `DreamsList`: nossos sonhos
- Lista em estilo "caderno" com checkboxes desenhados à mão (SVG).
- Itens já realizados aparecem riscados com animação de caneta.

### 9. `LoveLetter`: a carta
- Um **envelope** fechado com selo de cera em forma de coração.
- Ao tocar: o selo quebra, a aba abre (3D), a carta sobe e se expande.
- O texto aparece com efeito de **digitação** suave, sem som. Há um botão "mostrar tudo" para quem não quiser esperar.
- Papel com textura sutil e fonte manuscrita para a assinatura.

### 10. `SpecialQuestion`: pedido (opcional, ativado por flag)
- Pergunta grande e centralizada.
- Botão **"Sim"** que cresce a cada tentativa de recusa e botão **"Não"** que foge do dedo ou do mouse (com limites da tela respeitados).
- Ao "Sim": explosão de confete, corações e a música sobe de volume.

### 11. `Finale`: encerramento
- Céu noturno com estrelas (canvas). As estrelas formam um coração aos poucos.
- Frase final: "Essa é só a primeira página. Te amo, {{APELIDO}}."
- Botão "Ver de novo desde o início" (scroll suave ao topo).

### `MusicPlayer` (global)
- Botão flutuante com um disco de vinil girando enquanto toca.
- Play/pause, volume e nome da música. Respeitar `prefers-reduced-motion`: o disco para de girar.

---

## 6. Easter eggs (surpresas escondidas)
- Tocar 5× no nome dela na capa faz chover corações.
- Digitar "teamo" no teclado (desktop) mostra uma mensagem secreta.
- Na data de aniversário de namoro (mês a mês), aparece um banner especial: "Feliz {{N}} meses! 🎉".
- Aniversário dela: tema de festa automático.

---

## 7. Animações: diretrizes

| Token | Valor | Uso |
|---|---|---|
| `--ease-out-soft` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entradas |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Transições de seção |
| `spring-suave` | `{ stiffness: 120, damping: 18 }` | Cartas, envelope, presente |
| Duração micro | 150–250 ms | Botões, hovers |
| Duração média | 400–700 ms | Entradas de elementos |
| Duração cinematográfica | 1–2 s | Reveal inicial, carta |

Regras:
- Animar só `transform` e `opacity` (performance).
- Entradas ao rolar com `whileInView` e `once: true`, stagger de 60–100 ms.
- **`prefers-reduced-motion`**: desligar parallax, partículas e Ken Burns, e trocar por fades simples.
- Nunca bloquear a leitura: toda animação longa precisa ter um botão de "pular".
- Alvo: **60 fps em celular intermediário**.

---

## 8. Design system (base para a skill de UI/UX refinar)

### Direção visual
**"Romântico editorial moderno"**: elegante como uma revista, delicado como um álbum de fotos e com pequenos toques artesanais (fita adesiva, papel, caligrafia). Evitar o clichê "vermelho e rosa-chiclete".

### Paleta (proposta inicial)
| Token | Cor | Uso |
|---|---|---|
| `--rose-50` | `#FFF5F7` | Fundo principal |
| `--blush-200` | `#F9D5DD` | Superfícies, cards |
| `--rose-500` | `#E0607E` | Cor de destaque, CTAs |
| `--wine-800` | `#6B1F3A` | Títulos, texto forte |
| `--cream-100` | `#FBF6EE` | Papel da carta, polaroids |
| `--gold-400` | `#D4A657` | Detalhes, selos, estrelas |
| `--ink-900` | `#2A1B22` | Texto corrido |
| `--night-950` | `#140B1A` | Fundo do encerramento (modo noite) |

- Contraste mínimo **WCAG AA** (4,5:1 para texto).
- Ter um **modo noite** opcional (toggle com lua/sol).

### Tipografia
| Papel | Fonte | Observação |
|---|---|---|
| Títulos | **Fraunces** ou **Playfair Display** | Serifada elegante |
| Texto | **Inter** ou **DM Sans** | Legível no celular |
| Manuscrito | **Caveat** ou **Dancing Script** | Assinaturas, legendas, pequenos toques |

Escala fluida com `clamp()`. Texto corrido com no mínimo 16 px no mobile.

### Elementos de identidade
- Grão/ruído sutil sobre o fundo (textura de papel).
- Formas orgânicas (blobs) desfocadas em movimento lento no fundo.
- Ícones: **Lucide** + alguns SVGs desenhados à mão (coração, estrela, envelope).
- Bordas arredondadas generosas (`16–24px`) e sombras suaves e quentes.

---

## 9. Checklist de UX/UI (validar com a skill)

- [ ] Mobile-first: testar em 360×640, 390×844 e 430×932.
- [ ] Áreas de toque ≥ 44×44 px.
- [ ] Todas as imagens com `alt` descritivo.
- [ ] Navegação por teclado e foco visível.
- [ ] Contraste AA verificado.
- [ ] `prefers-reduced-motion` respeitado.
- [ ] Nenhum layout shift visível (CLS < 0,1).
- [ ] Primeira tela carregada em < 2,5 s em 4G (LCP).
- [ ] Música nunca toca sem um gesto da usuária.
- [ ] Toda interação tem feedback visual (e haptic com `navigator.vibrate` quando houver).
- [ ] Estados vazios e erros tratados (foto faltando, JSON inválido).
- [ ] Textos revisados: sem erros de português.

---

## 10. PWA, compartilhamento e privacidade

- **PWA**: `manifest.webmanifest` com ícone de coração e nome "Nossa História"; ela pode "instalar" na tela inicial.
- **Open Graph**: imagem de prévia bonita para o link no WhatsApp ("Tenho uma surpresa pra você 💌"), **sem fotos íntimas na prévia**.
- `robots: noindex, nofollow` para o site não aparecer no Google.
- Fotos sem EXIF (seção 3).
- Senha de entrada opcional (seção 5.0). Para privacidade real, usar a **proteção por senha da Vercel** ou um middleware com senha em variável de ambiente.

---

## 11. Ordem de implementação (base para o plano da Superpowers)

**Fase 1: Fundação**
1. Setup Next.js + TS + Tailwind + shadcn + ESLint/Prettier + Vitest + Playwright.
2. Design system: tokens, fontes, componentes base (`Button`, `Card`, `Section`, `HandwrittenText`).
3. Schema Zod + loader do `conteudo.json` (com testes).
4. Script de otimização de fotos.
5. Smooth scroll (Lenis) + componente `Reveal` reutilizável.

**Fase 2: MVP**
6. `GiftGate` + `MusicPlayer`.
7. `HeroCounter` (lógica com TDD primeiro).
8. `Timeline`.
9. `PolaroidGallery` + lightbox.
10. `ReasonsDeck`.
11. `LoveLetter`.
12. `Finale`.
13. Navegação entre seções.
14. ✅ Verificação: build, testes, Lighthouse mobile ≥ 90 em Performance e Acessibilidade.

**Fase 3: v2**
15. `LoveMap`.
16. `CoupleQuiz` (TDD).
17. `LoveCoupons` (raspadinha + localStorage).
18. `DreamsList`.
19. `SpecialQuestion` (flag).
20. Easter eggs + modo noite.

**Fase 4: Entrega**
21. PWA + Open Graph + noindex.
22. Testes e2e no Playwright (fluxo completo no mobile).
23. Code review (Superpowers) + correções.
24. Deploy na Vercel + teste real no celular.

---

## 12. Estrutura de pastas

```
nossa-historia/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── sections/      # HeroCounter, Timeline, PolaroidGallery, ...
│   ├── ui/            # shadcn + componentes base
│   └── effects/       # Hearts, Confetti, Stars, Reveal, GrainOverlay
├── content/
│   ├── conteudo.json
│   └── schema.ts
├── lib/               # contador, quiz, storage, hash
├── public/
│   ├── fotos/
│   ├── audio/
│   └── icons/
├── scripts/
│   └── otimizar-fotos.ts
├── tests/             # unitários e e2e
└── docs/
    ├── plano.md
    └── design-system.md
```

---

## 13. Critérios de aceite

- [ ] Abre no celular, o presente se abre com animação e a música começa.
- [ ] O contador está correto ao segundo e no fuso de São Paulo.
- [ ] Todas as seções do MVP funcionam e animam suavemente.
- [ ] As fotos reais aparecem otimizadas, com blur, sem EXIF.
- [ ] Trocar qualquer texto ou foto exige editar **só** o `conteudo.json` ou a pasta `fotos/`.
- [ ] Lighthouse mobile ≥ 90 (Performance, Acessibilidade, Boas práticas).
- [ ] Todos os testes passam.
- [ ] O link na Vercel abre com uma prévia bonita no WhatsApp.
- [ ] **Ela chora (de alegria).** 🥹💗

---

## 14. O que {{SEU_NOME}} precisa preparar

1. Nome, apelido e data/hora de início do namoro.
2. 15–40 fotos de vocês (capa + linha do tempo + galeria + lugares).
3. 5–10 marcos da história, com data e um parágrafo cada.
4. 20–50 motivos pelos quais você a ama.
5. Os lugares especiais, com endereço ou coordenadas.
6. 5–10 perguntas do quiz.
7. 5–10 cupons.
8. A carta (escreva com o coração; o agente só revisa a ortografia).
9. A música de vocês em MP3, de um arquivo que você tenha.
10. (Opcional) A pergunta e a resposta da tela de senha.
