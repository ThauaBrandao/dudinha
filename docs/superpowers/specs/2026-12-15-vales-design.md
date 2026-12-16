# Vales: design

Protótipo: [2026-12-15-vales-prototipo.html](2026-12-15-vales-prototipo.html). Segue o [bloqueio das cartas](2026-12-15-bloqueio-das-cartas-design.md) no relógio e no tom do aviso.

## Intenção

Uma seção nova com **11 vales** que a Maria Eduarda ganha aos poucos, **um novo a cada 14 dias**.

- Ela tira um papelzinho de um monte de papéis virados, **raspa** e descobre o vale.
- Para usar um vale, ela aperta um botão que avisa o Thauã no WhatsApp.

O Thauã escolheu esta forma depois do protótipo: **formato Sorteio, revelação por raspadinha**.

## Objetivos

- **Objetivos:**
  - um vale novo a cada 14 dias;
  - ela não sabe qual vale vem;
  - o mesmo vale aparece em qualquer aparelho.
- **Não é objetivo:** ser um cofre. Os textos ficam no código da página, e o relógio usado é o do celular dela (como nas cartas).
- **Seria uma falha, mesmo funcionando:**
  - "sortear de novo" e sair outro vale (ao recarregar, trocar de aparelho ou limpar o navegador);
  - ela perder um vale por ficar semanas sem entrar;
  - o monte trancado parecer defeito, sem dizer quando o próximo vale libera;
  - a raspadinha travar quem não consegue arrastar o dedo (teclado, leitor de tela).

## Formas consideradas

- **Formato A, Sorteio (escolhido):** um monte de papéis virados. Ela toca num deles, e o vale aparece.
- **Formato B, Sequência:** envelopes numerados, cada um com a data em que abre.
- **Revelar virando a carta (3D)** ou **raspando (escolhido).**

Nos dois formatos, por baixo, a ordem e o calendário são fixos. Ficaram de fora:

- **Sorteio de verdade no aparelho dela:** daria um vale diferente em cada aparelho, e limpar o navegador sortearia de novo.
- **Espera contada a partir do último vale aberto (como nas cartas):** outro aparelho não saberia quando ela abriu o último, e os vales não se acumulariam se ela sumir.

## Design

### Regra

- O vale nº k (k = 0, 1, …, n−1) libera às **00:00 do dia `inicio + intervaloDias × k`**, no horário de São Paulo (`diaSP`, `somarDias` de `lib/bloqueio.ts`).
- O vale nº 0 libera no próprio dia do `inicio`.
- `liberados(hoje)`:
  - antes do `inicio`, vale 0;
  - depois, vale `min(n, ⌊dias desde o início ÷ intervaloDias⌋ + 1)`.
- `disponíveis = liberados − abertos` (nunca menos que 0). **Os vales se acumulam.**
- Ao tirar um papel, sai **o primeiro vale da lista que ela ainda não abriu**. O papel que ela tocou não muda o resultado.
- O vale só conta como aberto quando a raspadinha termina, ou quando ela toca em "Revelar de uma vez". Se ela fechar antes, o vale continua no monte, e o próximo papel traz o mesmo vale.

### Conteúdo

O bloco novo `vales` **substitui `cupons`**. A seção de cupons nunca apareceu no site, e os 6 cupons de exemplo saem do `conteudo.json`.

```jsonc
"vales": {
  "inicio": "2026-12-16",
  "intervaloDias": 14,
  "lista": [
    { "id": "mcdonalds", "emoji": "🍟", "titulo": "McDonald's", "descricao": "Um McMeltzinho com muito cheddarrrrrrr" },
    { "id": "beijinho", "emoji": "😘", "titulo": "Beijinho", "descricao": "…", "repete": true }
    // …
  ]
}
```

- **A ordem da `lista` é a ordem em que os vales saem.** Ela nunca vê essa ordem.
- `id`: identificador sem espaços, único (o schema recusa ids repetidos).
- `repete`: opcional, padrão `false`. Um vale que repete pode ser usado quantas vezes ela quiser.
- `intervaloDias`: número inteiro de 1 a 60. O padrão é 14.
- Sem o bloco, ou com a lista vazia, a seção não aparece.
- As mensagens do Zod ficam em português, como no resto do arquivo.
- **Renomeações:**
  - a seção `cupons` vira `vales`, com o rótulo "Vales" e o mesmo ícone (`Ticket`);
  - `cupom` e `Cupom` saem do schema;
  - os testes que citam `cupons` são atualizados.

### Os 11 vales, na ordem proposta

As datas contam a partir de **16/12/2026**: o Thauã quis o primeiro vale "a partir de hoje já".

| Nº | Libera | Vale | Emoji | Descrição |
|---|---|---|---|---|
| 1 | 16/12 | McDonald's | 🍟 | Um McMeltzinho com muito cheddarrrrrrr |
| 2 | 30/12 | Beijinho (repete) | 😘 | Resgate presencial. Pode cobrar quantas vezes quiser. |
| 3 | 13/01 | Cinema | 🎬 | Um filminho de terror ou de romance? Eu pago a pipoca e os ingressos!! |
| 4 | 27/01 | Maquiagem | 💄 | Algo da Bruna Tavares, Franciny Ehlke, Océane… eu deixo você escolher!! |
| 5 | 10/02 | Você tem razão | 🏆 | Você ganha uma discussão automaticamente. |
| 6 | 24/02 | Vinho | 🍷 | Uma garrafa, duas taças e nenhuma pressa. |
| 7 | 10/03 | Café colonial | ☕ | Uma tardezinha sem pressa, café quentinho e você do meu lado. |
| 8 | 24/03 | Livro | 📚 | Um livro novo pra estante. Você escolhe, eu não pergunto quantos ainda faltam ler. |
| 9 | 07/04 | Jantinha | 🍝 | Você escolhe o lugar, eu cuido do resto. |
| 10 | 21/04 | Coringa | 🃏 | Vira o vale que você quiser. |
| 11 | 05/05 | Surpresa | 🎁 | Nem eu sei ainda. Mentira, sei sim. |

### Onde o progresso fica salvo

São dois itens novos no `localStorage`. Os dois são lidos depois de montar, como `estante:lidos`, e passam por uma limpeza (ids desconhecidos ou repetidos e datas inválidas saem):

- `vales:abertos`: os ids, na ordem em que ela abriu;
- `vales:usados`: `{ id: "AAAA-MM-DD" }`, só para vales que não repetem.

**Casos:**

- **Ela limpa o navegador:** os vales voltam para o monte. A ordem é fixa, então ela tira os mesmos vales de novo. As marcas de "pedido" se perdem, mas as mensagens continuam no WhatsApp do Thauã.
- **Ela abre em outro aparelho:** os vales e a ordem são os mesmos. As marcas ficam em cada aparelho.
- **Ela adianta o relógio:** o vale libera antes da hora. Aceito, como nas cartas.

### Interface

- **Lugar:** depois do capítulo "Presente de Natal" e antes de "Uma pergunta" e do fim. Os dois capítulos que pedem para ela voltar ficam juntos. Primeiro render sem data, via `useHoje`, como as cartas, para não divergir do HTML do servidor.
- **Cabeçalho:**
  - "Capítulo N", "Vales";
  - frase manuscrita: "um de cada vez, de duas em duas semanas". Se o intervalo não for 14, ela vira "um a cada N dias";
  - introdução: "Escondi onze vales aqui. De duas em duas semanas, libera um. Você escolhe o papelzinho e só descobre o que ganhou na hora de raspar." O número sai por extenso até vinte.
- **Monte:**
  - um papel virado para cada vale ainda não aberto: costas cor de vinho com bolinhas douradas, "Vale ? ? ?", cada um levemente torto;
  - 2 colunas no celular e 4 no desktop.
- **Com vale disponível:** os papéis balançam de leve (sem balanço com movimento reduzido). Cada papel é um botão, "Tirar este vale".
- **Sem vale disponível:**
  - os papéis ficam apagados, com um cadeado;
  - tocar num deles mostra o aviso: "Ei, curiosa! O próximo vale só libera em {data}. Um a cada duas semanas, combinado? 😌".
- **Cartão de status abaixo do monte**, com uma barra do ciclo de 14 dias e um ponto por vale. A frase depende do momento:
  - há vale disponível: "Tem um vale esperando você" ou "Tem N vales esperando você";
  - nenhum disponível: "O próximo vale libera em N dias" (com 1 dia, "amanhã"), e a data embaixo;
  - antes do início: "O primeiro vale chega em {data}";
  - todos abertos: "Você já abriu todos os vales", com "(por enquanto)" embaixo.
- **Raspadinha:**
  - abre num `<dialog>` com o bilhete coberto por uma camada dourada em canvas ("raspe aqui ♡"); a dica embaixo diz "raspa com o dedo ♡";
  - quando cerca de 50% estiver raspado, a camada some, e aparecem confete (`lib/confete`), uma vibração leve (`lib/haptics`), "Vale {título}! {emoji}" e o botão "Guardar na carteira";
  - o botão **"Revelar de uma vez"** fica sempre visível, para teclado, leitor de tela ou quem não quiser raspar;
  - com movimento reduzido, não há confete e a camada some na hora.
- **Carteira ("Na sua carteira"):**
  - os vales abertos aparecem do mais novo para o mais antigo. O canhoto mostra "Nº 01", que é a posição do vale na lista;
  - o botão "Quero usar 💌" abre `wa.me/{casal.whatsapp}` com "Quero usar meu Vale {título} {emoji}!" e carimba o bilhete com "Pedido · 12 jan";
  - num vale que repete, o botão nunca some e o bilhete não é carimbado;
  - com a carteira vazia: "Ainda vazia. Por pouco tempo."

### Como testar

- O primeiro vale já está liberado (16/12). O Thauã pode tirar e raspar no próprio navegador: o progresso fica no aparelho dele, e não no dela.
- Para ver o monte trancado ou vários vales acumulados, troque o `inicio` por outra data e volte para 2026-12-16 antes de publicar.
- O build avisa no console: "Vales: o primeiro libera em 16 de dezembro de 2026; o último, em 5 de maio de 2027".
- **Sem atalho secreto.** Ela poderia achar.

## Testes e verificação

- **Unitários (Vitest, primeiro os testes), para a lógica em `lib/vales.ts`:**
  - `liberados`: antes do início; no dia exato, à meia-noite de São Paulo; com 13 e com 14 dias; depois do último vale; vales acumulados;
  - qual é o próximo vale, e quando ele libera;
  - a limpeza do `localStorage`;
  - o schema: ids repetidos, intervalo fora do limite, data inválida, sem o bloco;
  - `secoesAtivas`.
- **Componente:**
  - quantos papéis há no monte;
  - tocar num papel trancado mostra o aviso;
  - "Revelar de uma vez" grava `vales:abertos`;
  - fechar antes de revelar não grava nada;
  - a carteira mostra o mais novo primeiro;
  - "Quero usar" grava a data e monta o link do WhatsApp;
  - um vale que repete não ganha carimbo.
- **Visual:** o gesto de raspar não roda no jsdom. Ele é conferido no Playwright, no celular (390 px) e no desktop, no build de verificação da porta 3100, sem tocar no `npm run dev` da porta 3000.
- **Sem dependência nova.** O Lighthouse mobile continua acima de 90, porque a seção só monta depois do portão.

## Decisões minhas (para o Thauã conferir)

- **A ordem da tabela:**
  - as descrições têm mudanças mínimas: "McMeltzinho", "Eu" maiúsculo depois da pergunta e reticências depois de "Océane";
  - a Surpresa fica por último.
- **Beijinho repete**, porque a descrição diz "quantas vezes quiser".
- **"Linho" na mensagem foi lido como "Livro".**
- **Calendário fixo com acúmulo**, diferente das cartas: aqui não existe ordem para ela escolher, e assim nenhum vale se perde.
- **O aviso do papel trancado** segue o texto que ele escolheu para as cartas.
- **A seção fica depois do Presente de Natal**, e não no lugar antigo dos cupons, antes da carta.
- **O monte mostra só os papéis que restam,** sem buracos.

## Respostas do Thauã (16/12)

1. **Início:** o primeiro vale libera já em **16/12/2026**, antes da entrega (sexta, 18/12). Quando ela abrir o site, ele já está esperando.
2. **Café colonial:** "Uma tardezinha sem pressa, café quentinho e você do meu lado."
3. **`conteudo.json`:** pode editar, mas **só** para trocar o bloco `cupons` pelo bloco `vales`. O resto do arquivo não muda, e ele não entra em commit sem pedido.

## Fica a critério de quem implementar

- Os nomes dos arquivos e dos componentes.
- Como desenhar e medir a raspadinha no canvas, incluindo pegar a fonte Caveat gerada pelo `next/font`.
- Como o link do WhatsApp é montado.
- Os textos secundários e os detalhes de layout, seguindo o protótipo.
