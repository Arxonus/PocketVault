import { env } from "cloudflare:workers";
import { account } from "../../access";
import { getChatGPTUser } from "../../chatgpt-auth";
export async function POST(req) {
  const u = await account();
  if (
    !u ||
    req.headers.get("x-vault") !== "upload" ||
    req.headers.get("x-vault-scope") !== u.scope
  )
    return new Response(null, { status: 403 });
  const type = req.headers.get("content-type"),
    id = crypto.randomUUID();
  if (
    ![
      "image/jpeg",
      "image/webp",
      "image/png",
      "image/gif",
      "image/avif",
    ].includes(type)
  )
    return new Response(null, { status: 415 });
  if (+req.headers.get("content-length") > 12 * 1024 * 1024)
    return new Response(null, { status: 413 });
  const blob = await req.arrayBuffer();
  if (blob.byteLength > 12 * 1024 * 1024 || !blob.byteLength)
    return new Response(null, { status: 413 });
  await env.BUCKET.put(u.owner + "/" + id, blob, {
    httpMetadata: { contentType: type },
  });
  return Response.json({ url: "/api/media?id=" + id });
}
export async function GET(req) {
  const u = await getChatGPTUser(),
    id = new URL(req.url).searchParams.get("id");
  if (!u || !/^[a-f0-9-]{36}$/.test(id))
    return new Response(null, { status: 403 });
  const file = await env.BUCKET.get(u.userId + "/" + id);
  return file
    ? new Response(file.body, {
        headers: {
          "Content-Type": file.httpMetadata.contentType,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": "default-src 'none'; sandbox",
        },
      })
    : new Response(null, { status: 404 });
}
