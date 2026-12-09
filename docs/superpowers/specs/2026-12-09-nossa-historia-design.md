# Nossa História — Design

Fonte: [site-amor-especificacao.md](../../../site-amor-especificacao.md) (a spec). Este documento registra só o que a spec deixa em aberto ou o que mudou, com o motivo.

## Intenção

Presente digital de um namorado para a namorada: uma página única, narrativa, aberta no celular a partir de um link no WhatsApp. Sucesso = ela se emociona; falha = parecer template genérico, travar no celular, tocar música sem gesto ou expor fotos íntimas na prévia do link.

## Escopo

Pedido do usuário: "desenvolva tudo". Escopo = MVP + v2 + entrega (fases 1 a 4 da seção 11), com conteúdo de exemplo. Fotos, textos e música reais chegam depois e entram **só** por `content/conteudo.json`, `fotos-originais/` e `public/audio/`.

Fora do escopo desta rodada: deploy na Vercel (exige a conta do usuário; o projeto fica pronto e o passo a passo documentado no README).

## Decisões de stack (desvios da seção 2, com justificativa)

| Spec | Escolha | Motivo |
|---|---|---|
| Next.js 15 | Next.js 15.5 (fixado) | Igual à spec. A 16 existe, mas a spec pede 15 e não há ganho que justifique risco. |
| GSAP ScrollTrigger | `useScroll`/`useTransform` do Motion | O único uso de GSAP seria desenhar a linha da timeline. O Motion já está no bundle e faz isso; tirar o GSAP economiza ~60 KB e ajuda a meta Lighthouse ≥ 90. |
| tsParticles | Canvas próprio (`FloatingHearts`, `HeartRain`) | ~2 KB contra ~100 KB; controle total de densidade, pausa em aba oculta e `prefers-reduced-motion`. |
| shadcn/ui via CLI | Componentes no estilo shadcn escritos à mão (`cva` + `cn`) | Só precisamos de Button, Card, Sheet; o CLI é interativo e puxa Radix. Para modais usamos `<dialog>` nativo (foco preso e Esc de graça). |
| Howler (Web Audio) | Howler em modo `html5: true` | Toca mesmo com o iPhone no silencioso, começa por streaming e aparece nos controles da tela de bloqueio. Custo: no iOS o volume é físico, então o fade e o slider só agem no Android/desktop (o slider some no iOS). |
| Fotos em `/public/fotos/` | Originais em `fotos-originais/` (fora do git e do deploy) → script gera `public/fotos/*.webp` + `content/fotos.gerado.json` (dimensões e blur) | Os originais têm EXIF com GPS; nunca podem ser publicados. O JSON continua citando `/fotos/capa.jpg`; o resolvedor acha a versão otimizada pelo nome. AVIF é servido pelo `next/image` (`formats: avif, webp`). |
| PWA | Só manifest + ícones, sem service worker | Instalação funciona sem SW; um SW com cache arriscaria mostrar conteúdo velho depois que ele editar o JSON. |

## Decisões de conteúdo e comportamento (chamadas minhas)

- **Placeholders**: nomes "Ela" / "Ele", textos de exemplo marcados como tal, fotos substituídas por cartões com gradiente e coração (nunca foto de banco).
- **Senha**: resposta normalizada (minúsculas, sem acento, sem espaço e sem `/ . -`) antes do SHA-256. Script `npm run senha -- "12032023"` imprime o hash. SHA-256 em JS puro, porque `crypto.subtle` não existe em http (teste pelo IP da rede local).
- **Volta ao site**: se ela já abriu, o portão mostra "Bem-vinda de volta" sem pedir senha, mas ainda pede um toque (é o gesto que libera a música).
- **Contador**: diferença de calendário calculada no relógio de parede de `America/Sao_Paulo` via `Intl` (cobre o horário de verão anterior a 2019). Mês que não tem o dia de início conta no último dia do mês. Data futura → tudo zero.
- **Campos extras no `conteudo.json`** (todos opcionais): `casal.aniversarioDela` (`MM-DD`), `casal.whatsapp` (só dígitos, com DDI), `carta.assinatura`, `sonhos` aceita string ou `{ texto, realizado }`, `extras.mensagemSecreta`, `extras.fraseFinal`. Seção com lista vazia não aparece.
- **Navegação mobile**: barra inferior com o capítulo atual e um botão "Capítulos" que abre um sumário (metáfora de livro). 11 ícones não cabem em 360 px.
- **Privacidade real**: middleware com Basic Auth ligado só se a variável `SITE_PASSWORD` existir. Aviso no README: com ela ligada, a prévia do WhatsApp não aparece.

## Deixado para o executor

Detalhes visuais finos dentro do design system (`docs/design-system.md`), textos de exemplo, ícones Lucide por seção.
