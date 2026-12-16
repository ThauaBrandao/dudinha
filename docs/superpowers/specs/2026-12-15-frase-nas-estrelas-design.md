# A frase nas estrelas (final do site)

Data: 2026-12-15 · Tamanho: mudança pequena · Protótipo validado: [2026-12-15-nome-nas-estrelas-prototipo.html](2026-12-15-nome-nas-estrelas-prototipo.html)

## Intenção

No encerramento, as estrelas do céu hoje se juntam num coração. O Thauã quer que elas escrevam
**"Dudinha, eu te amo demais!"**: algo lindo, que deixe a Maria Eduarda feliz quando chegar ao fim.
Ele testou o protótipo e escolheu as estrelas **todas juntas** (não letra por letra), a **caligrafia
no nome** e as **estrelas ligadas** por linhas de constelação. O "Te amo, meu bem." embaixo **fica**.

## Objetivos

- A frase se forma com estrelas douradas, como no protótipo validado, e é legível no celular (onde
  ela provavelmente vai abrir) e no computador.
- O resto do encerramento continua igual: o fundo, as estrelas comuns piscando, "Essa é só a
  primeira página.", "Te amo, meu bem.", o botão "Ver de novo desde o início" e a assinatura.

## Fora do escopo

- A barra de opções do protótipo (tela, modo, letra, constelação). No site vai só a combinação escolhida.
- Coração junto com a frase. A frase substitui o coração.
- Mudanças em outras seções.

## O que não pode acontecer

- A frase ficar ilegível no celular.
- O site abrir mais devagar. O Lighthouse mobile tem que continuar ≥ 90; hoje está em 99.
- Travar o celular durante a animação.

## Abordagens consideradas

1. **Escolhida: estrelas calculadas no navegador a partir das letras.** Quando o final aparece, a
   frase é escrita numa tela escondida, e as estrelas são espalhadas sobre a tinta das letras
   (sem grudar umas nas outras) e depois voam até lá. Funciona em qualquer largura de tela e deixa
   trocar a frase editando o conteúdo. É exatamente o que o protótipo faz.
2. Pontos pré-calculados num script, como o `npm run fotos`. Descartada: fixa dois ou três tamanhos
   de tela, pede para rodar o script de novo a cada troca de frase e não se adapta a cada celular.
3. Texto em SVG com traço animado e brilhos. Descartada: não parece estrelas se juntando, que foi o
   que ele aprovou.

## Decisões

**Conteúdo**
- Campo novo e opcional `extras.fraseNoCeu` em [content/schema.ts](../../../content/schema.ts).
  Valor: `"Dudinha, eu te amo demais!"` em `content/conteudo.json`. Esse arquivo é do usuário: só
  entra com a permissão dele e não vai para os meus commits.
- Sem `fraseNoCeu`, o céu continua formando o coração de hoje ([lib/estrelas.ts](../../../lib/estrelas.ts)).

**Linhas e letras**
- A parte até a primeira vírgula ("Dudinha,") vai em caligrafia (Great Vibes), grande. O resto
  vai em Fraunces itálica peso 300, menor.
- Celular (largura < 640px): três linhas, "Dudinha," / "eu te amo" / "demais!". O resto é dividido
  em duas linhas equilibradas por palavras.
- Computador: duas linhas, "Dudinha," / "eu te amo demais!".
- Sem vírgula: a frase inteira em itálica, em linhas equilibradas.

**Movimento** (igual ao protótipo)
- As estrelas da frase começam fracas e espalhadas pelo céu. Elas voam em curva, todas girando
  para o mesmo lado, e chegam ao longo de uns 6 s com um lampejo e um rastro de purpurina.
- As linhas de constelação ligam cada estrela às duas vizinhas mais próximas da mesma linha, e
  acendem quando as duas pontas chegam.
- Depois de formada, um brilho percorre a frase a cada ~7 s, e de vez em quando passa uma estrela
  cadente.
- "Essa é só a primeira página.", "Te amo, meu bem." e o botão aparecem depois que a frase se
  forma, em sequência (~0,8 s entre um e outro). Hoje eles aparecem entre 1,8 s e 3,4 s.

**Peso e acessibilidade**
- Teto de estrelas na frase: ~950 no celular e ~1700 no computador. Hoje o protótipo usa ~550 e
  ~830.
- A animação só roda com a seção visível e a aba ativa, como hoje.
- A fonte de caligrafia e a Fraunces itálica não são pré-carregadas. Elas baixam quando o final
  monta, e o céu espera essas fontes antes de calcular as estrelas.
- O `<canvas>` continua `aria-hidden`. A frase vai num texto só para leitores de tela.
- Com "reduzir movimento", a frase já aparece formada, com as linhas, sem estrela cadente.

## Fica a critério de quem implementa

- Como separar a matemática pura (quebra em linhas, espalhar pontos sobre uma máscara de tinta,
  teto de estrelas) da parte de canvas, para dar para testar a matemática no jsdom.
- Como passar a família real das fontes do `next/font` para o `ctx.font` do canvas.
- O que fazer ao redimensionar. A barra de endereço do celular aparecendo ou sumindo **não** pode
  reiniciar a animação.
