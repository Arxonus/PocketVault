import React, { useState } from "react";
import {
  useVault,
  groups,
  brands,
  cats,
  conditions,
  complete,
  platforms,
  regions,
  risk,
  unique,
  member,
  matches,
  keyFor,
  num,
  val,
  currentPrivateQuote,
  displayedPriceDate,
  cost,
  gain,
  net,
  roi,
  active,
  photo,
  euro,
  date,
  pct,
  tone,
  title,
  Icon,
  Btn,
  Field,
  fields,
  Tick,
  ItemRow,
  Tile,
  Fav,
  Cover,
  Save,
  Empty,
  known,
  sum,
  Tabs,
  Upload,
  Money,
  checks,
  scenarios,
  forecast,
  rate,
  market,
  median,
  sold,
  quote,
  Searches,
  safe,
  id,
  today,
  now,
  norm,
  priorities,
  total,
  upload,
} from "./core";
import {
  Download,
  FileUp,
  Archive,
  Trash2,
  Plus,
  Clock,
  Database,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
const columns = {
  name: "Όνομα",
  category: "Κατηγορία",
  platform: "Πλατφόρμα",
  franchise: "Franchise",
  brand: "Οικοσύστημα",
  condition: "Κατάσταση",
  completeness: "Πληρότητα",
  region: "Region",
  language: "Γλώσσα",
  edition: "Έκδοση",
  year: "Έτος",
  serial: "Serial",
  model: "Μοντέλο",
  barcode: "Barcode",
  auth: "Αυθεντικότητα",
  rarity: "Σπανιότητα",
  pc: "PriceCharting EUR",
  personal: "Προσωπική εκτίμηση",
  price: "Αγορά EUR",
  date: "Ημερομηνία αγοράς",
  target: "Στόχος",
  cardNo: "Card Number",
  setName: "Set Name",
  setCode: "Set Code",
  grader: "Grading Company",
  certificate: "Certification Number",
  binder: "Binder",
  qty: "Ποσότητα",
  notes: "Σημειώσεις",
  productId: "PriceCharting ID",
};
const aliases = {
  name: [
    "card name",
    "product-name",
    "ονομα / εκδοση",
    "title",
    "product name",
  ],
  pc: ["τιμη eur", "value eur", "pricecharting value"],
  platform: ["console-name", "console"],
  condition: ["condition"],
  price: ["cost", "purchase price"],
  qty: ["quantity"],
  cardNo: ["number"],
};
const download = (blob, name) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "PocketVault-" + today() + "." + name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
const rows = (d) =>
  d.items.map((i) => ({
    ...Object.fromEntries(
      Object.entries(columns).map(([k, v]) => [
        v,
        k === "price"
          ? cost(i)
          : k === "date"
            ? i.buy?.date
            : k === "qty"
              ? 1
              : (i[k] ?? ""),
      ]),
    ),
    ID: i.id,
    Ενότητες: i.tags?.join(", "),
    Στάδιο: i.trash
      ? "Κάδος"
      : i.archived
        ? "Αρχείο"
        : i.sale
          ? "Πωλημένο"
          : "Ενεργό",
    "Αξία EUR": val(i),
    "Ιδιωτική τιμή PriceCharting EUR": currentPrivateQuote(i)?.eur,
    "Ημερομηνία αποτίμησης": date(displayedPriceDate(i)),
    Πηγή: i.source,
    "Αποτίμηση 2030": forecast(i, d),
    Πώληση: i.sale?.price,
    Καθαρό: net(i),
    Κέρδος: gain(i),
    "ROI %": roi(i),
    Φωτογραφία: photo(i),
    "Τελευταία ενημέρωση": i.updated,
  }));
async function exportData(d, type) {
  if (type === "JSON")
    return download(
      new Blob([JSON.stringify(d, null, 2)], { type: "application/json" }),
      "json",
    );
  if (type === "ZIP") {
    const { zipSync, strToU8 } = await import("fflate"),
      data = JSON.stringify(d),
      zip = { "vault.json": strToU8(data) };
    const list = unique(
      data.match(/\/api\/media\?id=[a-f0-9-]+|\/covers\/[0-9]+\.jpg/g) || [],
    );
    const fetchImage = async (u) => {
      let r = await fetch(u);
      if (!r.ok) throw Error("Αδυναμία λήψης εικόνας.");
      zip[
        u.startsWith("/covers/")
          ? u.slice(1)
          : "media/" +
            u.split("=")[1] +
            "." +
            r.headers.get("content-type").split("/")[1]
      ] = new Uint8Array(await r.arrayBuffer());
    };
    for (let k = 0; k < list.length; k += 6)
      await Promise.all(list.slice(k, k + 6).map(fetchImage));
    return download(new Blob([zipSync(zip, { level: 1 })]), "zip");
  }
  if (type === "CSV") {
    const Papa = (await import("papaparse")).default;
    return download(
      new Blob(
        [
          "\ufeff" +
            Papa.unparse(rows(d), { delimiter: ";", escapeFormulae: true }),
        ],
        { type: "text/csv;charset=utf-8" },
      ),
      "csv",
    );
  }
  const Excel = (await import("exceljs")).default,
    book = new Excel.Workbook();
  for (let [name, a] of [
    ["Συλλογή", rows(d)],
    [
      "Αγορές",
      d.items
        .filter((x) => x.buy)
        .map((x) => ({ Όνομα: x.name, ...x.buy, Σύνολο: cost(x) })),
    ],
    [
      "Πωλήσεις",
      d.items
        .filter((x) => x.sale)
        .map((x) => ({ Όνομα: x.name, ...x.sale, Καθαρά: net(x) })),
    ],
    ["Wishlist", d.wishes],
    ["Εργασίες", d.tasks],
    [
      "Ιστορικό",
      d.points.map((x) => ({
        Ημερομηνία: new Date(x.time),
        Αξία: x.eur,
        Πλήθος: x.count,
      })),
    ],
  ]) {
    if (!a.length) continue;
    let sheet = book.addWorksheet(name, {
        views: [{ state: "frozen", ySplit: 1, xSplit: 1 }],
      }),
      keys = unique(a.flatMap((x) => Object.keys(x)));
    sheet.columns = keys.map((k, j) => ({
      header: k,
      key: k,
      width: j === 0 ? 48 : Math.max(k.length + 4, 20),
    }));
    sheet.addRows(
      a.map((x) =>
        Object.fromEntries(
          Object.entries(x).map(([k, v]) => [
            k,
            v && typeof v === "object" && !(v instanceof Date)
              ? JSON.stringify(v)
              : v,
          ]),
        ),
      ),
    );
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF5439A5" },
    };
    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: keys.length },
    };
  }
  download(new Blob([await book.xlsx.writeBuffer()]), "xlsx");
}
export function Settings() {
  let { d, list, open, save, toast, theme, changeTheme, primary, scope } =
      useVault(),
    [alias, A] = useState(d.profileName || ""),
    [cat, C] = useState(""),
    [busy, B] = useState("");
  const { checkPrices, checking, priceCheck } = useVault();
  const movements =
    primary && d.quoteStatus
      ? d.items
          .filter(
            (i) =>
              active(i) &&
              currentPrivateQuote(i)?.at === d.quoteStatus.at &&
              Math.abs(i.privateQuote.delta) > 0.000001,
          )
          .sort(
            (a, b) =>
              Math.abs(b.privateQuote.delta) - Math.abs(a.privateQuote.delta),
          )
      : [];
  const run = async (t) => {
    B(t);
    try {
      await exportData(d, t);
      toast("Η εξαγωγή ετοιμάστηκε.");
    } catch (err) {
      toast(err.message);
    } finally {
      B("");
    }
  };
  async function restore(file) {
    if (!file) return;
    try {
      let raw;
      if (file.name.endsWith(".zip")) {
        let { unzipSync, strFromU8 } = await import("fflate"),
          zip = unzipSync(new Uint8Array(await file.arrayBuffer()));
        raw = strFromU8(zip["vault.json"]);
        if (
          !confirm(
            "Επαναφορά αντιγράφου με αντικατάσταση των τρεχόντων καταχωρίσεων και φωτογραφιών;",
          )
        )
          return;
        for (let k in zip)
          if (/^media\/[a-f0-9-]+\.(png|webp|jpeg|gif|avif)$/.test(k)) {
            let n = k.split("/")[1].split(".");
            raw = raw.replaceAll(
              "/api/media?id=" + n[0],
              await upload(
                new Blob([zip[k]], { type: "image/" + n[1] }),
                scope,
              ),
            );
          }
      } else {
        raw = await file.text();
        if (!confirm("Αντικατάσταση των τρεχόντων δεδομένων με το JSON;"))
          return;
      }
      const a = JSON.parse(raw);
      if (
        !Array.isArray(a.items) ||
        !a.events ||
        !a.points ||
        !a.series ||
        !a.rates ||
        a.items.some(
          (i) =>
            !i.id ||
            !i.name ||
            i.photos?.some((u) => !/^\/api\/media\?id=[a-f0-9-]+$/.test(u)),
        )
      )
        throw Error("Μη έγκυρο αντίγραφο.");
      await save(a, "Επαναφορά αντιγράφου", [], true);
    } catch (e) {
      toast("Αποτυχία επαναφοράς. " + e.message);
    }
  }
  return (
    <>
      <h1>Ρυθμίσεις</h1>
      {!primary && (
        <section className="panel stack">
          <h3>Το προφίλ μου</h3>
          <div className="bar">
            <Field
              label="Ψευδώνυμο"
              placeholder="Συλλέκτης"
              value={alias}
              maxLength={28}
              onChange={A}
            />
            <Btn
              kind="primary"
              disabled={
                alias.trim() === (d.profileName || "") ||
                alias.trim().toLowerCase() === "collector"
              }
              onClick={() =>
                save({ ...d, profileName: alias.trim() }, "Αλλαγή ψευδωνύμου")
              }
            >
              Αποθήκευση
            </Btn>
          </div>
          {alias.trim().toLowerCase() === "collector" && (
            <small>Αυτό το όνομα είναι δεσμευμένο.</small>
          )}
          <p>
            Μόνο εσύ βλέπεις το ψευδώνυμο, τις φωτογραφίες και τις καταχωρίσεις
            σου. Ο δημόσιος κατάλογος δείχνει τη συλλογή του collector.
          </p>
        </section>
      )}
      <section className="panel stack">
        <div className="row">
          <h3>Εμφάνιση</h3>
          <Tabs
            values={["Σκούρο", "Φωτεινό"]}
            value={theme === "light" ? "Φωτεινό" : "Σκούρο"}
            onChange={(x) => changeTheme(x === "Φωτεινό" ? "light" : "dark")}
          />
        </div>
        <div className="bar">
          <Field label="Νέα κατηγορία" value={cat} onChange={C} />
          <Btn
            icon={Plus}
            disabled={!cat.trim()}
            onClick={async () => {
              if (
                await save(
                  { ...d, categories: unique([...d.categories, cat.trim()]) },
                  "Νέα κατηγορία",
                )
              )
                C("");
            }}
          >
            Δημιουργία
          </Btn>
        </div>
        <div className="bar">
          {d.categories.map((x) => (
            <Btn key={x} onClick={() => list({ group: x })}>
              {x}
            </Btn>
          ))}
        </div>
        <div className="bar">
          <Btn icon={Archive} onClick={() => list({ archived: true })}>
            Αρχείο
          </Btn>
          <Btn icon={Trash2} onClick={() => list({ trash: true })}>
            Κάδος
          </Btn>
        </div>
      </section>
      <section className="panel stack">
        <h3>Δεδομένα συλλογής</h3>
        <p>
          Το Excel και το CSV περιέχουν αναλυτικό κατάλογο. Το JSON κρατά τα
          δεδομένα με παραπομπές στις φωτογραφίες. Το ZIP περιλαμβάνει και τα
          αρχεία εικόνων.
        </p>
        <div className="bar">
          {["Excel", "CSV", "JSON", "ZIP"].map((t) => (
            <Btn
              icon={Download}
              key={t}
              disabled={!!busy}
              onClick={() => run(t)}
            >
              {busy === t ? "Εξαγωγή…" : t}
            </Btn>
          ))}
        </div>
        <div className="bar">
          <Btn icon={FileUp} kind="primary" onClick={() => open("import")}>
            Εισαγωγή Excel ή CSV
          </Btn>
          <label className="btn file">
            Επαναφορά ZIP ή JSON
            <input
              hidden
              type="file"
              accept=".json,.zip"
              onChange={(e) => {
                restore(e.target.files[0]);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </section>
      <section className="panel stack">
        <h3>Πηγές και ιδιωτικότητα</h3>
        <p>
          Η πρόσβαση γίνεται μέσω ChatGPT. Οι καταχωρίσεις αποθηκεύονται σε D1
          και οι φωτογραφίες σε R2. Η εφαρμογή ελέγχει για αλλαγές από τις άλλες
          συσκευές σου κάθε 15 δευτερόλεπτα όσο είναι ανοιχτή.
        </p>
        {primary ? (
          <>
            <div className="bar">
              <h3>PriceCharting</h3>
              <span className="inline muted">
                <ShieldCheck size={16} /> Μόνο για εσένα
              </span>
            </div>
            <p>
              Ο έλεγχος διαβάζει τις δημόσιες καταχωρίσεις του προφίλ σου μία
              φορά την ημέρα. Κάθε αντίτυπο αντιστοιχίζεται με τον κωδικό
              καταχώρισης, το προϊόν και την κατάστασή του.
            </p>
            {d.quoteStatus ? (
              <div className="stack">
                <strong>
                  Τελευταίος επιτυχής έλεγχος ·{" "}
                  {new Date(d.quoteStatus.at).toLocaleString("el-GR", {
                    timeZone: "Europe/Athens",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </strong>
                <div className="metrics quotesummary">
                  <Money label="Με τιμή" n={String(d.quoteStatus.priced)} />
                  <Money label="Μεταβολές" n={String(d.quoteStatus.changed)} />
                  <Money label="Χωρίς τιμή" n={String(d.quoteStatus.missing)} />
                </div>
                {movements.length > 0 && (
                  <div className="recentquotes">
                    <h4>Μεταβολές τελευταίου ελέγχου</h4>
                    {movements.slice(0, 4).map((i) => (
                      <ItemRow
                        key={i.id}
                        i={i}
                        onClick={() =>
                          open("edit", { item: i, tab: "Διάγραμμα" })
                        }
                      >
                        <b className={tone(i.privateQuote.delta)}>
                          {i.privateQuote.delta > 0 ? "+" : ""}
                          {euro(i.privateQuote.delta)}
                        </b>
                      </ItemRow>
                    ))}
                    {movements.length > 4 && (
                      <Btn
                        onClick={() =>
                          list({
                            ids: movements.map((i) => i.id),
                            heading: "Τελευταίες μεταβολές",
                          })
                        }
                      >
                        Όλες οι μεταβολές ({movements.length})
                      </Btn>
                    )}
                  </div>
                )}
                <small>
                  Αντιστοιχίσεις {d.quoteStatus.matched} · Χωρίς αντιστοίχιση{" "}
                  {d.quoteStatus.unmatched} · Εξαιρέσεις {d.quoteStatus.skipped}{" "}
                  · Για έλεγχο {d.quoteStatus.held}
                </small>
                <small>
                  Ισοτιμία πηγής · 1 USD ={" "}
                  {d.quoteStatus.rate.toLocaleString("el-GR", {
                    maximumFractionDigits: 8,
                  })}{" "}
                  EUR
                </small>
              </div>
            ) : (
              <small>Αναμονή πρώτου ελέγχου.</small>
            )}
            {priceCheck && (
              <p className="notice" role="status">
                {priceCheck}
              </p>
            )}
            <div className="bar">
              <Btn
                icon={RefreshCw}
                disabled={checking || !!busy}
                onClick={() => checkPrices(false)}
              >
                {checking ? "Έλεγχος τιμών…" : "Έλεγχος τώρα"}
              </Btn>
            </div>
            <small>
              Καθημερινός έλεγχος στις 08:15 ώρα Ελλάδας. Διατηρούνται η
              χειροκίνητη επιλογή πηγής και η τελευταία έγκυρη τιμή. Οι νέες
              τιμές δεν κοινοποιούνται στον κατάλογο.
            </small>
          </>
        ) : (
          <p>
            Ενημερώνεις τις αποτιμήσεις με την καρτέλα κάθε αντικειμένου ή με
            εισαγωγή αρχείου.
          </p>
        )}
        <div className="bar">
          <Btn onClick={() => open("audit")}>Έλεγχος τιμών</Btn>
          <a
            className="btn"
            target="_blank"
            rel="noreferrer"
            href="https://www.pricecharting.com/page/collection-tracker"
          >
            PriceCharting Tracker
          </a>
        </div>
      </section>
    </>
  );
}
function numeric(v) {
  if (typeof v === "number") return v;
  let s = String(v ?? "").replace(/[€$\s]/g, "");
  return num(
    s.includes(",") && s.lastIndexOf(",") > s.lastIndexOf(".")
      ? s.replaceAll(".", "").replace(",", ".")
      : s.replaceAll(",", ""),
  );
}
function infer(headers) {
  return Object.fromEntries(
    Object.entries(columns).map(([k, v]) => [
      k,
      headers.find((h) =>
        [norm(k), norm(v), ...(aliases[k] || [])].includes(norm(h)),
      ) || "",
    ]),
  );
}
export function Import({ card = false }) {
  const { d, save, close, toast } = useVault(),
    [sheets, A] = useState({}),
    [tab, T] = useState(""),
    [row, R] = useState(1),
    [map, M] = useState({}),
    [mode, K] = useState("Παράλειψη"),
    [busy, B] = useState(false);
  function select(a, k, n) {
    T(k);
    R(n);
    M(infer((a[k]?.[n - 1] || []).map(String)));
  }
  async function read(file) {
    if (!file) return;
    B(true);
    try {
      let a = {};
      if (/\.csv$/i.test(file.name)) {
        const Papa = (await import("papaparse")).default;
        a["CSV"] = Papa.parse(await file.text(), { skipEmptyLines: true }).data;
      } else {
        const Excel = (await import("exceljs")).default,
          b = new Excel.Workbook();
        await b.xlsx.load(await file.arrayBuffer());
        b.eachSheet((s) => {
          let rows = [];
          s.eachRow({ includeEmpty: true }, (r) => {
            let z = [];
            r.eachCell(
              { includeEmpty: true },
              (c, j) =>
                (z[j - 1] =
                  c.value instanceof Date
                    ? c.value.toLocaleDateString("sv-SE")
                    : (c.value?.result ?? c.text)),
            );
            rows.push(z);
          });
          a[s.name] = rows;
        });
      }
      let k =
          Object.keys(a).find((k) => /αναλυτικ|συλλογή/i.test(k)) ||
          Object.keys(a)[0],
        idx = a[k].findIndex((x) => infer(x).name);
      A(a);
      select(a, k, idx < 0 ? 1 : idx + 1);
    } catch (e) {
      toast("Δεν ήταν δυνατή η ανάγνωση του αρχείου.");
    } finally {
      B(false);
    }
  }
  let headers = (sheets[tab]?.[row - 1] || []).map(String),
    rows = [],
    seen = new Set(),
    dups = 0;
  if (map.name)
    for (const vals of sheets[tab].slice(row)) {
      const r = {};
      for (const [k, h] of Object.entries(map))
        if (h && vals[headers.indexOf(h)] != null)
          r[k] = String(vals[headers.indexOf(h)]).trim();
      if (!r.name || /^σύνολο/i.test(r.name)) continue;
      for (let k of ["pc", "personal", "price", "target", "year"])
        if (r[k] != null) r[k] = numeric(r[k]);
      const name = norm(r.name),
        existing = d.items.find(
          (i) =>
            !i.trash &&
            ((r.productId && r.productId === i.productId) ||
              (norm(i.name) === name &&
                (!r.platform ||
                  [i.platform, i.pcPlatform].some(
                    (p) => norm(p) === norm(r.platform),
                  )))),
        ),
        dup = !!existing || seen.has(name);
      if (dup) dups++;
      seen.add(name);
      if (dup && mode === "Παράλειψη") continue;
      if (mode === "Ενημέρωση τιμών") {
        if (existing && known(r.pc)) rows.push({ id: existing.id, pc: r.pc });
        continue;
      }
      const qty = Math.min(500, Math.max(1, Math.floor(num(r.qty) || 1)));
      for (let j = 0; j < qty; j++)
        rows.push({
          ...r,
          id: id(),
          category: card ? "Κάρτες" : r.category || "Παιχνίδια",
          brand: r.brand || "Άλλο",
          source: known(r.personal) ? market[9] : market[0],
          buy: known(r.price)
            ? { price: r.price, currency: "EUR", date: r.date }
            : null,
          cover: existing?.cover,
          qty: undefined,
        });
      if (rows.length > 5000) break;
    }
  async function apply() {
    let patch = mode === "Ενημέρωση τιμών";
    if (
      !confirm(
        (patch ? "Ενημέρωση τιμών για " : "Εισαγωγή ") +
          rows.length +
          " εγγραφών;",
      )
    )
      return;
    let items = patch
      ? d.items.map((i) => {
          let z = rows.find((x) => x.id === i.id);
          return z ? { ...i, pc: z.pc, pcDate: today() } : i;
        })
      : [...rows, ...d.items];
    if (
      await save(
        {
          ...d,
          items,
          binders: unique([...d.binders, ...rows.map((x) => x.binder)]),
        },
        patch ? "Εισαγωγή αποτιμήσεων" : "Εισαγωγή αρχείου",
        rows.map((i) => i.id),
      )
    )
      close();
  }
  return (
    <div className="stack">
      <label className="btn file">
        <FileUp size={18} />
        {busy ? "Ανάγνωση…" : "Επιλογή .xlsx ή .csv"}
        <input
          hidden
          type="file"
          accept=".xlsx,.csv"
          onChange={(e) => read(e.target.files[0])}
        />
      </label>
      {tab && (
        <>
          <div className="formgrid">
            <Field
              label="Φύλλο"
              options={Object.keys(sheets)}
              value={tab}
              onChange={(v) => v && select(sheets, v, 1)}
            />
            <Field
              type="number"
              step={1}
              min={1}
              max={sheets[tab].length}
              label="Γραμμή επικεφαλίδων"
              value={row}
              onChange={(v) => select(sheets, tab, v || 1)}
            />
          </div>
          <h3>Αντιστοίχιση στηλών</h3>
          <div className="formgrid">
            {Object.entries(columns).map(([k, v]) => (
              <Field
                key={k}
                label={v}
                options={headers}
                value={map[k]}
                onChange={(s) => M({ ...map, [k]: s })}
              />
            ))}
          </div>
          <Field
            label="Πιθανές διπλοεγγραφές"
            value={mode}
            options={["Παράλειψη", "Διατήρηση αντιτύπων", "Ενημέρωση τιμών"]}
            onChange={(v) => K(v || "Παράλειψη")}
          />
          <p>
            {dups} πιθανές διπλοεγγραφές. Η ενημέρωση αλλάζει μόνο την τιμή
            PriceCharting του πρώτου αντίστοιχου αντιτύπου ανά γραμμή.
          </p>
          <small>
            {rows
              .slice(0, 4)
              .map((r) => r.name || d.items.find((i) => i.id === r.id)?.name)
              .join(" · ")}
          </small>
          <Btn
            disabled={!rows.length || rows.length > 5000}
            kind="primary"
            onClick={apply}
          >
            {rows.length > 5000
              ? "Έως 5.000 εγγραφές ανά αρχείο"
              : "Εφαρμογή σε " + rows.length + " εγγραφές"}
          </Btn>
        </>
      )}
    </div>
  );
}
