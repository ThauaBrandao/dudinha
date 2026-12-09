# Design system — Nossa História

Direção: **romântico editorial moderno**. Elegante como revista, delicado como álbum, com toques feitos à mão (fita adesiva, papel, caligrafia). Sem vermelho-paixão nem rosa-chiclete.

Briefing (da spec): produto pessoal, público de uma pessoa, web mobile-first/PWA, emoção principal = ternura com surpresa, stack Next.js + Tailwind v4, AA obrigatório, modo noite, motion rico com `prefers-reduced-motion`.

## Princípios

1. **Ela é a leitora, não a usuária.** Cada tela é uma página de livro: um assunto por vez, muito respiro, texto curto.
2. **Artesanal por cima de editorial.** A grade e a tipografia são rigorosas; a fita, a caligrafia e a leve rotação das fotos quebram a rigidez. Nunca o contrário.
3. **Movimento com intenção.** Algo só se mexe para revelar, responder a um toque ou marcar um momento. Tudo pode ser pulado.

## Cor

### Paleta base (claro)

| Token | Hex | Uso | Contraste |
|---|---|---|---|
| `--rose-50` | `#FFF5F7` | Fundo principal | — |
| `--blush-200` | `#F9D5DD` | Superfícies, chips, cards suaves | wine-800 sobre: 8,3:1 |
| `--rose-500` | `#E0607E` | **Só decorativo**: corações, linha da timeline, foco, estrelas cheias | 3,2:1 em rose-50 (reprova texto) |
| `--rose-600` | `#B83A58` | CTAs (fundo) e texto de destaque | branco sobre: 5,5:1 · sobre rose-50: 5,2:1 |
| `--rose-700` | `#9E2F4C` | Hover/pressed do CTA, links | sobre rose-50: 6,6:1 |
| `--wine-800` | `#6B1F3A` | Títulos, texto forte | sobre rose-50: 10,4:1 |
| `--cream-100` | `#FBF6EE` | Papel da carta, polaroids | ink-900 sobre: 15,3:1 |
| `--gold-400` | `#D4A657` | Selo, estrelas, filetes (decorativo) | — |
| `--gold-600` | `#8A6420` | Texto dourado sobre papel (datas) | sobre cream: 5,0:1 |
| `--ink-900` | `#2A1B22` | Texto corrido | sobre rose-50: 15,4:1 |
| `--muted-600` | `#6E5560` | Texto secundário, legendas | rose-50: 6,3 · cream: 6,2 · blush: 5,0 |
| `--night-950` | `#140B1A` | Fundo do encerramento e do modo noite | — |

### Semânticas

| Papel | Claro | Uso |
|---|---|---|
| `--success` | `#2F7A5B` | Resposta certa no quiz (com halo `--rose-500`, o "verde-rosado") |
| `--warning` | `#8A6420` | Avisos leves |
| `--error` | `#B3261E` | Erro de senha |

### Modo noite (`html.night`)

| Token semântico | Claro | Noite | Contraste noite |
|---|---|---|---|
| `--bg` | rose-50 | `#140B1A` | — |
| `--surface` | `#FFFFFF` | `#22142B` | — |
| `--surface-soft` | blush-200 | `#2E1C38` | — |
| `--paper` | cream-100 | `#F3EADB` (papel continua claro) | — |
| `--text` | ink-900 | `#FBF6EE` | 17,9:1 |
| `--text-strong` | wine-800 | `#F9D5DD` | 13,0:1 em surface |
| `--text-muted` | muted-600 | `#C9B3C0` | 9,8:1 |
| `--accent` | rose-600 | `#F08DA5` | 8,3:1 |
| `--on-accent` | `#FFFFFF` | `#140B1A` | 8,3:1 |

Regras: `rose-500` e `gold-400` nunca carregam texto pequeno. Texto sobre foto sempre com overlay `ink-900` ≥ 55%.

## Tipografia

| Papel | Fonte | Uso |
|---|---|---|
| Display / títulos | **Fraunces** (variável, `opsz` + `SOFT`) | Títulos de capítulo, números do contador |
| Texto | **DM Sans** | Corpo, botões, UI |
| Manuscrito | **Caveat** | Nomes, legendas de polaroid, assinatura, anotações |

Escala fluida (mobile 360 → desktop 1280):

| Token | Tamanho | Altura de linha | Tracking |
|---|---|---|---|
| `--text-hero` | `clamp(2.75rem, 1.6rem + 5.2vw, 5.5rem)` | 1.0 | -0.02em |
| `--text-h1` | `clamp(2rem, 1.4rem + 2.8vw, 3.5rem)` | 1.08 | -0.015em |
| `--text-h2` | `clamp(1.5rem, 1.2rem + 1.4vw, 2.25rem)` | 1.15 | -0.01em |
| `--text-lead` | `clamp(1.125rem, 1rem + 0.5vw, 1.375rem)` | 1.5 | 0 |
| `--text-body` | `1rem` → `1.0625rem` | 1.65 | 0 |
| `--text-small` | `0.875rem` | 1.5 | 0.01em |
| `--text-eyebrow` | `0.75rem`, caixa alta | 1.2 | 0.18em |
| `--text-hand` | `clamp(1.5rem, 1.2rem + 1.2vw, 2.25rem)` (Caveat) | 1.1 | 0 |

Texto corrido nunca abaixo de 16 px. Medida de leitura: 60–68 caracteres (`max-w-[34rem]`).

**Assinatura editorial:** cada capítulo abre com um *eyebrow* numerado em romano ("Capítulo II"), um título em Fraunces e uma frase manuscrita em Caveat inclinada −2°.

## Espaço, grade e forma

- Base 4 px; escala usada: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Seção: `padding-block: clamp(4rem, 3rem + 6vw, 8rem)`; margens laterais 20 px (mobile), 32 px (tablet), conteúdo máx. 1120 px.
- Raios: `--radius-sm 12px`, `--radius-md 16px`, `--radius-lg 24px`, `--radius-pill 999px`. Polaroids: 4 px (papel).
- Sombras quentes (tingidas de vinho):
  - `--shadow-soft: 0 1px 2px rgb(107 31 58 / .06), 0 8px 24px -8px rgb(107 31 58 / .18)`
  - `--shadow-lift: 0 2px 4px rgb(107 31 58 / .08), 0 24px 48px -16px rgb(107 31 58 / .30)`
  - `--shadow-paper: 0 1px 1px rgb(42 27 34 / .08), 0 12px 28px -12px rgb(42 27 34 / .35)`
- Safe areas: barra inferior e player usam `env(safe-area-inset-bottom)`.
- Breakpoints: `sm 640`, `md 768` (troca carrossel → mesa de polaroids, barra → pontos laterais), `lg 1024`.

## Movimento

| Token | Valor | Uso |
|---|---|---|
| `--ease-out-soft` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entradas |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Transições de seção, reveal |
| `springSuave` | `{ stiffness: 120, damping: 18 }` | Cartas, envelope, presente |
| `--dur-micro` | 200 ms | Botões, hover, foco |
| `--dur-medio` | 550 ms | Entradas |
| `--dur-cinema` | 1400 ms | Reveal inicial, carta |
| Stagger | 80 ms | Listas, polaroids |

Entrada padrão (`Reveal`): `opacity 0→1`, `y 24→0`, 550 ms, `--ease-out-soft`, uma vez. Com `prefers-reduced-motion`: só opacidade, 200 ms; sem partículas, Ken Burns, parallax e giro do vinil.

## Identidade

- **Grão de papel**: SVG `feTurbulence` em `body::after`, opacidade 0,05 (0,08 à noite), `pointer-events: none`.
- **Blobs**: 3 manchas (`rose-500`, `gold-400`, `blush-200`) com `blur(60px)`, opacidade 0,35, deriva de 40–60 s. Fixas atrás de tudo; desligadas em reduced motion.
- **Fita adesiva**: retângulo 72×22 px, `gold-400` a 45% com bordas serrilhadas via `clip-path`, rotação ±4°.
- **Ícones**: Lucide, traço 1,75. SVGs feitos à mão: coração (traço irregular), estrela de 4 pontas, envelope, selo de cera.

## Componentes

| Componente | Anatomia | Estados e regras |
|---|---|---|
| `Button` | rótulo + ícone opcional | `primary` (rose-600/branco), `soft` (blush-200/wine-800), `ghost` (transparente/wine-800). Altura mín. 44 px, raio pill. Hover: escurece 1 passo; pressed: `scale(0.97)`; foco: anel 3 px `rose-500` com offset 2 px; desabilitado: 50% de opacidade. Toque dispara `vibrate(10)` quando houver. |
| `Card` | superfície + conteúdo | `surface` com `--shadow-soft`, raio 24 px. |
| `Section` | eyebrow, título, subtítulo manuscrito, corpo | `<section id aria-labelledby>`, ancorada. |
| `HandwrittenText` | texto Caveat | Inclinação −2°; nunca para texto longo. |
| `Photo` | `next/image` com blur, ou placeholder | Placeholder: gradiente blush→cream + coração, `role="img"` com `alt`. |
| `Polaroid` | foto + margem inferior 56 px + legenda manuscrita + fita | Rotação determinística ±6°. |
| `FlipDigit` | dígitos em Fraunces tabular | Troca por slide vertical 300 ms. |
| Barra mobile | progresso + capítulo atual + "Capítulos" | Vidro: `surface` 80% + `backdrop-blur(12px)`. |
| Sumário (`<dialog>`) | lista numerada de capítulos | Fecha com Esc, toque fora ou ao escolher. |
| Player | disco de vinil 56 px + painel | Play/pause, título, volume (oculto no iOS). Estados: ocioso, carregando, tocando, erro ("música indisponível"). |

## Faça / não faça

| Faça | Não faça |
|---|---|
| Use `rose-600` para qualquer texto ou botão rosa | Usar `rose-500` em texto ou em botão com texto branco |
| Uma frase manuscrita por bloco, curta | Parágrafos inteiros em Caveat |
| Fotos com moldura de papel e leve rotação | Fotos sangradas com cantos arredondados de app |
| Emojis como tempero, um por frase no máximo | Emojis em todo título |
| Botão "pular" em toda animação > 2 s | Prender a leitura atrás de uma animação |
| Sombras tingidas de vinho | Sombras pretas puras |

## Checklist por seção (seção 9 da spec)

Em cada seção: alvos ≥ 44 px · `alt` descritivo · foco visível · contraste conferido nesta tabela · reduced motion · sem CLS (dimensões reservadas) · feedback em toda interação · estado vazio (seção some se a lista estiver vazia).
