import { z } from "zod";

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

const marco = z.object({
  data,
  titulo: texto,
  texto: texto,
  foto: foto.optional(),
  local: z.string().optional(),
});

const itemGaleria = z.object({
  foto,
  legenda: z.string().default(""),
  data: data.optional(),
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

const cupom = z.object({
  titulo: texto,
  emoji: z.string().default("💌"),
  descricao: z.string().default(""),
  validade: z.string().optional(),
});

const sonho = z.union([
  texto.transform((t) => ({ texto: t, realizado: false })),
  z.object({ texto, realizado: z.boolean().default(false) }),
]);

const carta = z.union([
  texto.transform((t) => ({ texto: t }) as { texto: string; saudacao?: string; assinatura?: string }),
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

const extras = z.object({
  mensagemSecreta: z.string().optional(),
  fraseFinal: z.string().optional(),
});

export const conteudoSchema = z.object({
  casal,
  senha: senha.default({ ativa: false, pergunta: "", respostaHash: "" }),
  musica: musica.optional(),
  linhaDoTempo: z.array(marco).default([]),
  galeria: z.array(itemGaleria).default([]),
  motivos: z.array(texto).default([]),
  lugares: z.array(lugar).default([]),
  quiz: z.array(pergunta).default([]),
  cupons: z.array(cupom).default([]),
  sonhos: z.array(sonho).default([]),
  carta: carta.optional(),
  pedido: pedido.default({ ativo: false, pergunta: "Quer casar comigo?" }),
  extras: extras.default({}),
});

export type Conteudo = z.output<typeof conteudoSchema>;
export type Marco = Conteudo["linhaDoTempo"][number];
export type ItemGaleria = Conteudo["galeria"][number];
export type Lugar = Conteudo["lugares"][number];
export type PerguntaQuiz = Conteudo["quiz"][number];
export type Cupom = Conteudo["cupons"][number];
export type Sonho = Conteudo["sonhos"][number];
