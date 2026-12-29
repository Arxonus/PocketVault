import {
  identity,
  quoteInfo,
  syncOwner,
  collectionSource,
} from "../price-service.js";
const noArgs = { type: "object", properties: {}, additionalProperties: false };
const tools = [
  {
    name: "pocketvault_price_status",
    description:
      "Owner only. Current date in Athens, last private price check, counts and public collection source for the owner's price check. No holdings.",
    inputSchema: noArgs,
    annotations: { readOnlyHint: true },
  },
  {
    name: "pocketvault_refresh_prices",
    description:
      "Owner only. Update today's private valuations once from the configured public collection, only for matching offers. Returns status and counts. By default fetch directly. Optionally supply a complete recent personal snapshot JSON from the verified collection reader.",
    inputSchema: {
      type: "object",
      properties: {
        snapshot: {
          type: "string",
          description:
            "Optional complete owner snapshot as JSON. Omit for direct refresh.",
        },
      },
      additionalProperties: false,
    },
  },
];
const version = "2026-07-28";
const capabilities = { tools: {} },
  serverInfo = { name: "PocketVault", version: "1.0.0" };
export async function POST(req) {
  if (
    !req.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 230000
  )
    return new Response(null, { status: 415 });
  const body = await req.json().catch(() => null);
  const id = body?.id ?? null,
    method = body?.method;
  const answer = (obj) =>
    Response.json(
      { jsonrpc: "2.0", id, ...obj },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  const error = (code, message) => answer({ error: { code, message } });
  const send = (result) => answer({ result });
  if (method === "server/discover")
    return send({
      supportedVersions: [version, "2025-11-25", "2025-06-18", "2025-03-26"],
      capabilities,
      serverInfo,
    });
  if (method === "initialize")
    return send({
      protocolVersion: body.params?.protocolVersion || version,
      capabilities,
      serverInfo,
    });
  if (method === "tools/list") return send({ tools });
  if (method === "ping") return send({});
  if (method?.startsWith("notifications/"))
    return new Response(null, { status: 202 });
  if (method !== "tools/call") return error(-32601, "Unsupported method");
  const result = (data, isError = false) =>
    send({ content: [{ type: "text", text: JSON.stringify(data) }], isError });
  const u = await identity(req, false);
  if (!u) return result({ code: "denied" }, true);
  try {
    const args = body.params?.arguments || {};
    if (body.params?.name === tools[0].name)
      return result({ ...(await quoteInfo(u)), source: collectionSource() });
    if (body.params?.name !== tools[1].name)
      return error(-32602, "Unknown tool");
    if (
      args.snapshot != null &&
      (typeof args.snapshot !== "string" || args.snapshot.length > 175000)
    )
      return error(-32602, "Invalid size");
    const res = await syncOwner(
      u,
      args.snapshot ? JSON.parse(args.snapshot) : null,
    );
    return result(res, !res.ok);
  } catch {
    return result({ code: "unavailable" }, true);
  }
}
