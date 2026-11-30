export async function onRequest({ request, env }) {
  const u = new URL(request.url);
  if (!env.DB || !env.STATS_KEY || u.searchParams.get("k") !== env.STATS_KEY) return new Response("no", { status: 403 });
  const days = Math.min(400, Math.max(1, +(u.searchParams.get("days") || 7)));
  const since = new Date(Date.now() + 6 * 3600e3 - (days - 1) * 86400e3).toISOString().slice(0, 10);
  const s = u.searchParams.get("s");
  let q = "SELECT slug, ev, SUM(n) AS n FROM hits WHERE day >= ?1" + (s ? " AND slug = ?2" : "") + " GROUP BY slug, ev";
  try {
    const r = await (s ? env.DB.prepare(q).bind(since, s) : env.DB.prepare(q).bind(since)).all();
    const out = {};
    for (const row of r.results) { (out[row.slug] = out[row.slug] || {})[row.ev] = row.n; }
    return Response.json(out);
  } catch (x) { return Response.json({}); }
}
