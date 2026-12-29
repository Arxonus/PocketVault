// Run from the repository root with Node 24. No network or production data.
import { readFileSync, readdirSync } from "node:fs";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
const db = new DatabaseSync(":memory:");
for (const f of readdirSync("drizzle")
  .filter((x) => x.endsWith(".sql"))
  .sort())
  db.exec(readFileSync("drizzle/" + f, "utf8"));
const files = new Map();
globalThis.fixtureEnv = {
  VAULT_OWNER_EMAIL: "owner@example.invalid",
  DB: {
    prepare(q) {
      const stmt = db.prepare(q);
      let p = [];
      return {
        bind(...args) {
          p = args.map((x) =>
            x instanceof ArrayBuffer ? new Uint8Array(x) : x,
          );
          return this;
        },
        first() {
          return stmt.get(...p);
        },
        run() {
          return { meta: stmt.run(...p) };
        },
      };
    },
  },
  BUCKET: {
    put(k, body, opt) {
      files.set(k, { body, ...opt });
    },
    get(k) {
      return files.get(k);
    },
  },
};
const seed = {
  items: [
    {
      id: "s",
      name: "Showcase",
      pc: 17,
      source: "PriceCharting",
      privateQuote: {
        eur: 123.45,
        at: 1700000000000,
        history: [[1700000000000, 123.45]],
      },
      notes: "SECRET",
      serial: "SECRET",
      buy: { price: 10 },
      photos: ["/api/media?id=SECRET"],
    },
    { id: "h", name: "Hidden", hidden: true },
    { id: "a", name: "Archive", archived: true },
  ],
  events: [],
  tasks: [],
  categories: [],
  wishes: [],
  points: [],
  series: [],
  rates: [-2, 3, 7],
  binders: [],
};
const virtual = {
  "cloudflare:workers": "export const env=globalThis.fixtureEnv",
  "chatgpt-auth": "export const getChatGPTUser=async()=>globalThis.identity",
  "initial.json": "export default " + JSON.stringify(seed),
};
const hooks = registerHooks({
  resolve(spec, ctx, next) {
    const name = spec.split("/").at(-1);
    if (Object.hasOwn(virtual, name))
      return { url: "fixture:" + name, shortCircuit: true };
    if (["model", "access"].includes(name)) return next(spec + ".js", ctx);
    return next(spec, ctx);
  },
  load(url, ctx, next) {
    if (url.startsWith("fixture:"))
      return {
        format: "module",
        source: virtual[url.slice(8)],
        shortCircuit: true,
      };
    return next(url, ctx);
  },
});
const vault = await import("../app/api/vault/route.js"),
  media = await import("../app/api/media/route.js"),
  gallery = await import("../app/api/gallery/route.js");
hooks.deregister();
const owner = { userId: "p", email: "owner@example.invalid" },
  a = { userId: "a", email: "a@example.invalid" },
  b = { userId: "b", email: "b@example.invalid" };
const request = (path, opts) =>
  new Request("https://example.invalid" + path, opts);
const load = async (u, path = "/api/vault") => {
  globalThis.identity = u;
  return vault.GET(request(path));
};
const write = async (u, state) => {
  globalThis.identity = u;
  return vault.PUT(
    request("/api/vault?owner=p", {
      method: "PUT",
      headers: { "x-vault": "save", "x-vault-scope": state.scope },
      body: JSON.stringify({ ...state, owner: "p", primary: true }),
    }),
  );
};
const upload = async (u, scope) => {
  globalThis.identity = u;
  return media.POST(
    request("/api/media", {
      method: "POST",
      headers: {
        "x-vault": "upload",
        "x-vault-scope": scope,
        "content-type": "image/png",
      },
      body: "image",
    }),
  );
};
const read = async (u, url) => {
  globalThis.identity = u;
  return media.GET(request(url));
};
const publicRows = async () => (await (await gallery.GET()).json()).items;
assert.equal((await load(null)).status, 401);
assert.equal((await write(null, { scope: "" })).status, 403);
const stateA = await (await load(a)).json();
assert.equal(stateA.primary, false);
for (const key of [
  "items",
  "events",
  "wishes",
  "tasks",
  "series",
  "points",
  "categories",
  "binders",
])
  assert.deepEqual(stateA.data[key], []);
const pub = await publicRows();
assert.deepEqual(
  pub.map((i) => i.name),
  ["Showcase"],
);
assert(!JSON.stringify(pub).includes("SECRET"));
assert.equal(pub[0].value, 17);
assert.deepEqual(pub[0].timeline, []);
assert(!JSON.stringify(pub).includes("123.45"));
const stateOwner = await (await load(owner)).json();
assert.equal(stateOwner.primary, true);
assert.equal(stateOwner.data.items.length, 3);
const stateB = await (await load(b)).json();
assert.notEqual(stateA.scope, stateB.scope);
assert.equal(stateA.rev, stateB.rev);
stateA.data.items.push({
  id: "same",
  name: "First private",
  source: "Προσωπική εκτίμηση",
  personal: 11,
});
stateB.data.items.push({ id: "same", name: "Second private" });
assert.equal((await write(b, stateA)).status, 403);
assert.equal((await write(a, stateOwner)).status, 403);
assert.equal((await write(owner, stateB)).status, 403);
assert.equal((await write(a, stateA)).status, 200);
assert.equal((await write(a, stateA)).status, 409);
assert.equal((await write(b, stateB)).status, 200);
assert.equal(
  (await (await load(a, "/api/vault?owner=p")).json()).data.items[0].name,
  "First private",
);
assert.equal(
  (await (await load(b)).json()).data.items[0].name,
  "Second private",
);
assert.equal((await (await load(b, "/api/vault?rev=1")).json()).rev, 2);
assert.equal((await (await load(owner)).json()).rev, 1);
assert.equal((await upload(a, stateB.scope)).status, 403);
const { url } = await (await upload(a, stateA.scope)).json();
assert.equal((await read(null, url)).status, 403);
assert.equal((await read(b, url)).status, 404);
assert.equal((await read(owner, url)).status, 404);
const image = await read(a, url);
assert.equal(await image.text(), "image");
assert(image.headers.get("cache-control").includes("no-store"));
assert.deepEqual(await publicRows(), pub);
stateOwner.data.items[0].hidden = true;
assert.equal((await write(owner, stateOwner)).status, 200);
assert.deepEqual(await publicRows(), []);
assert.equal(
  (await (await load({ ...a, email: owner.email })).json()).primary,
  false,
);
assert.equal(db.prepare("SELECT count(*) as n FROM vaults").get().n, 1);
assert.equal(db.prepare("SELECT count(*) as n FROM member_vaults").get().n, 2);
console.log(
  "Passed: primary claim, empty accounts, owner scoping, stale sessions and saves, media isolation, public field and visibility filters.",
);

const { priceTimeline, priorQuote, seriesWindow } = await import(
  "../app/model.js"
);
const item = {
  source: "PriceCharting",
  usd: 100,
  pc: 93.7758,
  priceDate: "2026-12-29",
  change: 4.5,
};
assert(Math.abs(priorQuote(item) - 89.2758) < 0.00001);
assert.equal(priceTimeline(item).length, 1);
const quotes = priceTimeline({
  ...item,
  pastValues: [
    { time: Date.parse("2026-12-28"), value: 70 },
    { time: Date.parse("2025-12-27"), value: 55 },
  ],
});
assert.deepEqual(
  quotes.map((p) => p.eur),
  [55, 70, 93.7758],
);
assert.deepEqual(
  seriesWindow(quotes, 7).map((p) => p.eur),
  [70, 93.7758],
);
assert.equal(seriesWindow(quotes, Infinity).length, 3);
assert.equal(
  priorQuote({ ...item, source: "Προσωπική εκτίμηση", personal: 35 }),
  null,
);
assert.equal(priceTimeline({ pc: null, priceDate: "2026-12-29" }).length, 0);
console.log(
  "Passed: dated values, undated comparison, no quote, period filters.",
);

const { refreshPrices, validate } = await import("../app/price-sync.js");
const at = Date.now(),
  id = "t".repeat(26);
const sample = {
  at,
  pages: 1,
  expected: 1,
  rate: 0.9,
  rows: [[id, "101", "Loose", 11000]],
};
const match = { ...item, id, productId: "101", pcCondition: "Loose" };
const original = { ...seed, items: [match] };
const daily = refreshPrices(original, sample, at);
assert.equal(daily.items[0].privateQuote.eur, 99);
assert.equal(daily.items[0].pc, item.pc);
assert.equal(daily.quoteStatus.changed, 1);
assert.equal(refreshPrices(daily, sample, at), daily);
assert.throws(() => validate({ ...sample, at: 1 }, at), /stale/);
assert.throws(() => validate({ ...sample, expected: 2 }, at), /partial/);
assert.throws(
  () =>
    validate(
      { ...sample, expected: 2, rows: [...sample.rows, ...sample.rows] },
      at,
    ),
  /duplicate/,
);
assert.throws(
  () =>
    refreshPrices(
      original,
      { ...sample, rows: [[id, "101", "New", 10000]] },
      at,
    ),
  /mismatch/,
);
const paused = { ...match, id: "p".repeat(26), pcPaused: true };
const mix = refreshPrices(
  { ...original, items: [match, paused] },
  {
    ...sample,
    expected: 2,
    rows: [...sample.rows, [paused.id, "101", "Loose", 12000]],
  },
  at,
);
assert.equal(mix.items[1].privateQuote, undefined);
assert.equal(mix.quoteStatus.skipped, 1);
console.log(
  "Passed: daily price isolation, opt-out, stale, partial, duplicated and mismatched quotes.",
);
