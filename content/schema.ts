import { z } from "zod";
import { slug } from "@/lib/estante";

const texto = z.string().trim().min(1, "não pode ficar vazio");

const ehDataValida = (s: string) => {
  const [a, m, d] = s.split("-").map(Number);
  if (!a || !m || !d) return false;
  const dt = new Date(Date.UTC(a, m - 1, d));
  return dt.getUTCFullYear() === a && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
};

/** Data no formato AAAA-MM-DD. */
const data = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "use o formato AAAA-MM-DD")
  .refine(ehDataValida, "data inexistente");

/** Data e hora com fuso, ex.: 2023-03-12T20:30:00-03:00. */
const dataHora = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/,
    "use o formato AAAA-MM-DDTHH:MM:00-03:00",
  )
  .refine((s) => !Number.isNaN(Date.parse(s)), "data/hora inexistente");

/** Caminho de foto, ex.: /fotos/capa.jpg */
const foto = z.string().trim().min(1);

const casal = z.object({
  ele: texto,
  ela: texto,
  /** Como o nome dela aparece no título da capa (ex.: um apelido). Sem ele, usa `ela`. */
  nomeNaCapa: texto.optional(),
  apelidoDela: texto,
  inicioNamoro: dataHora,
  fotoCapa: foto.optional(),
  /** Aniversário dela no formato MM-DD (ativa o tema de festa). */
  aniversarioDela: z
    .string()
    .regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "use o formato MM-DD")
    .optional(),
  /** Número com DDI e DDD, só dígitos (ex.: 5511999999999). */
  whatsapp: z
    .string()
    .regex(/^\d{10,15}$/, "use só dígitos, com DDI e DDD (ex.: 5511999999999)")
    .optional(),
});

const senha = z
  .object({
    ativa: z.boolean(),
    pergunta: z.string().default("Qual é a nossa data?"),
    dica: z.string().optional(),
    respostaHash: z.string().trim().toLowerCase().default(""),
  })
  .superRefine((s, ctx) => {
    if (s.ativa && !/^[a-f0-9]{64}$/.test(s.respostaHash)) {
      ctx.addIssue({
        code: "custom",
        path: ["respostaHash"],
        message: 'precisa ser um SHA-256 (64 caracteres). Gere com: npm run senha -- "resposta"',
      });
    }
  });

const musica = z.object({
  arquivo: texto,
  titulo: texto,
  artista: z.string().optional(),
});

/** Data completa (AAAA-MM-DD) ou só o ano (AAAA), para o que ainda vai acontecer. */
const dataOuAno = z
  .string()
  .regex(/^\d{4}(-\d{2}-\d{2})?$/, "use AAAA-MM-DD ou só o ano (AAAA)")
  .refine((s) => s.length === 4 || ehDataValida(s), "data inexistente");

const marco = z
  .object({
    /** Obrigatória para o que já aconteceu; num marco pendente é opcional (sem data = "sem data prevista"). */
    data: dataOuAno.optional(),
    /** Previsão em texto livre ("fim de dezembro ou começo de janeiro"); aparece no lugar da data. */
    quando: texto.optional(),
    titulo: texto,
    texto: texto,
    foto: foto.optional(),
    local: z.string().optional(),
    /** Ainda vai acontecer: o card aparece como "Pendente". */
    pendente: z.boolean().default(false),
  })
  .superRefine((mc, ctx) => {
    if (!mc.pendente && !mc.data) {
      ctx.addIssue({
        code: "custom",
        path: ["data"],
        message: 'falta a data (AAAA-MM-DD); se ainda não aconteceu, use "pendente": true',
      });
    }
  });

const itemGaleria = z
  .object({
    /** Sem foto, a memória vira um bilhete escrito à mão no lugar da imagem. */
    foto: foto.optional(),
    legenda: z.string().default(""),
    /** Texto do bilhete (só aparece quando não há foto). Sem ele, o bilhete mostra a legenda. */
    texto: z.string().trim().min(1).optional(),
    data: data.optional(),
  })
  .superRefine((g, ctx) => {
    if (!g.foto && !g.texto && !g.legenda.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["foto"],
        message: 'sem foto, escreva uma "legenda" ou um "texto" (a memória vira um bilhete)',
      });
    }
  });

const lugar = z.object({
  nome: texto,
  lat: z.number().min(-90, "latitude entre -90 e 90").max(90, "latitude entre -90 e 90"),
  lng: z.number().min(-180, "longitude entre -180 e 180").max(180, "longitude entre -180 e 180"),
  foto: foto.optional(),
  memoria: z.string().default(""),
  data: data.optional(),
});

const pergunta = z
  .object({
    pergunta: texto,
    opcoes: z.array(texto).min(2, "precisa de pelo menos 2 opções"),
    correta: z.number().int().min(0),
    reacao: z.string().optional(),
  })
  .superRefine((q, ctx) => {
    if (q.correta >= q.opcoes.length) {
      ctx.addIssue({
        code: "custom",
        path: ["correta"],
        message: `índice ${q.correta} não existe (as opções vão de 0 a ${q.opcoes.length - 1})`,
      });
    }
  });

const vale = z.object({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use só letras minúsculas, números e hífens"),
  emoji: texto,
  titulo: texto,
  descricao: texto,
  /** Pode ser usado quantas vezes ela quiser (nunca ganha carimbo de "pedido"). */
  repete: z.boolean().default(false),
});

/** Vales que liberam um a um: o nº k em inicio + intervaloDias × k. A ordem da lista é a ordem em que saem. */
const vales = z
  .object({
    inicio: data,
    intervaloDias: z
      .number()
      .int("intervaloDias entre 1 e 60")
      .min(1, "intervaloDias entre 1 e 60")
      .max(60, "intervaloDias entre 1 e 60")
      .default(14),
    lista: z.array(vale).default([]),
  })
  .superRefine((v, ctx) => {
    const vistos = new Set<string>();
    v.lista.forEach((item, i) => {
      if (vistos.has(item.id)) {
        ctx.addIssue({ code: "custom", path: ["lista", i, "id"], message: `id repetido: "${item.id}"` });
      }
      vistos.add(item.id);
    });
  });

/** Motivo em texto, ou { "texto": ..., "picante": true } para a carta sair vermelha. */
const motivo = z.union([
  texto.transform((t) => ({ texto: t, picante: false })),
  z.object({ texto, picante: z.boolean().default(false) }),
]);

const sonho = z.union([
  texto.transform((t) => ({ texto: t, realizado: false })),
  z.object({ texto, realizado: z.boolean().default(false) }),
]);

const carta = z.union([
  texto.transform(
    (t) => ({ texto: t }) as { texto: string; saudacao?: string; assinatura?: string },
  ),
  z.object({
    texto,
    saudacao: z.string().optional(),
    assinatura: z.string().optional(),
  }),
]);

const pedido = z.object({
  ativo: z.boolean().default(false),
  pergunta: z.string().default("Quer casar comigo?"),
  respostaSim: z.string().optional(),
});

const lombada = z.object({
  cor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "use uma cor como #2c5a68")
    .optional(),
  espessura: z.number().min(18, "espessura entre 18 e 60").max(60, "espessura entre 18 e 60").optional(),
});

const livro = z.object({
  titulo: texto,
  edicao: z.string().optional(),
  capaDura: z.boolean().default(false),
  /** Sem dedicatória própria, o livro usa a do grupo. */
  dedicatoria: texto.optional(),
  /** Carta "abra quando terminar". */
  carta: texto,
  lombada: lombada.default({}),
});

/** Desenho das lombadas, feito a partir das fotos dos livros de verdade. */
export const ARTES_ESTANTE = ["trono-de-vidro", "quarta-asa"] as const;

const grupoEstante = z.object({
  nome: texto,
  /** Desenha a caixa (box) em volta das lombadas do grupo. */
  estojo: z.boolean().default(false),
  arte: z.enum(ARTES_ESTANTE).optional(),
  dedicatoria: texto.optional(),
  livros: z.array(livro).min(1, "o grupo precisa de pelo menos 1 livro"),
});

const estante = z
  .object({
    titulo: z.string().default("Capítulo de Natal"),
    subtitulo: z.string().default("as próximas páginas são suas"),
    grupos: z.array(grupoEstante).min(1, "a estante precisa de pelo menos 1 grupo"),
    vazios: z
      .object({
        quantidade: z.number().int().min(0).max(4).default(2),
        legenda: z.string().default("os próximos, a gente escolhe junto"),
      })
      .prefault({}),
    cartao: z
      .object({
        frase: z.string().default("Esse presente tem mais uma parte."),
      })
      .prefault({}),
    /** Uma carta nova por intervalo: a espera conta do início ou da última carta aberta. */
    bloqueio: z
      .object({
        inicio: data,
        intervaloDias: z
          .number()
          .int("intervaloDias entre 1 e 60")
          .min(1, "intervaloDias entre 1 e 60")
          .max(60, "intervaloDias entre 1 e 60")
          .default(7),
      })
      .optional(),
  })
  .superRefine((e, ctx) => {
    const vistos = new Set<string>();
    e.grupos.forEach((g, gi) => {
      g.livros.forEach((l, li) => {
        if (!l.dedicatoria && !g.dedicatoria) {
          ctx.addIssue({
            code: "custom",
            path: ["grupos", gi, "livros", li, "dedicatoria"],
            message: "escreva uma dedicatória no livro ou no grupo",
          });
        }
        const chave = slug(l.titulo);
        if (vistos.has(chave)) {
          ctx.addIssue({
            code: "custom",
            path: ["grupos", gi, "livros", li, "titulo"],
            message: `título repetido: "${l.titulo}"`,
          });
        }
        vistos.add(chave);
      });
    });
  });

const extras = z.object({
  mensagemSecreta: z.string().optional(),
  fraseFinal: z.string().optional(),
  /** Frase que as estrelas escrevem no fim (sem ela, formam um coração). */
  fraseNoCeu: texto.optional(),
});

export const conteudoSchema = z.object({
  casal,
  senha: senha.default({ ativa: false, pergunta: "", respostaHash: "" }),
  musica: musica.optional(),
  linhaDoTempo: z.array(marco).default([]),
  galeria: z.array(itemGaleria).default([]),
  motivos: z.array(motivo).default([]),
  lugares: z.array(lugar).default([]),
  quiz: z.array(pergunta).default([]),
  vales: vales.optional(),
  sonhos: z.array(sonho).default([]),
  carta: carta.optional(),
  estante: estante.optional(),
  pedido: pedido.default({ ativo: false, pergunta: "Quer casar comigo?" }),
  extras: extras.default({}),
});

export type Conteudo = z.output<typeof conteudoSchema>;
export type Marco = Conteudo["linhaDoTempo"][number];
export type ItemGaleria = Conteudo["galeria"][number];
export type Motivo = Conteudo["motivos"][number];
export type Lugar = Conteudo["lugares"][number];
export type PerguntaQuiz = Conteudo["quiz"][number];
export type Vales = NonNullable<Conteudo["vales"]>;
export type Vale = Vales["lista"][number];
export type Sonho = Conteudo["sonhos"][number];
export type Estante = NonNullable<Conteudo["estante"]>;
export type Bloqueio = NonNullable<Estante["bloqueio"]>;
export type ArteEstante = (typeof ARTES_ESTANTE)[number];
