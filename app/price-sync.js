// Public collection form reader. No cookies, credentials, paid API, redirects,
// per-product requests or visitor-provided hosts. A partial page invalidates the run.
import { active, known, total, val } from "./model.js";
const condition = new Map([
  ["Item, Box, and Manual", "CIB"],
  ["New Item, Box, and Manual", "New"],
  ["Item only", "Loose"],
  ["Box and Manual only", "Box + Manual"],
  ["Item and Box only", "Item + Box"],
  ["Boxed", "Boxed"],
  ["Loose/OOB", "Loose/OOB"],
]);
export const greekDay = (time = Date.now()) =>
  new Date(time).toLocaleDateString("sv-SE", { timeZone: "Europe/Athens" });
function requireOK(ok, code) {
  if (!ok) throw new Error(code);
}
export function readCollectionPage(text) {
  requireOK(
    typeof text === "string" &&
      text.length <= 2000000 &&
      !/cf-chl-|Just a moment\.\.\./i.test(text),
    "blocked",
  );
  const rate = Number(text.match(/"EUR":\s*([0-9.]+)/)?.[1]);
  requireOK(rate >= 0.45 && rate <= 1.7, "currency");
  const rows = [];
  for (const match of text.matchAll(
    /<tr\b[^>]*\bdata-offer-id="([^"]+)"[^>]*>([\s\S]*?)<\/tr>/gi,
  )) {
    const [, id, html] = match;
    const block = html.match(/<td class="price">([\s\S]*?)<\/td>/)?.[1] || "";
    const product = block.match(/href="\/game\/([0-9]+)"/)?.[1];
    const raw = block.match(/class="js-price">\s*([^<>]+?)\s*</)?.[1]?.trim();
    const included = html
      .match(/<td class="includes">([\s\S]*?)<\/td>/)?.[1]
      ?.replace(/\s+/g, " ")
      .trim();
    requireOK(
      /^[a-z0-9]{26}$/.test(id) && product && raw && included,
      "structure",
    );
    const amount =
      raw === "N/A"
        ? null
        : /^\$(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:\.[0-9]{2})?$/.test(raw)
          ? Math.round(Number(raw.slice(1).replaceAll(",", "")) * 100)
          : NaN;
    requireOK(
      amount === null ||
        (Number.isSafeInteger(amount) && amount >= 0 && amount <= 1000000000),
      "amount",
    );
    rows.push([
      id,
      product,
      condition.get(included) || "unknown",
      amount || null,
    ]);
  }
  requireOK(
    rows.length > 0 &&
      rows.length <= 50 &&
      rows.length === text.split("data-offer-id=").length - 1,
    "row-count",
  );
  const next = text.match(
    /<form\b[^>]*class="next_page"[^>]*>([\s\S]*?)<\/form>/i,
  );
  const cursor = next?.[1].match(/name="cursor"\s+value="([^"]+)"/)?.[1];
  requireOK(!next || /^[a-zA-Z0-9=_+-]{8,1500}$/.test(cursor || ""), "page");
  const chart = text.match(/VGPC\.chart_data\s*=\s*(\{[^\n]*\});/)?.[1];
  const count = chart ? JSON.parse(chart).count?.at(-1)?.[1] / 100 : null;
  return { rate, count, rows, cursor };
}
export function profileUrl(profile) {
  requireOK(/^[a-z0-9]{26}$/.test(profile || ""), "profile");
  const url = new URL("https://www.pricecharting.com/offers");
  url.searchParams.set("seller", profile);
  url.searchParams.set("status", "collection");
  return url.toString();
}
export async function collect(profile, request = fetch, pause = 750) {
  const url = profileUrl(profile),
    rows = [],
    seen = new Set();
  let cursor,
    expected,
    rate,
    pages = 0;
  do {
    requireOK(++pages <= 25 && !seen.has(cursor), "page-limit");
    seen.add(cursor);
    if (cursor && pause)
      await new Promise((resolve) => setTimeout(resolve, pause));
    const options = {
      redirect: "error",
      credentials: "omit",
      signal: AbortSignal.timeout(22000),
      headers: { Accept: "text/html" },
    };
    if (cursor) {
      options.method = "POST";
      options.body = new URLSearchParams({ cursor }).toString();
      options.headers["Content-Type"] = "application/x-www-form-urlencoded";
    }
    const res = await request(url, options);
    requireOK(
      res.ok && res.headers.get("content-type")?.includes("text/html"),
      res.status === 403 || res.status === 429 ? "blocked" : "source",
    );
    const page = readCollectionPage(await res.text());
    if (pages === 1) {
      expected = page.count;
      rate = page.rate;
    }
    requireOK(page.rate === rate, "rate-change");
    rows.push(...page.rows);
    cursor = page.cursor;
  } while (cursor);
  const result = { rows, expected, rate, pages, at: Date.now() };
  validate(result);
  return result;
}
export function validate(snapshot, now = Date.now()) {
  const { rows, expected, rate, pages, at } = snapshot || {};
  requireOK(
    Array.isArray(rows) &&
      Number.isSafeInteger(expected) &&
      expected > 0 &&
      expected <= 1000 &&
      rows.length === expected,
    "partial",
  );
  requireOK(
    Number.isSafeInteger(pages) &&
      pages >= 1 &&
      pages <= 25 &&
      Number.isFinite(rate) &&
      rate >= 0.45 &&
      rate <= 1.7,
    "page",
  );
  requireOK(
    Number.isSafeInteger(at) &&
      Math.abs(now - at) < 30 * 60000 &&
      greekDay(at) === greekDay(now),
    "stale",
  );
  const ids = new Set();
  for (const row of rows) {
    requireOK(Array.isArray(row) && row.length === 4, "row");
    const [key, product, grade, cents] = row;
    requireOK(
      typeof key === "string" && /^[a-z0-9]{26}$/.test(key) && !ids.has(key),
      "duplicate",
    );
    requireOK(
      typeof product === "string" &&
        /^\d{1,12}$/.test(product) &&
        typeof grade === "string" &&
        grade.length <= 20,
      "reference",
    );
    requireOK(
      cents === null ||
        (Number.isSafeInteger(cents) && cents > 0 && cents <= 1000000000),
      "amount",
    );
    ids.add(key);
  }
}
export function refreshPrices(d, snapshot, now = Date.now()) {
  validate(snapshot, now);
  const { rows, rate, pages, at } = snapshot;
  const day = greekDay(at);
  if (d.quoteStatus?.day >= day) return d;
  const index = new Map(rows.map(([id, ...rest]) => [id, rest]));
  const status = {
    day,
    at,
    rate,
    pages,
    total: rows.length,
    matched: 0,
    priced: 0,
    missing: 0,
    skipped: 0,
    changed: 0,
    unmatched: 0,
    held: 0,
  };
  const changed = [];
  const items = d.items.map((i) => {
    if (!active(i) || !i.pcCondition || !i.productId) return i;
    const entry = index.get(i.id);
    if (
      !entry ||
      String(i.productId) !== entry[0] ||
      i.pcCondition !== entry[1] ||
      entry[1] === "unknown"
    ) {
      status.unmatched++;
      return i;
    }
    status.matched++;
    if (i.pcPaused || i.source !== "PriceCharting" || i.excluded) {
      status.skipped++;
      return i;
    }
    const cents = entry[2];
    if (!cents) {
      status.missing++;
      return i;
    }
    const prior = i.privateQuote;
    const usd = cents / 100;
    const last = prior?.usd ?? i.usd;
    if (last > 0 && (usd > last * 4 || usd < last / 4)) {
      status.held++;
      return i;
    }
    const eur = Math.round(usd * rate * 1e8) / 1e8;
    const before = val(i);
    const different = before == null || Math.abs(before - eur) > 0.000001;
    const history = (prior?.history || []).slice();
    if (different) {
      status.changed++;
      changed.push(i.id);
      history.push([at, eur]);
    }
    status.priced++;
    return {
      ...i,
      privateQuote: {
        at,
        usd,
        eur,
        rate,
        history,
        delta: known(before) ? eur - before : null,
      },
    };
  });
  requireOK(
    status.matched &&
      status.matched >=
        Math.min(
          d.items.filter(
            (i) =>
              active(i) &&
              i.pcCondition &&
              i.productId &&
              /^[a-z0-9]{26}$/.test(i.id),
          ).length,
          rows.length,
        ) *
          0.8,
    "mismatch",
  );
  requireOK(
    status.priced > 0 &&
      status.priced >= 0.75 * (status.matched - status.skipped),
    "incomplete",
  );
  const live = items.filter(active),
    amount = total(live, val) ?? 0;
  const newPoint = { time: at, count: live.length, eur: amount };
  const points = d.points.slice();
  if (
    !points.length ||
    greekDay(points.at(-1).time) !== day ||
    Math.abs(points.at(-1).eur - amount) > 0.000001
  )
    points.push(newPoint);
  return {
    ...d,
    items,
    points,
    quoteStatus: status,
    events: changed.length
      ? [
          {
            time: new Date(at).toISOString(),
            title: "PriceCharting · " + status.changed + " ενημερώσεις τιμών",
            ids: changed,
          },
          ...d.events,
        ]
      : d.events,
  };
}
