import { identity, quoteInfo, syncOwner } from "../../price-service.js";
const send = (d, s = 200) =>
  Response.json(d, {
    status: s,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function GET(req) {
  const u = await identity(req, false);
  if (!u) return send({}, 403);
  return send(await quoteInfo(u));
}
export async function POST(req) {
  const u = await identity(req, true);
  if (!u) return send({}, 403);
  const result = await syncOwner(u);
  return send(result, result.ok ? 200 : result.code === "wait" ? 429 : 503);
}
