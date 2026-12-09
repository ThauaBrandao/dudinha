"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Howl } from "howler";

export type StatusAudio =
  | "indisponivel" // não há música no conteudo.json
  | "carregando"
  | "pronto"
  | "tocando"
  | "pausado"
  | "erro";

export type Musica = { arquivo: string; titulo: string; artista?: string };

type AudioApi = {
  musica: Musica | null;
  status: StatusAudio;
  tocando: boolean;
  volume: number;
  /** false no iOS: lá o volume é só pelos botões do aparelho. */
  volumeControlavel: boolean;
  /** Chame DENTRO de um gesto (toque/clique): começa com fade-in. */
  iniciar: () => void;
  alternar: () => void;
  setVolume: (v: number) => void;
  fadePara: (v: number, ms?: number) => void;
};

const VOLUME_PADRAO = 0.7;
const Contexto = createContext<AudioApi | null>(null);

function detectarVolumeControlavel(): boolean {
  try {
    const a = new Audio();
    a.volume = 0.5;
    return a.volume === 0.5;
  } catch {
    return false;
  }
}

export function AudioProvider({ musica, children }: { musica: Musica | null; children: ReactNode }) {
  const howlRef = useRef<Howl | null>(null);
  const querTocarRef = useRef(false);
  const [status, setStatus] = useState<StatusAudio>(musica ? "carregando" : "indisponivel");
  const [volume, setVolumeState] = useState(VOLUME_PADRAO);
  const volumeRef = useRef(VOLUME_PADRAO);
  const [volumeControlavel, setVolumeControlavel] = useState(true);

  const tocarComFade = useCallback((howl: Howl) => {
    if (howl.playing()) return;
    howl.volume(0);
    howl.play();
    howl.fade(0, volumeRef.current, 2500);
  }, []);

  // Cria o Howl de forma síncrona (precisa do módulo já carregado).
  const criarRef = useRef<(() => Howl | null) | null>(null);

  useEffect(() => {
    if (!musica) return;
    setVolumeControlavel(detectarVolumeControlavel());
    let cancelado = false;
    let modulo: typeof import("howler") | null = null;

    const criar = (): Howl | null => {
      if (howlRef.current) return howlRef.current;
      if (!modulo || cancelado) return null;
      const howl = new modulo.Howl({
        src: [musica.arquivo],
        html5: true, // streaming, toca com o iPhone no silencioso, controles na tela de bloqueio
        preload: "metadata",
        loop: true,
        volume: 0,
        onload: () => setStatus((s) => (s === "carregando" ? "pronto" : s)),
        onloaderror: () => setStatus("erro"),
        onplay: () => setStatus("tocando"),
        onpause: () => setStatus("pausado"),
        onstop: () => setStatus("pausado"),
        // Navegador bloqueou o play (sem gesto): fica pausado, a pessoa toca no disco.
        onplayerror: () => setStatus("pausado"),
      });
      howlRef.current = howl;
      return howl;
    };
    criarRef.current = criar;

    const carregarModulo = () =>
      import("howler").then((mod) => {
        modulo = mod;
        if (querTocarRef.current) {
          const howl = criar();
          if (howl) tocarComFade(howl);
        }
      });

    // Nada de áudio no carregamento: o módulo vem no tempo ocioso e o Howl nasce
    // na primeira interação (o mesmo gesto que depois libera o play no celular).
    const ocioso = window.requestIdleCallback
      ? window.requestIdleCallback(() => void carregarModulo(), { timeout: 4000 })
      : window.setTimeout(() => void carregarModulo(), 2500);
    const primeiraInteracao = () => {
      if (modulo) criar();
      else void carregarModulo().then(criar);
    };
    window.addEventListener("pointerdown", primeiraInteracao, { capture: true, once: true });
    window.addEventListener("keydown", primeiraInteracao, { capture: true, once: true });

    return () => {
      cancelado = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(ocioso);
      else window.clearTimeout(ocioso);
      window.removeEventListener("pointerdown", primeiraInteracao, { capture: true });
      window.removeEventListener("keydown", primeiraInteracao, { capture: true });
      howlRef.current?.unload();
      howlRef.current = null;
      criarRef.current = null;
    };
  }, [musica, tocarComFade]);

  const iniciar = useCallback(() => {
    const howl = howlRef.current ?? criarRef.current?.() ?? null;
    if (!howl) {
      querTocarRef.current = true;
      return;
    }
    if (howl.state() === "unloaded") howl.load();
    tocarComFade(howl);
  }, [tocarComFade]);

  const alternar = useCallback(() => {
    const howl = howlRef.current;
    if (!howl) return;
    if (howl.playing()) howl.pause();
    else {
      howl.volume(volumeRef.current);
      howl.play();
    }
  }, []);

  const setVolume = useCallback((v: number) => {
    const limitado = Math.min(1, Math.max(0, v));
    volumeRef.current = limitado;
    setVolumeState(limitado);
    howlRef.current?.volume(limitado);
  }, []);

  const fadePara = useCallback((v: number, ms = 1500) => {
    const howl = howlRef.current;
    const alvo = Math.min(1, Math.max(0, v));
    volumeRef.current = alvo;
    setVolumeState(alvo);
    if (!howl) return;
    if (!howl.playing()) {
      howl.volume(0);
      howl.play();
    }
    howl.fade(howl.volume() as number, alvo, ms);
  }, []);

  const api = useMemo<AudioApi>(
    () => ({
      musica,
      status,
      tocando: status === "tocando",
      volume,
      volumeControlavel,
      iniciar,
      alternar,
      setVolume,
      fadePara,
    }),
    [musica, status, volume, volumeControlavel, iniciar, alternar, setVolume, fadePara],
  );

  return <Contexto.Provider value={api}>{children}</Contexto.Provider>;
}

export function useAudio(): AudioApi {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useAudio precisa estar dentro de <AudioProvider>");
  return ctx;
}
