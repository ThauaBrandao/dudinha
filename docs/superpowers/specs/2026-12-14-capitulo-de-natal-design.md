# Capítulo de Natal: design

Documento de design do novo capítulo do site. Ele complementa o [design original](2026-12-09-nossa-historia-design.md).

## Intenção

No Natal de 2026, o Thauã entrega à Maria Eduarda dois presentes físicos junto com o site:

- o **Box Trono de Vidro (acompanha pôster e marcadores)**, da Galera Record (ISBN 9788501303950), com 8 livros;
- a **Quarta Asa, edição especial**, da Planeta Minotauro, capa dura (ISBN 9788542225877).

O site ganha um capítulo sobre esses livros. Ele precisa ser "legal e bonito", nas palavras do Thauã, e ligar o presente digital ao de papel. Para isso, um QR impresso leva do box até o site.

**Sucesso:** ela abre o capítulo e vê os livros dela numa estante. Ao longo dos meses de leitura, ela volta ao site a cada livro terminado para abrir uma carta.

**Falha:**
- uma carta estraga a leitura;
- o QR aponta para o endereço errado;
- o site fica mais pesado para abrir no celular.

## Escopo (decidido pelo Thauã)

Ele viu um protótipo descartável com 5 ideias e escolheu:

1. **Estante:** os livros numa prateleira. Ao tocar num livro, ele sai da prateleira e abre numa dedicatória.
2. **Cartas "Abra quando terminar":** uma carta lacrada por livro, 9 no total. Ela abre a carta quando termina o livro.
3. **QR para o site:** um cartão impresso com um QR que abre o site.
   - Ele vem de uma **página de impressão dentro do site** (opção A).
   - O QR usa o endereço que estiver no ar.

**Fora do escopo** (ideias descartadas): o certificado "Exemplar 1 de 1", o ex-libris, o marcador com QR e a etiqueta final.

## Restrições

- **Os livros são exatamente estes.** O box tem, nesta ordem: A Lâmina da Assassina, Trono de Vidro, Coroa da Meia-Noite, Herdeira do Fogo, Rainha das Sombras, Império de Tempestades, Torre do Alvorecer e Reino de Cinzas. Depois vem a Quarta Asa.
- **Os textos são dele.** As dedicatórias e as cartas são escritas pelo Thauã. O site só traz exemplos, marcados como exemplos.
  - Não inventar memórias do casal.
  - Não supor namoro longo: eles ficam desde 18/10/2026.
- **O `content/conteudo.json` já tem dados reais** (senha, datas, a carta).
  - Só vou acrescentar o bloco novo `estante`, sem mexer no resto.
  - Não vou fazer commit desse arquivo sem ele pedir.
- **Carregamento leve no celular.** A meta continua sendo Lighthouse mobile ≥ 90.
  - O capítulo monta depois do portão, como as outras seções, usando `DepoisDeAbrir`.
  - Ele não usa imagens: as lombadas são desenhadas em CSS.
  - A biblioteca de QR só carrega na página de impressão.
- **O QR depende do site publicado.** A Vercel exige a conta dele, então publicar é tarefa dele. O cartão precisa ser impresso antes do dia 25.
- **Sem servidor.** O progresso de leitura fica no celular dela, no `localStorage`, como o resto do site (`lib/storage.ts`).

## Formas consideradas

Para o QR:

- **A. Página de impressão no site (escolhida pelo Thauã).**
  - Uma rota `/cartao` desenha o cartão e o QR a partir de `window.location.origin`.
  - Depois de publicar, ele abre a página e imprime.
  - O endereço nunca sai errado. A biblioteca de QR fica restrita a essa rota.
- **B. PDF gerado por mim**, a partir do endereço que ele passar.
  - É mais simples.
  - Precisa ser refeito se o endereço mudar, por exemplo com um domínio próprio.

Para o capítulo em si, só há um caminho que faz sentido: uma seção nativa do site, com o mesmo `Section`, os mesmos tokens e o mesmo carregamento das outras. Uma página separada quebraria a leitura em capítulos e duplicaria o estilo.

## Design

### Lugar no site

- O capítulo é uma seção nova, `estante`, que entra em `ORDEM_SECOES` **depois de `carta` e antes de `pedido`/`fim`**.
- A Carta fala em guardar "um pouco da nossa pequena história". O capítulo de Natal vem em seguida, e o final ("Essa é só a primeira página") fecha falando de livros.
- Ele recebe o número de capítulo automático, um rótulo no sumário ("Presente de Natal") e um ícone Lucide (`Gift`).
- A seção só aparece se o bloco `estante` existir com pelo menos 1 livro.

### Conteúdo (`conteudo.json`, bloco novo `estante`)

```jsonc
"estante": {
  "titulo": "Capítulo de Natal",                  // opcional
  "subtitulo": "as próximas páginas são suas",    // opcional
  "grupos": [
    {
      "nome": "box Trono de Vidro",
      "estojo": true,                             // desenha a caixa em volta das lombadas
      "dedicatoria": "…",                          // vale para todos os livros do grupo
      "livros": [
        { "titulo": "A Lâmina da Assassina", "carta": "…", "lombada": { "cor": "#2c5a68", "espessura": 27 } }
        // … os outros 7, na ordem do box
      ]
    },
    {
      "nome": "Quarta Asa",
      "livros": [
        { "titulo": "Quarta Asa", "edicao": "edição especial", "capaDura": true,
          "dedicatoria": "…", "carta": "…", "lombada": { "cor": "#151016", "espessura": 34 } }
      ]
    }
  ],
  "vazios": { "quantidade": 2, "legenda": "os próximos, a gente escolhe junto" },
  "cartao": { "frase": "Esse presente tem mais uma parte." }   // opcional (página /cartao)
}
```

Regras:

- `dedicatoria` pode ficar no grupo ou no livro. A do livro vale mais.
  - Assim, uma dedicatória por grupo já basta.
  - Se ele quiser escrever uma por livro, pode.
- `carta` é obrigatória em cada livro.
- `lombada` é opcional. Sem ela, o livro usa uma cor de uma paleta padrão e uma espessura média.
- O schema Zod valida tudo isso com mensagens em português, no mesmo estilo das outras seções.
- **Textos de exemplo** começam com `EXEMPLO:`.
  - O site mostra esses textos com um selo "texto de exemplo".
  - O build avisa no console quais textos ainda são exemplo, como já faz quando falta o arquivo de música. Assim nenhum exemplo vai para o ar por esquecimento.

### 1. Estante

- **A prateleira:**
  - Uma prateleira de madeira com as lombadas desenhadas em CSS, com título vertical, frisos dourados e o número do volume.
  - Os livros do box ficam dentro de um estojo escuro.
  - A Quarta Asa fica ao lado, mais alta (capa dura), com faixas vermelhas.
  - Depois vêm os espaços vazios tracejados, com a legenda escrita à mão.
- **Escala:** as larguras e alturas acompanham a largura da tela (unidade calculada). A estante inteira cabe em 360 px, sem rolagem lateral.
- **Ao tocar num livro:**
  - ele sobe e inclina;
  - abre um "livro aberto" num `<dialog>` nativo: duas páginas no desktop, empilhadas no celular.
- **Conteúdo do livro aberto:**
  - À esquerda: a coleção e a posição ("Box Trono de Vidro · livro 3 de 8"), o título, um ornamento, o status ("esperando por você" ou "✓ lido") e um botão para a carta desse livro.
  - À direita: a dedicatória, com letra capitular, e a assinatura (`casal.ele`).
- **Livro lido:** ganha um marcador dourado saindo do topo da lombada.
- **Acessibilidade:** cada lombada é um `button` com rótulo ("Coroa da Meia-Noite, lido. Tirar da estante"). O Esc e o clique fora fecham o diálogo. Com `prefers-reduced-motion`, nada se mexe, só aparece.

### 2. Cartas "Abra quando terminar"

- **A grade:** uma barra de progresso de 9 segmentos, com o texto "3 de 9 livros terminados", e uma grade de envelopes.
- **Cada envelope:**
  - Usa o mesmo selo de cera da Carta. O componente `Selo` sai de `love-letter.tsx` para `components/ui/selo-de-cera.tsx` e passa a ser usado pelas duas seções.
  - Embaixo vai a legenda "abra quando terminar" e o título do livro.
- **Ao tocar num envelope lacrado:**
  - O diálogo pergunta "Você terminou *Coroa da Meia-Noite*?", com os botões "Terminei!" e "Ainda não".
  - "Terminei!" vibra, o selo se parte em dois, a aba abre e a carta sobe. A carta é um papel pautado, com a assinatura à mão.
- **Persistência:** a carta e o livro ficam marcados como lidos com `gravarJSON("estante:lidos", [...])`.
  - Cada livro é identificado pelo slug do título. Se o título for editado, o progresso daquele livro se perde, o que é aceitável antes da entrega.
  - Na próxima visita, a carta já abre direto.
  - Não há como "desmarcar". A pergunta de confirmação existe para evitar toque sem querer.
  - O progresso vale só para o aparelho e o navegador dela. Num celular novo, as cartas voltam lacradas. Essa limitação é aceita (não há servidor).
- **Os dois diálogos se ligam:** "Ver a carta deste livro", na estante, fecha o livro aberto e abre o diálogo da carta.
- **Envelope aberto:** fica com a aba virada e a carta aparecendo, mais o selo "✓ aberta". O livro correspondente na estante ganha o marcador dourado.
- **Ao abrir a 9ª carta:** explosão de corações (`explosaoDeCoracoes`, que já existe).
- **Ordem:** livre. Ela pode ler os livros na ordem que quiser.
- **Botão "Contar pro Thauã"** (decidido pelo Thauã em 14/12) depois de abrir uma carta.
  - Ele abre o WhatsApp do número em `casal.whatsapp` (`https://wa.me/<número>?text=…`) com a mensagem "Terminei *Coroa da Meia-Noite*! Abri a carta 💌".
  - O nome dele vem de `casal.ele`. Se `casal.whatsapp` estiver vazio, o botão não aparece.
  - Motivo: o progresso fica só no celular dela, então sem isso ele nunca fica sabendo.

### 3. Página de impressão do QR (`/cartao`)

- **A rota:**
  - É uma rota nova, `app/cartao/page.tsx`, fora do portão e não citada no site.
  - Fica coberta pelo `noindex` que já vale para tudo.
  - Ele acessa digitando o endereço.
- **Na tela:** uma prévia do cartão, um botão "Imprimir" e instruções curtas.
- **O cartão:**
  - Mede 10 × 14 cm, dois por folha A4, com marcas de corte. Cabe dentro do box.
  - Tem a paleta do site e diz "Para {ela}".
  - A frase é curta e configurável em `estante.cartao.frase`, com o padrão "Esse presente tem mais uma parte."
  - O QR tem pelo menos 3,5 cm, com margem branca de 4 módulos e correção de erro nível M.
  - Embaixo vem "aponte a câmera do celular".
- **O que o QR abre:** `window.location.origin + "/"`, ou seja, o site desde o começo, com o portão e a senha. É por ele que ela recebe o site.
- **Proteção contra endereço errado:**
  - Se o endereço for `localhost`, um IP ou `http`, a página mostra um aviso grande: "Isso ainda não é o site publicado. Publique antes de imprimir."
  - O botão de imprimir continua funcionando, para testes.
- **A biblioteca de QR:**
  - Pequena, sem dependências e com versão fixada, como o resto do `package.json` (por exemplo `uqr`).
  - Importada só nessa rota.
  - O QR é gerado como SVG, para ficar nítido na impressão.

## Testes e verificação

- **Unitários (Vitest):**
  - o schema do bloco `estante` (válido, sem carta, dedicatória herdada do grupo, lombada padrão);
  - `secoesAtivas` com e sem estante;
  - a lógica de progresso (marcar como lido, contagem, persistência via `lib/storage`);
  - a detecção de textos `EXEMPLO:`;
  - o endereço do QR (origin → URL e detecção de localhost/IP/http);
  - um teste que decodifica o QR gerado e confere a URL. Ele usa um decodificador só de desenvolvimento, por exemplo `jsqr`, que não vai para o site.
- **Visual:** screenshots no celular (390 px) e no desktop pelo build de verificação na porta 3100 (`.next/verificacao`), sem tocar no `npm run dev` da porta 3000.
- **Fluxos verificados:** tirar um livro da estante, abrir uma carta, recarregar a página e ver o progresso mantido, modo noite e impressão do `/cartao` em PDF.
- **Lighthouse mobile ≥ 90**, com o script calibrado.
- **Antes do Natal:** escanear o QR impresso com um celular de verdade, depois de publicar.

## Chamadas minhas (para o Thauã conferir)

- O capítulo fica **depois da Carta**, com o título "Capítulo de Natal" e o ícone de presente.
- **Uma dedicatória por grupo** (box e Quarta Asa), com a opção de escrever uma por livro.
- **As lombadas são desenho nosso**, sem copiar a arte das capas. As cores ficam no `conteudo.json`. Com uma foto das lombadas reais, eu ajusto as cores.
- **O QR abre o site desde o começo** (portão com senha), não direto no capítulo.
- **O cartão mede 10 × 14 cm**, dois por folha A4, e diz "Para Maria Eduarda".
- **A carta lida não pode ser "fechada" de novo.** A confirmação "Você terminou…?" evita o toque sem querer.
- **Explosão de corações** ao abrir a última carta.
- **Textos de exemplo marcados com `EXEMPLO:`**, com aviso no build.

## Deixado para o executor

- O desenho fino das lombadas e dos envelopes, dentro do `docs/design-system.md`.
- As durações das animações.
- Os textos de interface (microcopy).
- O layout exato do cartão impresso.
- A escolha da biblioteca de QR, respeitando as restrições acima.
