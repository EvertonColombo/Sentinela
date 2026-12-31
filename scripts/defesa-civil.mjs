// Baixa os alertas públicos da Defesa Civil (feed nacional CAP 1.2, cerca de 17 MB) e grava um JSON pequeno, só com os vigentes.
// Uso: node scripts/defesa-civil.mjs saida.json
// Se algo falhar, sai com erro e não grava nada: a página mostra a hora do último arquivo bom, e nunca "sem alertas" por engano.
import { writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const FEED = "https://idapfile.mdr.gov.br/idap/api/rss/cap", TOL = 0.004;   // tolerância do contorno: cerca de 400 m
const ENT = { amp:"&", lt:"<", gt:">", quot:'"', apos:"'" };
const dec = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (m, d, h, n) => d ? String.fromCodePoint(+d) : h ? String.fromCodePoint(parseInt(h, 16)) : ENT[n] ?? m).replace(/\s+/g, " ").trim();
const tag = (x, t) => { const m = x.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`)); return m ? dec(m[1]) : ""; };

// Douglas-Peucker sem recursão
function simplify(p){
  if (p.length < 5) return p;
  const keep = new Uint8Array(p.length), st = [[0, p.length - 1]]; keep[0] = keep[p.length - 1] = 1;
  while (st.length){ const [a, b] = st.pop(), [ay, ax] = p[a], dy = p[b][0] - ay, dx = p[b][1] - ax, L = dx * dx + dy * dy; let md = 0, mi = 0;
    for (let i = a + 1; i < b; i++){ const t = L ? Math.max(0, Math.min(1, ((p[i][1] - ax) * dx + (p[i][0] - ay) * dy) / L)) : 0, d = Math.hypot(p[i][1] - ax - t * dx, p[i][0] - ay - t * dy); if (d > md){ md = d; mi = i; } }
    if (md > TOL){ keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return p.filter((_, i) => keep[i]);
}
export function parse(xml, now = Date.now()){
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [], gone = new Set(), out = [];
  if (!/<feed[\s>]/.test(xml) || !/<\/feed>\s*$/.test(xml)) throw new Error("feed incompleto");
  for (const e of entries){
    // cancelamento ou atualização tira de cena o alerta anterior
    if (/^(Cancel|Update)$/.test(tag(e, "msgType"))) for (const r of tag(e, "references").split(" ")) if (r) gone.add(r.split(",")[1] || r);
    if (tag(e, "status") !== "Actual" || tag(e, "msgType") === "Cancel") continue;
    const exp = Date.parse(tag(e, "expires")); if (!(exp > now)) continue;
    const polys = [...e.matchAll(/<polygon>([\s\S]*?)<\/polygon>/g)].map(m => m[1].trim().split(/\s+/).map(q => q.split(",").map(Number)).filter(q => q.length === 2 && q.every(Number.isFinite)))
      .filter(r => r.length > 3).map(r => simplify(r).map(q => q.map(v => +v.toFixed(3)))).filter(r => r.length > 3);
    if (!polys.length) continue;
    out.push({ id:tag(e, "identifier"), ev:tag(e, "event"), sev:tag(e, "severity"), urg:tag(e, "urgency"), sent:tag(e, "sent"), on:tag(e, "onset"), exp:tag(e, "expires"),
      who:tag(e, "senderName"), txt:tag(e, "description") || tag(e, "headline"), inst:tag(e, "instruction"), area:tag(e, "areaDesc"), polys });
  }
  return { total:entries.length, alerts:out.filter(a => !gone.has(a.id)) };
}
if (import.meta.url === `file://${process.argv[1]}`){
  const r = await fetch(FEED, { signal:AbortSignal.timeout(90000) }); if (!r.ok) throw new Error(`feed respondeu ${r.status}`);
  const { total, alerts } = parse(await r.text()), dest = process.argv[2] || "dados/defesa-civil.json";
  await mkdir(dirname(dest), { recursive:true });
  await writeFile(dest, JSON.stringify({ updated:new Date().toISOString(), source:FEED, alerts }));
  console.log(`${total} no feed, ${alerts.length} vigentes`);
}
