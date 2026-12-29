import { env } from "cloudflare:workers";
import { getChatGPTUser } from "./chatgpt-auth";
import initial from "./api/vault/initial.json";
const pendingOwner = "initial:pending-owner";

// Initialization takes only the sealed deployment data. No visitor input is stored.
export async function initialize() {
  const blob = await initialBytes();
  await env.DB.prepare(
    "INSERT OR IGNORE INTO vaults(owner,rev,payload,updated) SELECT ?,1,?,? WHERE NOT EXISTS (SELECT 1 FROM vaults)",
  )
    .bind(pendingOwner, blob, new Date().toISOString())
    .run();
}
export async function ownerUser(identity) {
  const u = identity ?? (await getChatGPTUser());
  if (!u) return null;
  const email =
    env.VAULT_OWNER_EMAIL || (import.meta.env.DEV ? "seedy@sites.test" : "");
  if (!email || u.email.trim().toLowerCase() !== email.trim().toLowerCase())
    return null;
  const check = env.DB.prepare("SELECT owner FROM vaults LIMIT 1");
  let record = await check.first();
  if (!record) await initialize();
  if (!record || record.owner === pendingOwner) {
    // Bind once, only after the configured owner has authenticated through Sites.
    await env.DB.prepare("UPDATE vaults SET owner=? WHERE owner=?")
      .bind(u.userId, pendingOwner)
      .run();
    record = await check.first();
  }
  return record?.owner === u.userId ? u : null;
}
// Derived only from the authenticated request. Scope also protects against
// submitting an old tab's data after a different user signs into this browser.
export async function account() {
  const identity = await getChatGPTUser();
  if (!identity) return null;
  const primary = Boolean(await ownerUser(identity));
  const owner = identity.userId;
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(JSON.stringify([primary, owner])),
  );
  const scope = Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  return { owner, primary, scope };
}

export async function unpack(bin) {
  return new Response(
    new Blob([new Uint8Array(bin)])
      .stream()
      .pipeThrough(new DecompressionStream("gzip")),
  ).json();
}
export async function initialBytes() {
  const decode = (s) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0));
  if (!initial.blob)
    return new Response(
      new Blob([JSON.stringify(initial)])
        .stream()
        .pipeThrough(new CompressionStream("gzip")),
    ).arrayBuffer();
  const bytes = decode(initial.blob);
  const key = await crypto.subtle.importKey(
    "raw",
    decode(env.VAULT_INITIAL_KEY),
    "AES-GCM",
    false,
    ["decrypt"],
  );
  return crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes.slice(0, 12) },
    key,
    bytes.slice(12),
  );
}
