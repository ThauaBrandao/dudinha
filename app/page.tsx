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
        </main>
        <MusicPlayer />
      </AudioProvider>
    </ExperienceProvider>
  );
}
