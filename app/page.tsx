import { conteudo } from "@/content";
import { foto } from "@/content/fotos";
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
import { Finale } from "@/components/sections/finale";
import { Navegacao } from "@/components/nav/navegacao";
import { SmoothScroll } from "@/components/effects/smooth-scroll";

export default function Home() {
  const c = conteudo;
  const ativas = secoesAtivas(c);
  const tem = (id: SecaoId) => ativas.includes(id);
  // A capa não é capítulo: a história é o Capítulo I.
  const numero = (id: SecaoId) => ativas.indexOf(id);

  return (
    <ExperienceProvider>
      <AudioProvider musica={c.musica ?? null}>
        <SmoothScroll />
        <GiftGate ela={c.casal.ela} senha={c.senha} />
        <main id="conteudo">
          <HeroCounter
            ela={c.casal.ela}
            ele={c.casal.ele}
            inicio={c.casal.inicioNamoro}
            foto={foto(c.casal.fotoCapa)}
            proximaSecao={ativas[1]}
          />
          {tem("historia") ? (
            <Timeline
              numero={numero("historia")}
              marcos={c.linhaDoTempo.map((mc) => ({ ...mc, foto: foto(mc.foto) }))}
            />
          ) : null}
          {tem("memorias") ? (
            <PolaroidGallery
              numero={numero("memorias")}
              memorias={c.galeria.map((g) => ({ legenda: g.legenda, data: g.data, foto: foto(g.foto) }))}
            />
          ) : null}
          {tem("motivos") ? <ReasonsDeck numero={numero("motivos")} motivos={c.motivos} /> : null}
          {tem("carta") && c.carta ? (
            <LoveLetter
              numero={numero("carta")}
              texto={c.carta.texto}
              saudacao={c.carta.saudacao}
              assinatura={c.carta.assinatura}
              ele={c.casal.ele}
            />
          ) : null}
          <Finale
            frase={c.extras.fraseFinal ?? "Essa é só a primeira página."}
            apelido={c.casal.apelidoDela}
            ele={c.casal.ele}
          />
        </main>
        <Navegacao ids={ativas} />
        <MusicPlayer />
      </AudioProvider>
    </ExperienceProvider>
  );
}
