// Focos de fogo das últimas 24 horas no Brasil, vistos por satélite (Programa Queimadas, INPE), somados em quadrados de uns 10 km.
// Uso: node scripts/queimadas.mjs saida.json. Se algo vier fora do esperado, para com erro e não grava.
import fs from "node:fs"; import path from "node:path";
const U = "https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv/diario/Brasil/focos_diario_br_", now = Date.now(), H = 36e5;
const get = async d => { for (let i = 0; ; i++) try { const r = await fetch(`${U}${d}.csv`, { signal:AbortSignal.timeout(90000) }); if (r.status === 404) return null; if (!r.ok) throw new Error(`${d}: ${r.status}`); return await r.text(); } catch (e){ if (i === 2) throw e; await new Promise(r => setTimeout(r, 5000)); } };
const days = [0, 1].map(k => new Date(now - k * 24 * H).toISOString().slice(0, 10).replaceAll("-", "")), T = await Promise.all(days.map(get));
if (!T[1]) throw new Error("falta o arquivo de ontem");   // o de hoje pode ainda não existir logo depois da meia-noite (UTC)
const C = new Map(); let n = 0, last = 0;
for (const t of T.filter(Boolean)){ const L = t.trim().split("\n"), h = L[0].trim().split(","), [a, b, c] = ["lat", "lon", "data_hora_gmt"].map(x => h.indexOf(x)); if (a < 0 || b < 0 || c < 0) throw new Error("colunas mudaram: " + L[0]);
  for (const l of L.slice(1)){ const x = l.split(","), la = +x[a], lo = +x[b], at = Date.parse(x[c].trim().replace(" ", "T") + "Z"); if (!isFinite(la) || !isFinite(lo) || !(at > now - 24 * H) || at > now + H) continue;
    const k = `${Math.round(la * 10)},${Math.round(lo * 10)}`, o = C.get(k) || [0, 0]; o[0]++; o[1] = Math.max(o[1], at); C.set(k, o); n++; last = Math.max(last, at); } }
if (!last || now - last > 12 * H) throw new Error("dados parados");
const f = process.argv[2] || "dados/queimadas.json"; fs.mkdirSync(path.dirname(f), { recursive:true });
fs.writeFileSync(f, JSON.stringify({ em:now, ate:last, q:[...C].map(([k, [q, at]]) => [...k.split(",").map(Number), q, Math.round((last - at) / H)]) }));
console.log(`${n} focos em ${C.size} quadrados, até ${new Date(last).toISOString()}`);
