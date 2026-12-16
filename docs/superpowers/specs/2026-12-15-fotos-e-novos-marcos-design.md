# Fotos reais, novos marcos e a música — design (curto)

Aprovado pelo Thauã em 15/12/2026.

## Por quê

O Thauã agora tem as primeiras fotos com a Maria Eduarda, com o Isaac (afilhado dela) e com a família dela, todas de 11/12/2026, a noite em que ele conheceu o pai dela no Opa Bier, em Araquari. A história precisa registrar esse dia e o próximo passo (ela conhecer a mãe dele) antes do pedido de namoro. A música de fundo também foi escolhida.

## Objetivos

- Cada foto entra onde a sua história já mora no site, sem seção nem animação novas.
- A linha do tempo ganha o marco do pai (já aconteceu) e o da mãe (pendente, sem data exata).
- O player toca "Quando Bate Aquela Saudade" (Rubel, versão instrumental).

**Fora do escopo:** animação nova para as fotos, ordem aleatória, mudanças em outras seções.
**Seria um fracasso se:** uma foto aparecesse sem nitidez ou com um rosto cortado, uma foto aparecesse deitada, ou o site ficasse visivelmente mais lento no celular.

## Abordagens consideradas

1. **Cada foto no lugar da sua história (escolhida):** capa, linha do tempo e galeria já existem e já têm animação. A ordem das fotos conta a história.
2. Uma animação nova só para as fotos: duplicaria o que a galeria já faz e afastaria as fotos dos momentos a que pertencem.
3. Fotos soltas em ordem aleatória: perdem a narrativa.

## O que foi decidido

**Fotos** (originais em `fotos-originais/`, processadas por `npm run fotos`):
- Capa: continua com o fundo em degradê, sem foto. A `thaua_maria_isaac_2` chegou a ir para a capa, mas tem só 900 px de largura e ficou sem nitidez em tela cheia. Por isso, em 15/12 ela foi para a galeria, a pedido do Thauã.
- Linha do tempo, marco do pai: `familia_inteira`.
- Galeria: "Nossa primeira foto" passa a usar `thaua_maria_isaac`, girada 90° no sentido horário porque o arquivo não traz a orientação no EXIF. Entram as novas polaroids "Eu, você e o Isaac" (`thaua_maria_isaac_2`, logo depois de "Nossa primeira foto"), "Eu e o Isaac" (`thaua_isaac`) e "O Isaac fazendo careta" (`thaua_isaac_2`). As 4 têm a data 2026-12-11. "Nosso primeiro vinho" continua bilhete.

**Linha do tempo**, em ordem:
1. 2026-10-04 · SAVAGE (sem mudança)
2. 2026-10-18 · casa da Leticia (sem mudança)
3. 2026-12-11 · "A primeira vez que eu conheci seu pai" · local "Opa Bier, Araquari" · "Com a família toda junto. Vocês me colocaram medo à toa! Sogrão bem tranquilo e safado kkkkkkkk". Substitui o pendente "Conhecer seu pai".
4. Pendente · "fim de dezembro ou começo de janeiro" · "Conhecer minha mãe" · "Eu já passei pelo seu pai, agora é a sua vez. E nada de ficar com medo à toa que nem eu fiquei: ela vai te adorar."
5. Pendente · 2027 · "Pedido de namoro" · "Pai: conhecido. Mãe: quase lá. Depois disso, não tem mais desculpa. Pode ir se preparando: vai ser do jeito certo, com tudo o que você merece."
6. Casamento (sem mudança)

**Previsão em texto livre:** o marco ganha um campo opcional `quando` (texto), mostrado no lugar da data quando presente. Ele serve para previsões que não cabem em AAAA ou AAAA-MM-DD.

**Música:** o mp3 da raiz (instrumental, 6min41, 320 kb/s, 16 MB) é recodificado para 128 kb/s (~6 MB) em `public/audio/nossa-musica.mp3`, com o volume reduzido à metade no próprio arquivo (−6 dB). Assim ele também fica mais baixo no iPhone, que ignora o volume definido pelo site. Título "Quando Bate Aquela Saudade", artista "Rubel (instrumental)".

## Restrições

- `content/conteudo.json` tem dados reais do Thauã: editar só os trechos acima e não fazer commit dele sem pedir.
- Fotos originais nunca vão para o git nem para o deploy (já garantido por `.gitignore` e pelo pipeline sem EXIF).
- O `npm run dev` do Thauã fica na porta 3000. A verificação roda em `.next/verificacao`, na porta 3100.

## Fica para quem constrói

- Onde aplicar a rotação de `thaua_maria_isaac`: no arquivo de `fotos-originais/` ou no pipeline.
