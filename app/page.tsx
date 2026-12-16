import { conteudo } from "@/content";
import { foto } from "@/content/fotos";
import { existeEmPublic } from "@/content/arquivos";
import { secoesAtivas, type SecaoId } from "@/content/secoes";
import { ExperienceProvider } from "@/components/experience-provider";
import { AudioProvider } from "@/components/audio/audio-provider";
import { MusicPlayer } from "@/components/audio/music-player";
import { GiftGate } from "@/components/sections/gift-gate";
import { HeroCounter } from "@/components/sections/hero-counter";
import { Timeline } from "@/components/sections/timeline";
import { PolaroidGallery } from "@/components/sections/polaroid-gallery";
import { ReasonsDeck } from "@/components/sections/reasons-deck";
import { LoveLetter } from "@/components/sections/love-letter";
import { CapituloNatal } from "@/components/sections/estante/capitulo-natal";
import { CapituloVales } from "@/components/sections/vales/capitulo-vales";
import { Finale } from "@/components/sections/finale";
import { Navegacao } from "@/components/nav/navegacao";
import { SmoothScroll } from "@/components/effects/smooth-scroll";
import { DepoisDeAbrir } from "@/components/depois-de-abrir";
import { livrosDaEstante, textosDeExemplo } from "@/lib/estante";
import { primeiraAbertura } from "@/lib/bloqueio";
import { logDosVales } from "@/lib/vales";
import { formatarDataLonga } from "@/lib/datas";
import { frauncesItalico, greatVibes } from "@/app/fonts";

export default function Home() {
  const c = conteudo;
  const ativas = secoesAtivas(c);
  const tem = (id: SecaoId) => ativas.includes(id);
  // A capa não é capítulo: a história é o Capítulo I.
  const numero = (id: SecaoId) => ativas.indexOf(id);

  // Música configurada mas arquivo ainda não colocado em public/: sem player (e sem 404).
  const musica = c.musica && existeEmPublic(c.musica.arquivo) ? c.musica : null;
  if (c.musica && !musica) {
    console.warn(
      `⚠ Música não encontrada: public${c.musica.arquivo.startsWith("/") ? "" : "/"}${c.musica.arquivo} — o player fica escondido até o arquivo existir.`,
    );
  }

  const livros = c.estante ? livrosDaEstante(c.estante) : [];
  const exemplos = c.estante ? textosDeExemplo(c.estante) : [];
  if (c.estante?.bloqueio) {
    console.info(`Cartas: a primeira abre em ${formatarDataLonga(primeiraAbertura(c.estante.bloqueio))}.`);
  }
  if (c.vales) console.info(logDosVales(c.vales));
  if (exemplos.length > 0) {
    console.warn("⚠ Textos de exemplo na estante (troque antes de publicar): " + exemplos.join(", "));
  }

  return (
    <ExperienceProvider>
      <AudioProvider musica={musica}>
        <SmoothScroll />
        <GiftGate ela={c.casal.ela} senha={c.senha} />
        <main id="conteudo">
          {/* Só a capa vem pronta do servidor; o resto monta quando o presente abre (ver DepoisDeAbrir). */}
          <HeroCounter
            ela={c.casal.nomeNaCapa ?? c.casal.ela}
            ele={c.casal.ele}
            inicio={c.casal.inicioNamoro}
            foto={foto(c.casal.fotoCapa)}
            proximaSecao={ativas[1]}
          />
          {tem("historia") ? (
            <DepoisDeAbrir ordem={0}>
              <Timeline
                numero={numero("historia")}
                marcos={c.linhaDoTempo.map((mc) => ({ ...mc, foto: foto(mc.foto) }))}
              />
            </DepoisDeAbrir>
          ) : null}
          {tem("memorias") ? (
            <DepoisDeAbrir ordem={1}>
              <PolaroidGallery
                numero={numero("memorias")}
                memorias={c.galeria.map((g) => ({
                  legenda: g.legenda,
                  texto: g.texto,
                  data: g.data,
                  foto: foto(g.foto),
                }))}
              />
            </DepoisDeAbrir>
          ) : null}
          {tem("motivos") ? (
            <DepoisDeAbrir ordem={2}>
              <ReasonsDeck numero={numero("motivos")} motivos={c.motivos} />
            </DepoisDeAbrir>
          ) : null}
          {tem("carta") && c.carta ? (
            <DepoisDeAbrir ordem={3}>
              <LoveLetter
                numero={numero("carta")}
                texto={c.carta.texto}
                saudacao={c.carta.saudacao}
                assinatura={c.carta.assinatura}
                ele={c.casal.ele}
              />
            </DepoisDeAbrir>
          ) : null}
          {tem("estante") && c.estante ? (
            <DepoisDeAbrir ordem={4}>
              <CapituloNatal
                numero={numero("estante")}
                titulo={c.estante.titulo}
                subtitulo={c.estante.subtitulo}
                livros={livros}
                vazios={c.estante.vazios}
                ele={c.casal.ele}
                whatsapp={c.casal.whatsapp}
                bloqueio={c.estante.bloqueio}
              />
            </DepoisDeAbrir>
          ) : null}
          {tem("vales") && c.vales ? (
            <DepoisDeAbrir ordem={5}>
              <CapituloVales numero={numero("vales")} vales={c.vales} whatsapp={c.casal.whatsapp} />
            </DepoisDeAbrir>
          ) : null}
          <DepoisDeAbrir ordem={6}>
            <Finale
              frase={c.extras.fraseFinal ?? "Essa é só a primeira página."}
              apelido={c.casal.apelidoDela}
              ele={c.casal.ele}
              ceu={
                c.extras.fraseNoCeu
                  ? {
                      frase: c.extras.fraseNoCeu,
                      fontes: {
                        caligrafia: greatVibes.style.fontFamily,
                        italico: frauncesItalico.style.fontFamily,
                      },
                    }
                  : undefined
              }
            />
          </DepoisDeAbrir>
        </main>
        <Navegacao ids={ativas} />
        <MusicPlayer />
      </AudioProvider>
    </ExperienceProvider>
  );
}
