/**
 * npm run lighthouse -- [url]
 * (JavaScript puro de propósito: o tsx injeta helpers que quebram o código que o Lighthouse roda no navegador.)
 *
 * Roda o Lighthouse (perfil mobile, throttling simulado) contra o site já em execução
 * (`npm run build && npm start`) e falha se Performance, Acessibilidade ou Boas práticas
 * ficarem abaixo de 90. Salva o relatório da execução mediana em lighthouse/relatorio.html.
 *
 * Duas precauções, ambas recomendadas pela documentação do próprio Lighthouse
 * (https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md):
 *
 * 1. Várias execuções e a MEDIANA (LH_EXECUCOES, padrão 3): uma execução isolada varia muito.
 *
 * 2. Calibração da CPU. O multiplicador padrão (4x) supõe uma máquina "High-End Desktop"
 *    (BenchmarkIndex 1500–2000) e a leva para a faixa de um celular intermediário (Moto G4).
 *    Numa máquina mais fraca ou ocupada (antivírus, outros programas), aplicar 4x por cima
 *    simula um aparelho muito pior do que o alvo — o próprio Lighthouse avisa disso quando o
 *    índice fica abaixo de 1000. Então a primeira execução mede o BenchmarkIndex (com 4x, e a
 *    nota dela aparece só como referência) e cada execução seguinte usa o multiplicador da
 *    tabela "Calibrating the CPU slowdown" para o alvo Mid-Tier Mobile, a partir do índice
 *    medido na execução anterior.
 *    LH_CPU=4 força um multiplicador fixo (e pula a calibração).
 *
 * Variáveis: CHROME_PATH (outro Chrome/Edge), LH_EXECUCOES, LH_CPU.
 */
import { mkdir, writeFile } from "node:fs/promises";
import lighthouse from "lighthouse";
import { throttling } from "lighthouse/core/config/constants.js";
import * as chromeLauncher from "chrome-launcher";
import { chromium } from "@playwright/test";

const META = 0.9;
const CATEGORIAS = ["performance", "accessibility", "best-practices", "seo"];
const OBRIGATORIAS = new Set(["performance", "accessibility", "best-practices"]); // SEO cai de propósito: o site é noindex.
const EXECUCOES = Math.max(1, Number(process.env.LH_EXECUCOES ?? 3));
const CPU_FIXA = process.env.LH_CPU ? Number(process.env.LH_CPU) : null;
const PADRAO = throttling.mobileSlow4G;

/** Tabela "Calibrating the CPU slowdown" da documentação, coluna Mid-Tier Mobile. */
function multiplicadorPara(indice) {
  if (indice >= 1500) return 4; // High-End Desktop
  if (indice >= 800) return 2; // Low-End Desktop / High-End Mobile
  return 1; // a própria máquina já está na faixa de um celular intermediário
}

const mediana = (valores) => {
  const v = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(v.length / 2);
  return v.length % 2 ? v[meio] : (v[meio - 1] + v[meio]) / 2;
};

async function executar(url, cpu) {
  const chrome = await chromeLauncher.launch({
    chromePath: process.env.CHROME_PATH ?? chromium.executablePath(),
    chromeFlags: ["--headless=new", "--no-sandbox", "--disable-gpu"],
  });
  try {
    const resultado = await lighthouse(
      url,
      { port: chrome.port, output: "html", logLevel: "error", onlyCategories: [...CATEGORIAS], locale: "pt" },
      { extends: "lighthouse:default", settings: { throttling: { ...PADRAO, cpuSlowdownMultiplier: cpu } } },
    );
    if (!resultado) throw new Error("Lighthouse não devolveu resultado");
    return resultado;
  } finally {
    await chrome.kill();
  }
}

const resumo = (r) => CATEGORIAS.map((id) => `${id} ${Math.round((r.lhr.categories[id]?.score ?? 0) * 100)}`).join(" · ");

async function main() {
  const url = process.argv[2] ?? "http://localhost:3000/";
  let cpu = CPU_FIXA ?? PADRAO.cpuSlowdownMultiplier;

  if (CPU_FIXA === null) {
    const calibracao = await executar(url, cpu);
    const indice = calibracao.lhr.environment.benchmarkIndex;
    cpu = multiplicadorPara(indice);
    console.log(`Calibração: BenchmarkIndex ${Math.round(indice)} → CPU ${cpu}x (com o 4x padrão: ${resumo(calibracao)})`);
    if (indice < 1000) {
      console.log("   Máquina lenta ou ocupada para o padrão do Lighthouse; usando o multiplicador calibrado.");
    }
  }

  const resultados = [];
  for (let i = 1; i <= EXECUCOES; i++) {
    const r = await executar(url, cpu);
    resultados.push(r);
    const indice = r.lhr.environment.benchmarkIndex;
    console.log(`Execução ${i}/${EXECUCOES} (CPU ${cpu}x, índice ${Math.round(indice)}): ${resumo(r)}`);
    if (CPU_FIXA === null) cpu = multiplicadorPara(indice);
  }

  const notaMediana = Object.fromEntries(
    CATEGORIAS.map((id) => [id, mediana(resultados.map((r) => r.lhr.categories[id]?.score ?? 0))]),
  );
  // Relatório salvo: a execução cuja Performance é a mediana.
  const escolhido =
    resultados.find((r) => r.lhr.categories.performance?.score === notaMediana.performance) ??
    resultados[Math.floor(resultados.length / 2)];

  await mkdir("lighthouse", { recursive: true });
  await writeFile("lighthouse/relatorio.html", escolhido.report);

  console.log(`\nMediana de ${EXECUCOES} execução(ões):`);
  let reprovou = false;
  for (const id of CATEGORIAS) {
    const nota = notaMediana[id];
    const falhou = OBRIGATORIAS.has(id) && nota < META;
    if (falhou) reprovou = true;
    console.log(`${falhou ? "✗" : "✓"} ${escolhido.lhr.categories[id]?.title}: ${Math.round(nota * 100)}`);
  }

  const { audits } = escolhido.lhr;
  for (const id of ["largest-contentful-paint", "cumulative-layout-shift", "total-blocking-time", "first-contentful-paint", "speed-index"]) {
    console.log(`   ${audits[id]?.title}: ${audits[id]?.displayValue}`);
  }

  const falhas = Object.values(audits)
    .filter((a) => a.score !== null && a.score < 0.9 && !["informative", "manual", "notApplicable"].includes(a.scoreDisplayMode))
    .map((a) => `   • ${a.id}: ${a.title}${a.displayValue ? ` (${a.displayValue})` : ""}`);
  if (falhas.length) console.log(`\nAuditorias abaixo de 90 (execução mediana):\n${falhas.join("\n")}`);

  console.log("\nRelatório: lighthouse/relatorio.html");
  if (reprovou) process.exitCode = 1;
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
