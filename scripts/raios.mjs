// Conta os raios vistos pelo satélite GOES-19 (sensor GLM, NOAA) no Brasil e guarda só um resumo pequeno.
// Uso: node scripts/raios.mjs PASTA [--desde 2026-12-29T15:00Z] [--ate 2026-12-29T18:00Z]
// PASTA recebe: indice.json (até quando foi lido e quantos arquivos de cada hora), agora.json (raios da última hora, somados)
// e c/LAT_LON.json (blocos de 5 graus: raios por hora em quadrados de 0,1 grau, últimos 8 dias, no horário de Brasília).
// O satélite conta também raios dentro da nuvem, com precisão de uns 10 km. Não é alarme.
import { readFile, writeFile, mkdir, rm, mkdtemp, readdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import h5wasm from "h5wasm/node";

const S3 = "https://noaa-goes19.s3.amazonaws.com/", BOX = [-34, 6, -74.5, -34], DAYS = 8, MAX = 720, H = 36e5;
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? Date.parse(process.argv[i + 1]) : null; };
const local = ms => new Date(ms - 3 * H).toISOString();   // Brasília, sem horário de verão
const json = async (f, d) => { try { return JSON.parse(await readFile(f, "utf8")); } catch (e) { if (e.code === "ENOENT") return d; throw e; } };
const get = async (u, k = 3) => { for (let i = 1; ; i++) try { const r = await fetch(u, { signal:AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`${r.status} ${u}`); return r; } catch (e) { if (i >= k) throw e; await new Promise(o => setTimeout(o, 1000 * i)); } };
// "s20263632100000": ano, dia do ano, hora, minuto, segundo e décimo
const start = k => { const m = k.match(/_s(\d{4})(\d{3})(\d\d)(\d\d)(\d\d)/); return Date.UTC(+m[1], 0, +m[2], +m[3], +m[4], +m[5]); };
async function list(ms){ const d = new Date(ms), doy = Math.floor((ms - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5) + 1;
  const x = await (await get(`${S3}?list-type=2&prefix=GLM-L2-LCFA/${d.getUTCFullYear()}/${String(doy).padStart(3, "0")}/${String(d.getUTCHours()).padStart(2, "0")}/`)).text(); return [...x.matchAll(/<Key>([^<]+)<\/Key>/g)].map(m => m[1]); }

const out = process.argv[2]; if (!out) throw new Error("falta a pasta de saída");
await h5wasm.ready; await mkdir(join(out, "c"), { recursive:true });
const now = Date.now(), ate = arg("--ate") ?? now, ix = await json(join(out, "indice.json"), { ate:0, vistos:[], cob:{} });
// volta 30 minutos para pegar arquivo que chegou atrasado; depois de uma parada longa, retoma no máximo 24 horas
const de = arg("--desde") ?? Math.max(ix.ate ? ix.ate - H / 2 : now - 2 * H, now - 24 * H), seen = new Set(ix.vistos);
const keys = []; for (let h = Math.floor(de / H) * H; h <= ate; h += H) keys.push(...await list(h));
const todo = keys.map(k => ({ k, t:start(k) })).filter(f => f.t >= de && f.t <= ate && !seen.has(f.t / 1000)).sort((a, b) => a.t - b.t).slice(0, MAX);

const tmp = await mkdtemp(join(tmpdir(), "glm-")), raios = [], done = []; let bad = 0, i = 0;
await Promise.all(Array.from({ length:10 }, async (_, w) => { while (i < todo.length){ const { k, t } = todo[i++], f = join(tmp, `${w}.nc`); let h;
  try { await writeFile(f, Buffer.from(await (await get(S3 + k)).arrayBuffer())); h = new h5wasm.File(f, "r"); const la = h.get("flash_lat").value, lo = h.get("flash_lon").value, q = h.get("flash_quality_flag").value;
    for (let j = 0; j < la.length; j++) if (q[j] === 0 && la[j] > BOX[0] && la[j] < BOX[1] && lo[j] > BOX[2] && lo[j] < BOX[3]) raios.push([la[j], lo[j], t]); done.push(t); }
  catch (e){ bad++; console.error("falhou:", k, e.message); } finally { h?.close(); } } }));
await rm(tmp, { recursive:true, force:true });
if (todo.length && !done.length) throw new Error("nenhum arquivo pôde ser lido");

const min = local(now - (DAYS - 1) * 864e5).slice(0, 10), tiles = new Map(), key = (a, b) => `${Math.floor(a / 5) * 5}_${Math.floor(b / 5) * 5}`;
for (const [la, lo, t] of raios){ const k = key(la, lo), L = local(t), d = L.slice(0, 10), h = L.slice(11, 13), c = `${Math.round(la * 10)},${Math.round(lo * 10)}`; if (d < min) continue;
  if (!tiles.has(k)) tiles.set(k, await json(join(out, "c", `${k}.json`), {})); const D = (tiles.get(k)[d] ||= {}), C = (D[c] ||= {}); C[+h] = (C[+h] || 0) + 1; }
for (const f of await readdir(join(out, "c"))){ const k = f.replace(".json", ""), T = tiles.get(k) || await json(join(out, "c", f), {}); for (const d of Object.keys(T)) if (d < min) delete T[d]; tiles.set(k, T); }
for (const [k, T] of tiles) await writeFile(join(out, "c", `${k}.json`), JSON.stringify(T));

for (const t of done){ const L = local(t), c = (ix.cob[L.slice(0, 10)] ||= Array(24).fill(0)); c[+L.slice(11, 13)]++; seen.add(t / 1000); }
for (const d of Object.keys(ix.cob)) if (d < min) delete ix.cob[d];
const fim = Math.max(ix.ate, ...done.map(t => t + 2e4)), old = await json(join(out, "agora.json"), { p:[] });
// última hora: [latitude × 10, longitude × 10, bloco de 10 minutos, raios]
const now10 = new Map(old.p.map(p => [p.slice(0, 3).join(), p[3]])); for (const [a, b, t] of raios){ const c = [Math.round(a * 10), Math.round(b * 10), Math.floor(t / 6e5)].join(); now10.set(c, (now10.get(c) || 0) + 1); }
await writeFile(join(out, "agora.json"), JSON.stringify({ ate:fim, p:[...now10].map(([c, n]) => [...c.split(",").map(Number), n]).filter(p => p[2] * 6e5 + 3e5 > fim - H) }));
await writeFile(join(out, "indice.json"), JSON.stringify({ at:now, ate:fim, vistos:[...seen].filter(t => t * 1000 > fim - 3 * H), cob:ix.cob }));   // por último: só vale se o resto foi gravado
console.log(`${done.length} arquivos, ${bad} falhas, ${raios.length} raios, até ${local(fim).slice(0, 16)} (Brasília)`);
