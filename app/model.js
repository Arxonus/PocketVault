export const id = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
export const today = () => new Date().toLocaleDateString("sv-SE");
export const date = (t) =>
  t
    ? new Date(t).toLocaleDateString("el-GR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
export const num = (n) =>
  n == null || n === "" || !Number.isFinite(+n) ? null : +n;
const euros = new Intl.NumberFormat("el-GR", {
  style: "currency",
  currency: "EUR",
  useGrouping: "always",
});
export const euro = (n) => (num(n) == null ? "—" : euros.format(n));
export const pct = (n) =>
  num(n) == null
    ? "—"
    : (+n).toLocaleString("el-GR", { maximumFractionDigits: 2 }) + "%";
export const tone = (n) => (n > 0 ? "gain" : n < 0 ? "loss" : "");
export const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
export const title = (i) => i?.name?.replace(/pokemon/gi, "Pokémon") || "—";
export const matches = (i, q) =>
  norm(
    [
      i.name,
      i.platform,
      i.brand,
      i.franchise,
      i.serial,
      i.barcode,
      i.cardNo,
      i.setCode,
      i.binder,
      ...(i.tags || []),
    ].join(" "),
  ).includes(norm(q));
export const known = (x) => num(x) != null;
export const sum = (arr, f) => arr.reduce((s, i) => s + (num(f(i)) ?? 0), 0);
export const total = (arr, f) =>
  arr.some((i) => known(f(i))) ? sum(arr, f) : null;
export const active = (i) => !i.archived && !i.trash && !i.sale;
export const keyFor = (i) =>
  i.productId ||
  norm([i.name, i.platform, i.edition, i.setCode, i.cardNo].join("|"));
export const photo = (i) => i?.photos?.[0] || i?.cover;
export const cats = [
  "Παιχνίδια",
  "Κονσόλες",
  "Οδηγοί",
  "Αξεσουάρ",
  "Figures & Funko Pop",
  "Κάρτες",
  "Collector's Editions",
  "Steelbooks",
  "Άλλο",
];
export const brands = [
  "Nintendo",
  "PlayStation",
  "Xbox",
  "PC Gaming",
  "Sega",
  "Άλλο",
];
export const platforms = [
  "Game Boy",
  "Game Boy Color",
  "Game Boy Advance",
  "Game Boy Advance SP",
  "Nintendo DS",
  "DS Lite",
  "DSi",
  "3DS",
  "3DS XL",
  "New 3DS",
  "New 3DS XL",
  "2DS",
  "New 2DS XL",
  "GameCube",
  "Wii",
  "Nintendo 64",
  "Switch",
  "Switch Lite",
  "Switch OLED",
  "Switch 2",
  "NES",
  "SNES",
  "PlayStation",
  "PlayStation 2",
  "PlayStation 3",
  "PlayStation 4",
  "PlayStation 5",
  "PSP",
  "PS Vita",
  "Xbox",
  "Xbox 360",
  "Xbox One",
  "Xbox Series X",
  "PC",
];
export const conditions = [
  "Unverified",
  "Sealed",
  "Mint",
  "Near Mint",
  "Excellent",
  "Very Good",
  "Good",
  "Fair",
  "Poor",
  "Damaged",
];
export const complete = [
  "CIB",
  "Loose",
  "Box Only",
  "Manual Only",
  "Box + Manual",
  "Complete with Extras",
  "Incomplete",
  "Factory Sealed",
];
export const regions = ["PAL", "USA", "JAP", "Other"];
export const priorities = ["Υψηλή", "Μεσαία", "Χαμηλή"];
export const risk = ["Χαμηλή", "Μεσαία", "Υψηλή"];
export const checks = {
  Κονσόλες:
    "Αυθεντική κονσόλα|Αυθεντικό κέλυφος|Αυθεντικό κουτί|Matching Serial Numbers|Αυθεντικό manual|Αυθεντικός φορτιστής|Αυθεντικό stylus|Inserts|Εσωτερική συσκευασία|Έλεγχος οθονών|Έλεγχος μπαταρίας|Έλεγχος λειτουργίας",
  Κάρτες:
    "Authenticity|Centering|Corners|Edges|Surface|Scratches|Whitening|Creases",
  Παιχνίδια:
    "Αυθεντική κασέτα ή δίσκος|Αυθεντικό κουτί|Αυθεντικό manual|Inserts|Matching Region|Έλεγχος PCB|Έλεγχος ετικέτας|Λειτουργικό save|Έλεγχος μπαταρίας|Πρόσθετα αξεσουάρ",
};
export const market = [
  "PriceCharting",
  "eBay Completed Sales",
  "eBay Active Listings",
  "Ελληνικές πωλήσεις",
  "Ελληνικές αγγελίες",
  "Vinted",
  "Vendora",
  "Facebook Marketplace",
  "Ευρωπαϊκή αγορά",
  "Προσωπική εκτίμηση",
  "Διάμεσος πωλήσεων",
  "Excel Pokémon",
];
export const sold = (cs) =>
  (cs || [])
    .filter((c) => c.type === "Sold" && known(c.price))
    .map((c) => +c.price)
    .sort((a, b) => a - b);
export function median(a) {
  let n = a.length;
  return n ? (a[Math.floor(n / 2)] + a[Math.floor((n - 1) / 2)]) / 2 : null;
}
export function currentPrivateQuote(i) {
  return i.source === "PriceCharting" &&
    !i.pcPaused &&
    !i.excluded &&
    known(i.privateQuote?.eur)
    ? i.privateQuote
    : null;
}
export function displayedPriceDate(i) {
  return currentPrivateQuote(i)?.at || i.priceDate;
}
export function quote(i, s = i.source || "PriceCharting") {
  if (s === market[0]) return num(currentPrivateQuote(i)?.eur ?? i.pc);
  if (s === market[9]) return num(i.personal);
  if (s === market[10]) return median(sold(i.comps));
  if (s === market[11]) return num(i.excel);
  return num(
    (i.comps || [])
      .filter((c) => c.market === s)
      .sort((a, b) => b.date.localeCompare(a.date))[0]?.price,
  );
}
export const val = (i) => (i.excluded ? null : quote(i));
export const cost = (i) => {
  let b = i.buy;
  return !known(b?.price) || (b.currency !== "EUR" && !known(b.fx))
    ? null
    : Math.round(
        (b.price * (b.currency === "EUR" ? 1 : b.fx) +
          sum(["ship", "tax", "customs", "extra"], (k) => b[k])) *
          100,
      ) / 100;
};
export const net = (i) =>
  i.sale ? i.sale.price - (+i.sale.fees || 0) - (+i.sale.ship || 0) : null;
export const gain = (i) =>
  cost(i) == null || (net(i) ?? val(i)) == null
    ? null
    : (net(i) ?? val(i)) - cost(i);
export const roi = (i) =>
  cost(i) && gain(i) != null ? (gain(i) / cost(i)) * 100 : null;
export const rate = (i, d, k = d.scenario) => num(i.rates?.[k]) ?? d.rates[k];
export const forecast = (i, d, y = 2030, k = d.scenario) =>
  val(i) == null
    ? null
    : val(i) *
      Math.pow(
        1 + rate(i, d, k) / 100,
        Math.max(0, y - new Date().getFullYear()),
      );
export const scenarios = ["Συντηρητικό", "Βασικό", "Αισιόδοξο"];
export const diff = (i) =>
  currentPrivateQuote(i)
    ? i.privateQuote.delta
    : i.prices?.length > 1 && i.prices.slice(-2).every((p) => known(p.value))
      ? i.prices.at(-1).value - i.prices.at(-2).value
      : i.source === "PriceCharting"
        ? i.change
        : null;
export const unique = (a) => [...new Set(a.filter(Boolean))];
export const safe = (u) => (/^https?:\/\//i.test(u || "") ? u : undefined);
export const links = (i) => {
  let q = encodeURIComponent(
    [i.name, i.platform, i.region, i.completeness].filter(Boolean).join(" "),
  );
  return {
    PriceCharting:
      safe(i.productUrl) ||
      "https://www.pricecharting.com/search-products?q=" + q,
    "eBay UK": "https://www.ebay.co.uk/sch/i.html?_nkw=" + q,
    "eBay UK Sold":
      "https://www.ebay.co.uk/sch/i.html?LH_Sold=1&LH_Complete=1&_nkw=" + q,
    "eBay DE": "https://www.ebay.de/sch/i.html?_nkw=" + q,
    "eBay USA": "https://www.ebay.com/sch/i.html?_nkw=" + q,
    Vinted: "https://www.vinted.gr/catalog?search_text=" + q,
    Vendora: "https://vendora.gr/search?query=" + q,
    Google: "https://www.google.com/search?q=" + q,
  };
};
export const groups = [
  "Pokémon",
  ...brands.slice(0, 4),
  "Yu-Gi-Oh! Cards",
  "Άλλες κάρτες",
  ...cats,
];
export function member(i, g) {
  return (
    !g ||
    i.category === g ||
    i.tags?.includes(g) ||
    i.brand === g ||
    i.franchise === g ||
    (g === "Yu-Gi-Oh! Cards" &&
      i.category === "Κάρτες" &&
      i.franchise === "Yu-Gi-Oh!") ||
    (g === "Άλλες κάρτες" &&
      i.category === "Κάρτες" &&
      !["Yu-Gi-Oh!", "Pokémon"].includes(i.franchise))
  );
}

// Only dated valuations enter a timeline. Never infer a date from a price delta.
export function priceTimeline(item) {
  const values = new Map();
  const add = (time, value) => {
    if (
      Number.isFinite(time) &&
      time > 0 &&
      time < 8640000000000000 &&
      known(value) &&
      typeof value !== "object" &&
      +value >= 0
    )
      values.set(time, +value);
  };
  for (const p of item.pastValues || []) add(p.time, p.value);
  for (const p of item.prices || []) add(p.time, p.value);
  const last = item.prices?.at(-1);
  const quoted = currentPrivateQuote(item);
  const base = quoted ? num(item.pc) : val(item);
  if (!last || num(last.value) !== base) {
    add(Date.parse(item.priceDate || item.updated), base);
  }
  if (quoted) {
    for (const [when, amount] of quoted.history || []) add(when, amount);
    if (
      quoted.history?.length ||
      Math.abs(quoted.at - Date.parse(item.priceDate || item.updated)) >=
        86400000
    )
      add(quoted.at, quoted.eur);
  }
  return [...values]
    .sort((a, b) => a[0] - b[0])
    .map(([time, eur]) => ({ time, eur }));
}
export function priorQuote(item) {
  if (
    currentPrivateQuote(item)?.history?.length ||
    !known(item.change) ||
    !known(item.usd) ||
    item.source !== "PriceCharting" ||
    !known(val(item)) ||
    item.prices?.length ||
    Math.abs(val(item) - item.usd * 0.937758) > 0.0001
  )
    return null;
  const before = val(item) - item.change;
  return before >= 0 ? before : null;
}
export function seriesWindow(timeline, days) {
  const end = timeline.at(-1)?.time;
  return timeline.filter((p) => p.time >= end - days * 86400000);
}
export function priceLink(id) {
  return /^[0-9]+$/.test(String(id))
    ? "https://www.pricecharting.com/game/" + id
    : null;
}
