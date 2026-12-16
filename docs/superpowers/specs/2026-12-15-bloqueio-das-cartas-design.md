# Bloqueio das cartas: design

Complementa o [design do Capítulo de Natal](2026-12-14-capitulo-de-natal-design.md).

> **Mudança de 16/12/2026 (pedido do Thauã):** as cartas começam **liberadas**. A primeira abre na hora, sem esperar o Natal. Quando ela abre uma carta, todas as outras trancam até **o dia dela + 7**. Daí em diante continua uma por semana.
>
> O `inicio` saiu do bloco: hoje ele é só `"bloqueio": { "intervaloDias": 7 }`, e a regra virou `D = dia da última carta aberta + intervaloDias`, sem trava enquanto nenhuma carta foi aberta. O que está abaixo sobre `inicio`, a primeira carta em 25/12 e o teste com `inicio` no passado é o desenho original e não vale mais.

## Intenção

As cartas "abra quando terminar" não podem ser abertas antes de ela ler os livros. Hoje a pergunta "Você terminou…?" só evita um toque sem querer. Ela não segura a curiosidade.

O bloqueio deixa ela abrir **no máximo uma carta nova por semana**, em qualquer ordem.

O presente é entregue na **sexta-feira, 18/12/2026**, e não mais no Natal.

## Objetivos

- **Objetivo:** abrir no máximo uma carta nova a cada 7 dias, com a ordem de leitura continuando livre.
- **Não é objetivo:** ser um cofre.
  - O texto das cartas continua no código da página.
  - O relógio usado é o do celular dela.
  - Basta para ela, não para alguém que entende de tecnologia.
- **Seria uma falha, mesmo funcionando:**
  - trancar uma carta que ela já abriu;
  - o bloqueio parecer defeito, sem dizer quando a próxima carta abre;
  - o Thauã não conseguir testar antes de sexta.

## Formas consideradas

- **A. Uma carta por semana, em qualquer ordem (escolhida pelo Thauã).** A espera conta a partir da entrega ou da última carta aberta.
- **B. Calendário fixo na ordem do box** (carta 1 em 25/12, carta 2 em 01/01…). Essa forma obriga uma ordem. Mais tarde, ela também poderia abrir várias cartas de uma vez.
- **C. Uma única data para todas as cartas.** Depois dessa data, o bloqueio não protege mais nada.

## Design

### Regra

Uma carta ainda não aberta só pode ser aberta a partir de **00:00 do dia D**, no horário de São Paulo (o mesmo relógio do contador, `lib/contador.ts`):

```
D = (o mais recente entre: o início e o dia da última carta aberta) + intervaloDias
```

- Com `inicio` em 2026-12-18 e intervalo de 7 dias, **a primeira carta abre em 25/12**.
- Uma carta já aberta continua abrindo sempre, sem bloqueio.

### Conteúdo

O bloco é novo e opcional. Ele é o **único acréscimo** ao `conteudo.json`, e nada mais no arquivo muda:

```jsonc
"estante": {
  // …
  "bloqueio": { "inicio": "2026-12-18", "intervaloDias": 7 }
}
```

- Sem o bloco `bloqueio`, nenhuma carta fica trancada (como hoje).
- `inicio` é uma data no formato AAAA-MM-DD.
- `intervaloDias` é um número inteiro de 1 a 60. O padrão é 7.
- O schema Zod dá mensagens em português, como no resto do arquivo.

### Onde o progresso fica salvo

- Um item novo no `localStorage`, `estante:ultimaCarta`, guarda o dia (no horário de São Paulo) em que ela abriu a carta mais recente.
- O item `estante:lidos` não muda.
- **Se ela limpar os dados do navegador:** as cartas voltam a ficar lacradas, como já acontece hoje com o progresso, e a espera volta a contar só a partir do `inicio`.
- **Se ela adiantar o relógio:** consegue abrir uma carta antes da hora. Quando o relógio voltar ao normal, a próxima carta fica mais longe. Aceito.

### Interface

- **Acima da grade, junto do progresso:** uma linha diz quando a próxima carta abre, por exemplo "A próxima carta abre em 25 de dezembro (daqui a 7 dias)". Quando chega a 1 dia, vira "amanhã". Quando há uma carta liberada, a linha some.
- **Envelope lacrado e trancado:**
  - um cadeado pequeno (Lucide `LockKeyhole`) ao lado da legenda;
  - o rótulo para leitor de tela diz "trancada até 25 de dezembro".
- **Ao tocar num envelope trancado:**
  - o diálogo mostra o envelope lacrado, o aviso com a data e um único botão ("Tá bom");
  - o botão "Terminei!" não aparece.
- **Na estante:** o botão "Ver a carta deste livro" leva ao mesmo aviso.
- **Atualização da data:** a data é calculada de novo quando a página monta e quando a aba volta a ficar visível. Assim, a carta destrava à meia-noite sem precisar recarregar.

### Texto do aviso (escolhido pelo Thauã)

"Ei, curiosa! A próxima carta só abre em {data}. Uma por semana, combinado? 😌"

A data muda conforme a regra, por exemplo "25 de dezembro". Se o intervalo não for de 7 dias, a frase final diz o intervalo certo, por exemplo "Uma a cada 10 dias, combinado?".

### Como testar antes de sexta

Com `inicio` em 18/12, todas as cartas ficam trancadas até 25/12.

- **Para ver uma carta abrindo:** troque o `inicio` por uma data passada e depois volte para 2026-12-18 antes de publicar.
- **Aviso no build:** o build escreve no console quando a primeira carta abre, como já faz com os textos de exemplo. Por exemplo: "Cartas: a primeira abre em 25 de dezembro de 2026".
- **Sem atalho secreto para destravar.** Ela poderia achar.

## Testes e verificação

- **Unitários (Vitest):**
  - a regra:
    - antes do início;
    - exatamente à meia-noite de São Paulo;
    - depois de abrir uma carta;
    - uma carta já aberta sempre abre;
    - sem o bloco `bloqueio`;
  - o schema (válido, intervalo fora do limite, data inválida);
  - a gravação de `estante:ultimaCarta` quando ela abre uma carta;
  - o diálogo de uma carta trancada não mostra o botão "Terminei!".
- **Visual:** celular (390 px) e desktop, no build de verificação na porta 3100, sem tocar no `npm run dev` da porta 3000.
- **Sem dependência nova.**

## Decisões minhas (para o Thauã conferir)

- A espera conta a partir de **18/12**, então a primeira carta abre no Natal.
- **O dia vira à meia-noite de São Paulo**, e não 7 × 24 h depois do horário exato em que ela abriu a carta.
- **Sem atalho secreto para destravar.** Para testar, ele muda o `inicio`.
- **O bloco é opcional.** Sem ele, as cartas funcionam como hoje.

## Fica a critério de quem implementar

- O desenho e a posição do cadeado.
- Os textos secundários.
- Onde ficam as funções da regra (em `lib/estante.ts` ou num arquivo próprio).
