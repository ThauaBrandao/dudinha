import { conteudo } from "@/content";
import { ExperienceProvider } from "@/components/experience-provider";
import { AudioProvider } from "@/components/audio/audio-provider";
import { MusicPlayer } from "@/components/audio/music-player";
import { GiftGate } from "@/components/sections/gift-gate";
import { SmoothScroll } from "@/components/effects/smooth-scroll";
import { Section } from "@/components/ui/section";

export default function Home() {
  const c = conteudo;
  return (
    <ExperienceProvider>
      <AudioProvider musica={c.musica ?? null}>
        <SmoothScroll />
        <GiftGate ela={c.casal.ela} senha={c.senha} />
        <main id="conteudo">
          <Section id="capa" titulo={`${c.casal.ela} & ${c.casal.ele}`}>
            <p className="text-center">Capa provisória.</p>
          </Section>
        </main>
        <MusicPlayer />
      </AudioProvider>
    </ExperienceProvider>
  );
}
