export async function onRequest({ request, env }) {
  const u = new URL(request.url);
  const s = (u.searchParams.get("s") || "").slice(0, 80), e = (u.searchParams.get("e") || "").slice(0, 12);
  if (!env.DB || !/^[a-z0-9-]+$/.test(s) || !/^[a-z0-9]+$/.test(e)) return new Response(null, { status: 204 });
  const day = new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
  try {
    await env.DB.prepare("INSERT INTO hits (day, slug, ev, n) VALUES (?1, ?2, ?3, 1) " +
      "ON CONFLICT(day, slug, ev) DO UPDATE SET n = n + 1").bind(day, s, e).run();
  } catch (x) {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS hits (day TEXT, slug TEXT, ev TEXT, n INTEGER, PRIMARY KEY (day, slug, ev))").run();
    await env.DB.prepare("INSERT INTO hits (day, slug, ev, n) VALUES (?1, ?2, ?3, 1)").bind(day, s, e).run();
  }
  return new Response(null, { status: 204 });
}
