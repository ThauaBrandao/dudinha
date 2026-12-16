/**
 * Luas cheias de verdade, pelo algoritmo de Jean Meeus (Astronomical Algorithms, cap. 49).
 * Erra por poucos minutos em relação às tabelas publicadas, sem depender de nenhuma biblioteca.
 */
const DIA_MS = 86_400_000;
const JD_UNIX = 2_440_587.5; // dia juliano de 1970-01-01T00:00Z
const JDE_LUA_NOVA_2000 = 2_451_550.09766; // lua nova de 6/1/2000, ponto zero de Meeus
const MES_SINODICO = 29.530588861;
const DELTA_T_DIAS = 69 / 86_400; // tempo dinâmico − tempo universal (≈ 69 s nesta década)

const rad = (graus: number) => (graus * Math.PI) / 180;

/** Instante (ms) da n-ésima lua cheia contada a partir de janeiro de 2000. */
function luaCheia(n: number): number {
  const k = n + 0.5; // em Meeus, k inteiro é lua nova e k + 0,5 é lua cheia
  const T = k / 1236.85;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  const M = rad(2.5534 + 29.1053567 * k - 0.0000014 * T * T); // anomalia do Sol
  const L = rad(201.5643 + 385.81693528 * k + 0.0107582 * T * T); // anomalia da Lua
  const F = rad(160.7108 + 390.67050284 * k - 0.0016118 * T * T); // latitude da Lua
  const O = rad(124.7746 - 1.56375588 * k + 0.0020672 * T * T); // nodo ascendente
  const sin = Math.sin;
  const jde =
    JDE_LUA_NOVA_2000 +
    MES_SINODICO * k +
    0.00015437 * T * T -
    0.40614 * sin(L) +
    0.17302 * E * sin(M) +
    0.01614 * sin(2 * L) +
    0.01043 * sin(2 * F) +
    0.00734 * E * sin(L - M) -
    0.00515 * E * sin(L + M) +
    0.00209 * E * E * sin(2 * M) -
    0.00111 * sin(L - 2 * F) -
    0.00057 * sin(L + 2 * F) +
    0.00056 * E * sin(2 * L + M) -
    0.00042 * sin(3 * L) +
    0.00042 * E * sin(M + 2 * F) +
    0.00038 * E * sin(M - 2 * F) -
    0.00024 * E * sin(2 * L - M) -
    0.00017 * sin(O);
  return (jde - DELTA_T_DIAS - JD_UNIX) * DIA_MS;
}

/** Índice da última lua cheia que já aconteceu no instante t. */
function ultimaLuaCheia(t: number): number {
  const jd = t / DIA_MS + JD_UNIX;
  let n = Math.floor((jd - JDE_LUA_NOVA_2000) / MES_SINODICO - 0.5); // estimativa pela média
  while (luaCheia(n + 1) <= t) n++;
  while (luaCheia(n) > t) n--;
  return n;
}

/** Quantas luas cheias aconteceram depois de `inicio` e até `agora` (nunca negativo). */
export function luasCheiasEntre(inicio: Date, agora: Date): number {
  return Math.max(0, ultimaLuaCheia(agora.getTime()) - ultimaLuaCheia(inicio.getTime()));
}
