import { conteudo } from "@/content";
import { foto } from "@/content/fotos";
import { secoesAtivas } from "@/content/secoes";
import { ExperienceProvider } from "@/components/experience-provider";
import { AudioProvider } from "@/components/audio/audio-provider";
import { MusicPlayer } from "@/components/audio/music-player";
import { GiftGate } from "@/components/sections/gift-gate";
import { HeroCounter } from "@/components/sections/hero-counter";
import { SmoothScroll } from "@/components/effects/smooth-scroll";

export default function Home() {
  const c = conteudo;
  const ativas = secoesAtivas(c);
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
        </main>
        <MusicPlayer />
      </AudioProvider>
    </ExperienceProvider>
  );
}
