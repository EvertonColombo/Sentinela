// Resumo do El Niño / La Niña a partir de três páginas da NOAA (Climate Prediction Center). Uso: node scripts/elnino.mjs saida.json
// Se algo vier fora do esperado, para com erro e não grava: a página segue com o arquivo anterior.
import fs from "node:fs"; import path from "node:path";
const B = "https://www.cpc.ncep.noaa.gov/", S = ["DJF","JFM","FMA","MAM","AMJ","MJJ","JJA","JAS","ASO","SON","OND","NDJ"];
const M = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const need = (ok, m) => { if (!ok) throw new Error(m); };
const get = async u => { for (let i = 0; ; i++) try { const r = await fetch(B + u, { signal:AbortSignal.timeout(60000) }); need(r.ok, `${u}: ${r.status}`); return await r.text(); } catch (e){ if (i === 2) throw e; await new Promise(r => setTimeout(r, 5000)); } };
const plain = h => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "").replace(/<[^>]+>/g, " ").replace(/&ntilde;/gi, "ñ").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ");
const day = t => { const m = t.match(/(\d{1,2}) ([A-Z][a-z]+) (\d{4})/); return m && M.includes(m[2]) ? `${m[3]}-${String(M.indexOf(m[2]) + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}` : null; };

const [oni, str, disc] = await Promise.all(["data/indices/RONI.ascii.txt", "products/analysis_monitoring/enso/roni/strengths/", "products/analysis_monitoring/enso_advisory/ensodisc.shtml"].map(get));
// índice RONI: média de 3 meses, desde DJF de 1950, sem buracos
const v = oni.trim().split("\n").slice(1).map((l, i) => { const [s, y, x] = l.trim().split(/\s+/); need(s === S[i % 12] && +y === 1950 + Math.floor(i / 12) && Math.abs(+x) < 5, `RONI, linha ${i + 2}: ${l}`); return +x; });
need(v.length > 900, "RONI curto demais");
// chance de cada força nos próximos 9 trimestres, de La Niña muito forte (1ª) a El Niño muito forte (9ª)
const t = plain(str), iss = t.match(/Issued ([A-Z][a-z]+) (\d{4})/); need(iss && M.includes(iss[1]), "sem data na tabela de força");
const prev = [...t.slice(t.indexOf("Strength Probabilities data for")).matchAll(/\b([A-Z]{3}) [A-Z][a-z]{2} [A-Z][a-z]{2} [A-Z][a-z]{2}((?: \d{1,3}){9})(?= )/g)].map(m => [S.indexOf(m[1]), ...m[2].trim().split(" ").map(Number)]);
need(prev.length === 9 && prev.every((p, i) => p[0] === (prev[0][0] + i) % 12 && Math.abs(p.slice(1).reduce((a, b) => a + b) - 100) <= 4), "tabela de força fora do formato");
// boletim mensal: situação do alerta e datas
const d = plain(disc), st = d.match(/ENSO Alert System Status:\s*(.+?)\s*Synopsis/i)?.[1]; need(st && st.length < 90, "sem a situação do alerta");
const out = { em:Date.now(), roni:v, prev, prevEm:`${iss[2]}-${String(M.indexOf(iss[1]) + 1).padStart(2, "0")}`, aviso:st.normalize("NFC"), boletim:day(d.slice(d.search(/issued by/i))), prox:day(d.slice(d.search(/next ENSO Diagnostics? Discussion/i))) };
need(out.boletim, "sem a data do boletim");
const f = process.argv[2] || "dados/elnino.json"; fs.mkdirSync(path.dirname(f), { recursive:true }); fs.writeFileSync(f, JSON.stringify(out));
console.log(`${v.length} trimestres, último ${S[(v.length - 1) % 12]} ${v.at(-1)}; aviso: ${out.aviso}; boletim ${out.boletim}, próximo ${out.prox}`);
