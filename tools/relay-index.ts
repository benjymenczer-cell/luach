// Relay for the Luach app, so it can read files that their sites don't share with other web pages.
// ?f=YYYY/MM/name.pdf  -> Dirshu's Iyun HaAmud PDF from amudhayomi.com/wp-content/uploads (GET/HEAD, Range passed through)
// ?list=1             -> the list of Iyun HaAmud PDFs Dirshu has published (date, title, file)
// ?g=name.pdf         -> the Golders Green minyan list from ggbh.info/Timetable (short cache: it changes weekly)
// ?tl=collection      -> newest gilyonos of a Tashma collection (באר הפרשה, חוקי חיים): [{id, name, t}]
// ?tf=id              -> one gilyon PDF from tashma.co.il/gilyonot/file/{id}
// ?lh=data|special    -> Luach Hayom minyan list data (minyan.luachhayom.com)
const ORIGINS = ["https://benjymenczer-cell.github.io", "http://localhost:8765"];
const EXPOSE = "Content-Range, Content-Length, Accept-Ranges, Content-Type, Last-Modified";

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin") || "";
  const cors: Record<string, string> = {
    "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Range",
    "Access-Control-Expose-Headers": EXPOSE,
    "Vary": "Origin",
  };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: cors });
  const q = new URL(req.url).searchParams;

  if (q.get("list")) {
    const out: { date: string; title: string; f: string }[] = [];
    for (let page = 1; page <= 3; page++) {
      const r = await fetch(`https://amudhayomi.com/wp-json/wp/v2/media?search=iyun&mime_type=application/pdf&per_page=100&page=${page}&_fields=date,title,source_url`);
      if (!r.ok) break;
      const j = await r.json();
      for (const m of j) {
        const u = String(m.source_url || ""), k = u.indexOf("/wp-content/uploads/");
        if (k >= 0) out.push({ date: String(m.date).slice(0, 10), title: String(m.title?.rendered || ""), f: decodeURIComponent(u.slice(k + 20)) });
      }
      if (j.length < 100) break;
    }
    return new Response(JSON.stringify(out), { headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" } });
  }

  const lh = q.get("lh");
  if (lh != null) { // Luach Hayom's minyan list (minyan.luachhayom.com): the data file, or this week's Shabbos/Erev Shabbos lists
    const u = lh === "special" ? "https://minyan.luachhayom.com/api/special" : lh === "data" ? "https://minyan.luachhayom.com/data.json" : "";
    if (!u) return new Response("Not allowed", { status: 400, headers: cors });
    const r = await fetch(u, { headers: { "Cache-Control": "no-cache" } });
    if (!r.ok) return new Response("Upstream " + r.status, { status: 502, headers: cors });
    return new Response(await r.text(), { headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "public, max-age=900" } });
  }

  const tl = q.get("tl");
  if (tl != null) {
    if (!["באר הפרשה", "חוקי חיים"].includes(tl)) return new Response("Not allowed", { status: 400, headers: cors });
    const r = await fetch("https://tashma.co.il/gilyonot/g/" + encodeURIComponent(tl));
    if (!r.ok) return new Response("Upstream " + r.status, { status: 502, headers: cors });
    const html = await r.text(), m = html.match(/data-page="([^"]*)"/);
    if (!m) return new Response("No list", { status: 502, headers: cors });
    const page = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
    const seen = new Map<string, { id: string; name: string; t: string }>();
    for (const y of page.props?.years || []) for (const it of y.items || []) {
      const id = String(it.originalID || it.id);
      if (/^\d+$/.test(id) && String(it.fileExtension || "pdf") === "pdf") seen.set(id, { id, name: String(it.name || "").replace(/\.pdf$/i, ""), t: String(it.createdTime || "") });
    }
    const out = [...seen.values()].sort((a, b) => b.t.localeCompare(a.t)).slice(0, 30);
    return new Response(JSON.stringify(out), { headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "public, max-age=1800" } });
  }

  const tf = q.get("tf");
  if (tf != null) {
    if (!/^\d{1,9}$/.test(tf)) return new Response("Not allowed", { status: 400, headers: cors });
    const r = await fetch("https://tashma.co.il/gilyonot/file/" + tf);
    if (!r.ok || !(r.headers.get("Content-Type") || "").includes("pdf")) return new Response("Upstream " + r.status, { status: 502, headers: cors });
    const h = new Headers(cors);
    for (const k of ["Content-Length", "Content-Type", "Last-Modified"]) { const v = r.headers.get(k); if (v) h.set(k, v); }
    h.set("Cache-Control", "public, max-age=604800");
    return new Response(req.method === "HEAD" ? null : r.body, { status: 200, headers: h });
  }

  const g = q.get("g");
  if (g != null) {
    if (!/^[\w.-]+\.pdf$/i.test(g) || g.includes("..")) return new Response("Not allowed", { status: 400, headers: cors });
    const r = await fetch("https://www.ggbh.info/Timetable/" + encodeURIComponent(g), { headers: { "Cache-Control": "no-cache" } });
    if (!r.ok) return new Response("Upstream " + r.status, { status: 502, headers: cors });
    const h = new Headers(cors);
    for (const k of ["Content-Length", "Content-Type", "Last-Modified"]) { const v = r.headers.get(k); if (v) h.set(k, v); }
    h.set("Cache-Control", "public, max-age=900");
    return new Response(req.method === "HEAD" ? null : r.body, { status: 200, headers: h });
  }

  const f = q.get("f") || "";
  if (!/^20\d\d\/\d\d\/[^\/?#]+\.pdf$/i.test(f) || f.includes("..")) return new Response("Not allowed", { status: 400, headers: cors });
  const up: Record<string, string> = {};
  const range = req.headers.get("Range");
  if (range && /^bytes=\d*-\d*$/.test(range)) up["Range"] = range;
  const target = "https://amudhayomi.com/wp-content/uploads/" + f.split("/").map(encodeURIComponent).join("/");
  const r = await fetch(target, { method: req.method, headers: up });
  if (!r.ok && r.status !== 206) return new Response("Upstream " + r.status, { status: 502, headers: cors });
  const h = new Headers(cors);
  for (const k of ["Content-Range", "Content-Length", "Content-Type", "Last-Modified", "ETag"]) { const v = r.headers.get(k); if (v) h.set(k, v); }
  h.set("Accept-Ranges", "bytes");
  h.set("Cache-Control", "public, max-age=604800");
  return new Response(req.method === "HEAD" ? null : r.body, { status: r.status, headers: h });
});
