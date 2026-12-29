import { env } from "cloudflare:workers";
import { account, unpack } from "./access.js";
import { collect, greekDay, refreshPrices, profileUrl } from "./price-sync.js";
const messages = new Set([
  "stale",
  "profile",
  "blocked",
  "source",
  "row-count",
  "partial",
  "page-limit",
  "currency",
  "rate-change",
  "incomplete",
  "mismatch",
  "structure",
  "unavailable",
  "too-large",
  "conflict",
  "duplicate",
  "page",
  "amount",
]);
export async function identity(req, interactive) {
  const u = await account();
  if (
    !u?.primary ||
    (interactive &&
      (req.headers.get("x-vault") !== "quotes" ||
        req.headers.get("x-vault-scope") !== u.scope))
  )
    return null;
  return u;
}
async function packed(data) {
  return new Response(
    new Blob([JSON.stringify(data)])
      .stream()
      .pipeThrough(new CompressionStream("gzip")),
  ).arrayBuffer();
}
async function ownerRecord(owner) {
  const row = await env.DB.prepare(
    "SELECT rev,payload FROM vaults WHERE owner=?",
  )
    .bind(owner)
    .first();
  if (!row) throw Error("unavailable");
  return { rev: row.rev, data: await unpack(row.payload) };
}
export async function quoteInfo(u) {
  const { data } = await ownerRecord(u.owner);
  const job = await env.DB.prepare(
    "SELECT day,attempted,status FROM daily_price_job WHERE slot=1",
  ).first();
  return {
    last: data.quoteStatus || null,
    job: job || null,
    today: greekDay(),
    ready: !!env.PC_PROFILE,
  };
}
export async function syncOwner(
  u,
  provided = null,
  request = fetch,
  pause = 750,
) {
  if (!u?.primary || !u.owner) return { ok: false, code: "denied" };
  const start = Date.now(),
    day = greekDay(start);
  const prev = await ownerRecord(u.owner);
  if (prev.data.quoteStatus?.day >= day)
    return { ok: true, unchanged: true, summary: prev.data.quoteStatus };
  if (!env.PC_PROFILE) return { ok: false, code: "profile" };
  const claim = await env.DB.prepare(
    "INSERT INTO daily_price_job(slot,day,attempted,status) VALUES(1,?,?,'running') ON CONFLICT(slot) DO UPDATE SET day=excluded.day,attempted=excluded.attempted,status='running' WHERE daily_price_job.day<>excluded.day OR (daily_price_job.attempted < ? AND daily_price_job.status<>'done') OR (?=1 AND daily_price_job.status NOT IN ('running','done'))",
  )
    .bind(day, start, start - 15 * 60000, provided ? 1 : 0)
    .run();
  if (!claim.meta.changes) return { ok: false, code: "wait" };
  const finish = (code) =>
    env.DB.prepare(
      "UPDATE daily_price_job SET status=? WHERE slot=1 AND attempted=?",
    )
      .bind(code, start)
      .run();
  try {
    const snapshot =
      provided || (await collect(env.PC_PROFILE, request, pause));
    if (greekDay() !== day) throw Error("stale");
    for (let tries = 0; tries < 3; tries++) {
      const { data, rev } = await ownerRecord(u.owner);
      const updated = refreshPrices(data, snapshot);
      if (updated === data) {
        await finish("done");
        return { ok: true, unchanged: true, summary: data.quoteStatus };
      }
      const payload = await packed(updated);
      if (payload.byteLength > 1920000) throw Error("too-large");
      const result = await env.DB.prepare(
        "UPDATE vaults SET rev=rev+1,payload=?,updated=? WHERE owner=? AND rev=?",
      )
        .bind(payload, new Date().toISOString(), u.owner, rev)
        .run();
      if (!result.meta.changes) continue;
      await finish("done");
      const verify = await ownerRecord(u.owner);
      if (verify.data.quoteStatus?.day !== day) throw Error("conflict");
      return { ok: true, summary: verify.data.quoteStatus };
    }
    throw Error("conflict");
  } catch (e) {
    const code = messages.has(e.message) ? e.message : "source";
    await finish(code);
    return { ok: false, code };
  }
}
export function collectionSource() {
  return profileUrl(env.PC_PROFILE);
}
