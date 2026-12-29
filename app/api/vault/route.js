import { env } from "cloudflare:workers";
import { account, unpack } from "../../access";
const send = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
async function pack(data) {
  return new Response(
    new Blob([JSON.stringify(data)])
      .stream()
      .pipeThrough(new CompressionStream("gzip")),
  ).arrayBuffer();
}
const empty = {
  items: [],
  wishes: [],
  events: [],
  tasks: [],
  series: [],
  points: [],
  categories: [],
  binders: [],
  rates: [-2, 3, 7],
  scenario: 1,
};
export async function GET(req) {
  const user = await account();
  if (!user) return send({}, 401);
  const { owner, primary, scope } = user;
  const revOnly = new URL(req.url).searchParams.has("rev");
  const table = primary ? "vaults" : "member_vaults";
  const q = env.DB.prepare(
    revOnly
      ? `SELECT rev FROM ${table} WHERE owner=?`
      : `SELECT rev,payload FROM ${table} WHERE owner=?`,
  ).bind(owner);
  let row = await q.first();
  if (!row && !primary && !revOnly) {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO member_vaults(owner,rev,payload,updated) VALUES (?,1,?,?)",
    )
      .bind(owner, await pack(empty), new Date().toISOString())
      .run();
    row = await q.first();
  }
  if (!row) return send({}, 403);
  return send(
    revOnly
      ? { rev: row.rev, scope }
      : { rev: row.rev, scope, primary, data: await unpack(row.payload) },
  );
}
export async function PUT(req) {
  const user = await account();
  if (
    !user ||
    req.headers.get("x-vault") !== "save" ||
    req.headers.get("x-vault-scope") !== user.scope
  )
    return send({}, 403);
  const table = user.primary ? "vaults" : "member_vaults";
  if (Number(req.headers.get("content-length")) > 16 * 1024 * 1024)
    return send({}, 413);
  const { rev, data } = (await req.json().catch(() => null)) || {};
  if (
    !Number.isInteger(rev) ||
    !data ||
    ![
      "items",
      "wishes",
      "events",
      "tasks",
      "series",
      "points",
      "categories",
      "binders",
    ].every((k) => Array.isArray(data[k])) ||
    !Array.isArray(data.rates) ||
    (data.profileName != null &&
      (typeof data.profileName !== "string" ||
        data.profileName.length > 28 ||
        (!user.primary &&
          data.profileName.trim().toLowerCase() === "collector"))) ||
    data.items.some(
      (x) =>
        !x?.id ||
        typeof x.name !== "string" ||
        !x.name ||
        [x.prices, x.pastValues].some(
          (rows) =>
            rows != null &&
            (!Array.isArray(rows) ||
              rows.length > 20000 ||
              rows.some(
                (p) =>
                  !p ||
                  !Number.isFinite(p.time) ||
                  p.time <= 0 ||
                  p.time > 8640000000000000 ||
                  (p.value != null && !Number.isFinite(p.value)),
              )),
        ),
    ) ||
    new Set(data.items.map((x) => x.id)).size !== data.items.length
  )
    return send({}, 422);
  const buf = await pack(data);
  if (buf.byteLength > 1920000) return send({}, 413);
  const { meta } = await env.DB.prepare(
    `UPDATE ${table} SET rev=rev+1,payload=?,updated=? WHERE owner=? AND rev=?`,
  )
    .bind(buf, new Date().toISOString(), user.owner, rev)
    .run();
  return meta.changes ? send({ rev: rev + 1 }) : send({}, 409);
}
