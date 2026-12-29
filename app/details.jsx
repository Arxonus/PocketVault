import React, { useState } from "react";
import { PriceChart, EarlierPrices } from "./price-chart";
import {
  Camera,
  ChartNoAxesCombined,
  Plus,
  Copy,
  Archive,
  Trash2,
  Pencil,
  ShoppingBag,
  Tags,
  Check,
  ArchiveRestore,
  Wallet,
  Star,
  ExternalLink,
} from "lucide-react";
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
  displayedPriceDate,
  currentPrivateQuote,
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
} from "./core";
import { grades } from "./inventory";
export function Buying({ x, set }) {
  const f = fields(x, set);
  return (
    <>
      <div className="formgrid">
        {f("price", "Τιμή αγοράς", "number")}
        {f("currency", "Νόμισμα", ["EUR", "GBP", "USD", "JPY"], {
          required: known(x.price),
        })}
        {x.currency !== "EUR" &&
          f("fx", "Ευρώ ανά 1 " + (x.currency || "μονάδα"), "number", {
            required: known(x.price),
            min: 0.000001,
          })}
        {f("date", "Ημερομηνία αγοράς", "date")}
        {f("ship", "Μεταφορικά (€)", "number")}
        {f("tax", "ΦΠΑ (€)", "number")}
        {f("customs", "Τελωνείο (€)", "number")}
        {f("extra", "Άλλα έξοδα (€)", "number")}
        {f("store", "Πλατφόρμα", "text", {
          list: [
            "eBay UK",
            "eBay",
            "Vendora",
            "Vinted",
            "Facebook Marketplace",
            "Κατάστημα",
          ],
        })}
        {f("seller", "Πωλητής")}
        {f("country", "Χώρα αγοράς")}
        {f("status", "Παραλαβή", [
          "Εκκρεμεί",
          "Στην Αγγλία",
          "Σε μεταφορά",
          "Παραλήφθηκε",
        ])}
      </div>
      <div className="bar">
        <Upload onUpload={(v) => set({ ...x, receipt: v })}>Απόδειξη</Upload>
        {x.receipt && (
          <a href={x.receipt} target="_blank" rel="noreferrer">
            Προβολή
          </a>
        )}
        <b>Σύνολο {euro(cost({ buy: x }))}</b>
      </div>
    </>
  );
}
export function Checks({ x, set }) {
  let arr = (checks[x.category] || "Αυθεντικότητα|Πληρότητα|Κατάσταση").split(
      "|",
    ),
    relevant = arr.filter((k) => x.checks?.[k] !== "Δεν εφαρμόζεται"),
    progress = relevant.filter((k) =>
      ["Επιβεβαιωμένο", "Πρόβλημα"].includes(x.checks?.[k]),
    ).length;
  return (
    <>
      <h3>
        Ολοκλήρωση ελέγχου ·{" "}
        {relevant.length
          ? Math.round((progress / relevant.length) * 100) + "%"
          : "—"}
      </h3>
      <progress max={relevant.length || 1} value={progress} />
      {arr.map((k) => (
        <div key={k} className="entry">
          <span>{k}</span>
          <select
            aria-label={k}
            className={x.checks?.[k] === "Πρόβλημα" ? "loss" : ""}
            value={x.checks?.[k] || "Ανεπιβεβαίωτο"}
            onChange={(e) =>
              set({ ...x, checks: { ...x.checks, [k]: e.target.value } })
            }
          >
            {[
              "Ανεπιβεβαίωτο",
              "Επιβεβαιωμένο",
              "Πρόβλημα",
              "Δεν εφαρμόζεται",
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      ))}
    </>
  );
}
function Market({ x, set }) {
  let { toast, primary } = useVault(),
    [temp, T] = useState(null),
    f = fields(x, set),
    cs = x.comps || [],
    p = temp ? fields(temp, T) : null;
  return (
    <div className="stack">
      <div className="metrics">
        <Money label="Τελική αξία" n={val(x)} />
        <Money
          label={"Πωλήσεις (" + sold(cs).length + ")"}
          n={median(sold(cs))}
        >
          <small>Διάμεσος</small>
        </Money>
        <Money label="Συγκρίσιμα" n={String(cs.length)}>
          <small>
            {date(
              [x.priceDate, ...cs.map((c) => c.date)]
                .filter(Boolean)
                .sort()
                .at(-1),
            )}
          </small>
        </Money>
      </div>
      <div className="formgrid">
        {f("source", "Τιμή για το portfolio", market, { required: true })}
        {f("personal", "Προσωπική εκτίμηση (€)", "number")}
        {f(
          "pc",
          primary && x.pcCondition
            ? "Χειροκίνητη τιμή / αρχική (€)"
            : "PriceCharting (€)",
          "number",
          primary && x.pcCondition
            ? { onChange: (v) => set({ ...x, pc: v, pcPaused: true }) }
            : {},
        )}
        {f("target", "Τιμή στόχος (€)", "number")}
      </div>
      {primary && x.pcCondition && (
        <div className="stack quoteDetails">
          <Tick
            value={!x.pcPaused}
            onChange={(v) => set({ ...x, pcPaused: !v })}
          >
            Καθημερινή ιδιωτική ενημέρωση από PriceCharting
          </Tick>
          {currentPrivateQuote(x) ? (
            <small>
              Ιδιωτική τιμή {euro(x.privateQuote.eur)} ·{" "}
              {x.privateQuote.usd.toFixed(2)} USD · {date(x.privateQuote.at)}
            </small>
          ) : null}
          <small>
            Ισχύει μόνο με πηγή PriceCharting. Η αλλαγή της χειροκίνητης τιμής
            παύει την αυτόματη αποτίμηση. Οι αυτόματες τιμές δεν εμφανίζονται
            στον δημόσιο κατάλογο.
          </small>
        </div>
      )}
      {x.pcCondition && (
        <p className="hint">
          Αρχική αναφορά · {x.pcPlatform} · {x.pcCondition} ·{" "}
          {x.usd != null ? x.usd + " USD" : "χωρίς τιμή"} · 29/12/2026
        </p>
      )}
      {x.excel != null && (
        <p className="hint">Excel Pokémon · {euro(x.excel)} · 29/12/2026</p>
      )}
      {x.source !== market[0] && x.source !== market[9] && (
        <p>
          Η επιλογή πηγής χρησιμοποιεί το πιο πρόσφατο συγκρίσιμο της πηγής ή τη
          διάμεσο όλων των πωλήσεων. Χωρίς στοιχεία, η αξία μένει κενή.
        </p>
      )}
      <Tick value={x.excluded} onChange={(v) => set({ ...x, excluded: v })}>
        Εξαίρεση από την αξία, περιλαμβάνεται σε πακέτο
      </Tick>
      <div className="row">
        <h3>Συγκρίσιμα</h3>
        <Btn
          icon={Plus}
          onClick={() =>
            T({
              id: id(),
              date: today(),
              condition: x.condition,
              completeness: x.completeness,
              region: x.region,
              type: "Sold",
              market: market[1],
            })
          }
        >
          Προσθήκη
        </Btn>
      </div>
      {temp && (
        <div className="panel stack">
          <div className="formgrid">
            {p("market", "Πηγή", market.slice(1, 9))}
            {p("type", "Είδος", ["Sold", "Asking Price"])}
            {p("price", "Τιμή (€)", "number")}
            {p("date", "Ημερομηνία", "date")}
            {p("country", "Χώρα")}
            {p("condition", "Κατάσταση", conditions)}
            {p("completeness", "Πληρότητα", complete)}
            {p("region", "Region", regions)}
            {p("url", "URL", "url")}
            {p("notes", "Σημειώσεις")}
          </div>
          <div className="bar">
            <Upload onUpload={(v) => T({ ...temp, image: v })}>
              {temp.image ? "Αλλαγή εικόνας" : "Screenshot"}
            </Upload>
            <Btn onClick={() => T(null)}>Άκυρο</Btn>
            <Btn
              kind="primary"
              onClick={() => {
                if (
                  !known(temp.price) ||
                  !temp.market ||
                  !temp.date ||
                  !temp.type ||
                  temp.price < 0 ||
                  (temp.url && !safe(temp.url))
                )
                  return toast("Έλεγξε πηγή, τύπο, τιμή, ημερομηνία και URL.");
                if (
                  ([market[1], market[3]].includes(temp.market) &&
                    temp.type !== "Sold") ||
                  ([market[2], market[4]].includes(temp.market) &&
                    temp.type !== "Asking Price")
                )
                  return toast("Το είδος πρέπει να συμφωνεί με την πηγή.");
                set({
                  ...x,
                  comps: [temp, ...cs.filter((c) => c.id !== temp.id)],
                });
                T(null);
              }}
            >
              Στη λίστα
            </Btn>
          </div>
        </div>
      )}
      {cs.map((c) => (
        <div key={c.id} className="entry">
          <button onClick={() => T(c)} type="button">
            <strong>
              {c.market} · {euro(c.price)}
            </strong>
            <small>
              {c.type} · {date(c.date)} · {c.condition}
            </small>
          </button>
          {safe(c.url) && (
            <a href={c.url} target="_blank" rel="noreferrer">
              Πηγή
            </a>
          )}
          {c.image && (
            <a href={c.image} target="_blank" rel="noreferrer">
              Εικόνα
            </a>
          )}
          <Icon
            icon={Trash2}
            label="Διαγραφή συγκρίσιμου"
            onClick={() =>
              confirm("Να αφαιρεθεί το συγκρίσιμο;") &&
              set({ ...x, comps: cs.filter((y) => y !== c) })
            }
          />
        </div>
      ))}
      <h3>Αναζήτηση τιμών</h3>
      <Searches i={x} />
      {safe(x.url) && (
        <a target="_blank" href={x.url} rel="noreferrer">
          Αρχική εγγραφή στο PriceCharting
        </a>
      )}
    </div>
  );
}
function Investment({ x, set }) {
  const { d } = useVault(),
    f = fields(x, set),
    p = forecast(x, d),
    g = known(p) && known(cost(x)) ? p - cost(x) : null;
  return (
    <>
      <p>
        Υποθετική ετήσια μεταβολή ανά σενάριο. Κενό πεδίο σημαίνει χρήση του
        γενικού ποσοστού.
      </p>
      <div className="formgrid">
        {scenarios.map((s, k) => (
          <Field
            key={k}
            type="number"
            min={-100}
            max={500}
            label={s + " (%)"}
            value={x.rates?.[k]}
            placeholder={String(d.rates[k])}
            onChange={(v) => set({ ...x, rates: { ...x.rates, [k]: v } })}
          />
        ))}
        {f("target", "Στόχος (€)", "number")}
        {f("rarity", "Σπανιότητα", "text", {
          list: ["Common", "Rare", "Ultra Rare", "Limited"],
        })}
        {f("demand", "Ζήτηση", risk)}
        {f("liquidity", "Ρευστότητα", risk)}
        {f("risk", "Επικινδυνότητα", risk)}
        {f("action", "Στάση", ["Hold", "Watch", "Sell"])}
        {f("score", "Προσωπικό Score (1–10)", "number", {
          min: 1,
          max: 10,
          step: 1,
        })}
        {f("criteria", "Αιτιολόγηση βαθμολογίας", "textarea", {
          required: known(x.score),
          wide: true,
          placeholder: "Σπανιότητα, ζήτηση, κατάσταση και ρευστότητα",
        })}
      </div>
      <Tick value={x.hold} onChange={(v) => set({ ...x, hold: v })}>
        Διακράτηση μέχρι το 2030 και μετά
      </Tick>
      <h3>
        {scenarios[d.scenario]} · {pct(rate(x, d))} ετησίως
      </h3>
      <div className="metrics">
        {[2027, 2028, 2029, 2030, 2035].map((y) => (
          <Money key={y} label={y} n={forecast(x, d, y)} />
        ))}
        <Money label="Κέρδος 2030" n={g} />
        <Money
          label="ROI 2030"
          n={g != null && cost(x) ? pct((g / cost(x)) * 100) : "—"}
        />
      </div>
    </>
  );
}
function Card({ x, set, existing }) {
  const { d } = useVault(),
    f = fields(x, set),
    g = x.grade || {},
    setG = (v) => set({ ...x, grade: v }),
    gf = fields(g, setG);
  return (
    <>
      <div className="formgrid">
        {f("cardNo", "Card Number")}
        {f("setName", "Set Name")}
        {f("setCode", "Set Code")}
        {f("rarity", "Rarity")}
        {f("edition", "Edition", ["1st Edition", "Unlimited"])}
        {f("binder", "Binder", "text", { list: d.binders })}
        {f("grader", "Grading Company")}
        {f("certificate", "Certification Number")}
        {!existing &&
          f("qty", "Ποσότητα", "number", { step: 1, min: 1, max: 500 })}
      </div>
      <div className="bar">
        {["front", "back"].map((k, j) => (
          <div className="inline" key={k}>
            {x[k] && <img className="mini" src={x[k]} alt={k} />}
            <Upload
              onUpload={(url) =>
                set({
                  ...x,
                  [k]: url,
                  photos: unique([
                    j === 0 ? url : x.front,
                    j === 1 ? url : x.back,
                    ...(x.photos || []).filter((y) => y !== x[k]),
                  ]),
                })
              }
            >
              {j ? "Πίσω όψη" : "Μπροστινή όψη"}
            </Upload>
          </div>
        ))}
      </div>
      <h3>Grading Calculator</h3>
      <p>
        Το πρόσθετο κέρδος συγκρίνει την πώληση μετά το grading με την πώληση
        Raw. Οι δύο τιμές μειώνονται κατά την ίδια προμήθεια.
      </p>
      <div className="formgrid">
        {gf("fee", "Κόστος grading (€)", "number")}
        {gf("ship", "Μεταφορικά (€)", "number")}
        {gf("commission", "Προμήθεια (%)", "number", { max: 100 })}
      </div>
      {grades.map((k) => {
        let ok = [g[k], g.Raw, g.fee, g.ship, g.commission].every(known),
          n = ok
            ? (g[k] - g.Raw) * (1 - g.commission / 100) - g.fee - g.ship
            : null;
        return (
          <div key={k} className="row">
            {gf(k, k + " (€)", "number")}
            {k !== "Raw" && <b className={tone(n)}>{euro(n)}</b>}
          </div>
        );
      })}
    </>
  );
}
export function Editor({ item, tab = "Στοιχεία", wish, duplicate = false }) {
  const { d, save, open, close, update, toast, primary } = useVault(),
    existing = !!item?.id && !duplicate;
  const [x, S] = useState(() =>
    existing
      ? item
      : {
          id: id(),
          category: "Παιχνίδια",
          brand: "Nintendo",
          source: "Προσωπική εκτίμηση",
          condition: "Unverified",
          ...item,
          ...(wish
            ? {
                name: wish.name,
                region: wish.region,
                completeness: wish.completeness,
                condition: wish.condition || "Unverified",
                category: /DS|Switch Lite/.test(wish.name)
                  ? "Κονσόλες"
                  : wish.name.includes("κουτάκι")
                    ? "Αξεσουάρ"
                    : "Παιχνίδια",
                franchise: "Pokémon",
              }
            : {}),
          ...(duplicate
            ? {
                id: id(),
                buy: null,
                sale: null,
                serial: "",
                certificate: "",
                photos: [],
                front: null,
                back: null,
                checks: {},
                archived: false,
                trash: false,
                url: "",
                prices: [],
                pastValues: [],
                privateQuote: undefined,
                pcPaused: true,
                favorite: false,
              }
            : {}),
        },
  );
  const [page, P] = useState(tab),
    [idx, I] = useState(0),
    f = fields(x, S),
    card = x.category === "Κάρτες",
    images = unique([...(x.photos || []), x.cover]),
    tabs = [
      "Στοιχεία",
      ...(existing ? ["Διάγραμμα"] : []),
      "Αποτίμηση",
      "Αγορά",
      "Έλεγχος",
      "Επένδυση",
      ...(card ? ["Κάρτα"] : []),
      ...(existing ? ["Ιστορικό"] : []),
    ];
  async function submit(e) {
    e.preventDefault();
    if (!x.name?.trim()) {
      P("Στοιχεία");
      return toast("Συμπλήρωσε όνομα.");
    }
    if (known(x.score) && !x.criteria?.trim()) {
      P("Επένδυση");
      return toast("Συμπλήρωσε τα κριτήρια του score.");
    }
    if (known(x.buy?.price) && cost(x) == null) {
      P("Αγορά");
      return toast("Συμπλήρωσε την ισοτιμία.");
    }
    let row = {
      ...x,
      name: x.name.trim(),
      tags: unique((x.tags || []).map((s) => s.trim())),
      buy: known(x.buy?.price) || x.buy?.status ? x.buy : null,
      qty: undefined,
    };
    if (existing) {
      if (await update(row, "Ενημέρωση · " + row.name)) close();
      return;
    }
    let batch = Array.from(
      { length: card ? Math.min(500, Math.max(1, x.qty || 1)) : 1 },
      (_, j) => (j ? { ...row, id: id(), serial: "", certificate: "" } : row),
    );
    if (
      await save(
        {
          ...d,
          items: [...batch, ...d.items],
          binders: unique([...d.binders, x.binder]),
          wishes: wish ? d.wishes.filter((w) => w.id !== wish.id) : d.wishes,
        },
        "Προσθήκη · " + row.name,
        batch.map((i) => i.id),
      )
    )
      close();
  }
  async function act(props, label) {
    if (await update({ ...item, ...props }, label)) close();
  }
  return (
    <form onSubmit={submit}>
      <div className="summary">
        <div>
          <button
            type="button"
            className="enlarge"
            onClick={() =>
              images.length &&
              window.open(images[idx] || images[0], "_blank", "noopener")
            }
          >
            <Cover item={{ ...x, photos: [images[idx] || images[0]] }} />
          </button>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((src, j) => (
                <button type="button" key={src} onClick={() => I(j)}>
                  <img alt={"Φωτογραφία " + (j + 1)} src={src} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="grow">
          <small>
            {[x.platform, x.region, x.completeness].filter(Boolean).join(" · ")}
          </small>
          <h2>{title(x) === "—" ? "Νέα καταχώριση" : title(x)}</h2>
          <strong className="value">{euro(val(x))}</strong>
          <small>
            {x.source} · {date(displayedPriceDate(x))}
          </small>
          <div className="bar">
            <Upload
              multiple
              onUpload={(urls) => {
                S({ ...x, photos: [...urls, ...(x.photos || [])] });
                I(0);
              }}
            >
              Φωτογραφίες
            </Upload>
            {images[idx] && images[idx] !== x.cover && (
              <Icon
                icon={Trash2}
                label="Αφαίρεση εικόνας"
                onClick={() => {
                  if (confirm("Αφαίρεση της επιλεγμένης εικόνας;")) {
                    S({
                      ...x,
                      photos: x.photos.filter((p) => p !== images[idx]),
                      front: x.front === images[idx] ? null : x.front,
                      back: x.back === images[idx] ? null : x.back,
                    });
                    I(0);
                  }
                }}
              />
            )}
          </div>
          <small>
            {images[idx] === x.cover && x.cover
              ? "Εικόνα καταλόγου PriceCharting"
              : images.length
                ? "Προσωπική φωτογραφία"
                : ""}
          </small>
        </div>
      </div>
      {existing && (
        <div className="bar quick">
          <Btn icon={ChartNoAxesCombined} onClick={() => P("Διάγραμμα")}>
            Διάγραμμα
          </Btn>
          <Btn icon={Tags} onClick={() => P("Αποτίμηση")}>
            Τιμή
          </Btn>
          <Btn icon={Wallet} onClick={() => P("Αγορά")}>
            Αγορά
          </Btn>
          {!item.trash && (
            <Btn
              icon={ShoppingBag}
              onClick={() => open("tx", { item, kind: "sale" })}
            >
              {item.sale ? "Διόρθωση πώλησης" : "Πώληση"}
            </Btn>
          )}
          <Btn
            icon={Copy}
            onClick={() => open("edit", { item, duplicate: true })}
          >
            Αντίτυπο
          </Btn>
          <Btn
            icon={Plus}
            onClick={() => open("task", { t: { item: item.id } })}
          >
            Εργασία
          </Btn>
        </div>
      )}
      <Tabs values={tabs} value={page} onChange={P} cls="editorTabs" />
      <div className="stack">
        {page === "Στοιχεία" && (
          <>
            <div className="formgrid">
              {f("name", card ? "Card Name" : "Όνομα", "text", {
                wide: true,
                required: true,
              })}
              {f("category", "Κατηγορία", unique([...cats, ...d.categories]), {
                required: true,
              })}
              {f("brand", "Οικοσύστημα", brands)}
              {f("franchise", "Franchise", "text", {
                list: unique([
                  "Pokémon",
                  "Yu-Gi-Oh!",
                  ...d.items.map((i) => i.franchise),
                ]),
              })}
              {f("platform", "Πλατφόρμα", "text", { list: platforms })}
              {f("edition", "Έκδοση")}
              {f("year", "Έτος κυκλοφορίας", "number", {
                min: 1900,
                max: 2100,
                step: 1,
              })}
              {f("region", "Region", regions)}
              {f("language", "Γλώσσα")}
              {f("condition", "Κατάσταση", conditions)}
              {f("completeness", "Πληρότητα", complete)}
              {f("auth", "Αυθεντικότητα", [
                "Ανεπιβεβαίωτο",
                "Αυθεντικό",
                "Αντίγραφο",
                "Πρόβλημα",
              ])}
              {f("serial", "Serial Number")}
              {f("model", "Model Number")}
              {f("barcode", "Barcode")}
              {!existing && f("personal", "Προσωπική αξία (€)", "number")}
              <Field
                wide
                label="Πρόσθετες κατηγορίες, χωρισμένες με κόμμα"
                value={x.tags?.join(",")}
                list={unique([...groups, ...d.categories])}
                onChange={(v) => S({ ...x, tags: v.split(",") })}
              />
              {f("notes", "Σημειώσεις", "textarea", { wide: true })}
            </div>
            {x.review && <p className="notice">{x.review}</p>}
            <div className="bar">
              {primary && (
                <Tick value={x.hidden} onChange={(v) => S({ ...x, hidden: v })}>
                  Απόκρυψη από δημόσιο κατάλογο
                </Tick>
              )}
              <Tick
                value={x.favorite}
                onChange={(v) => S({ ...x, favorite: v })}
              >
                Αγαπημένο
              </Tick>
              <Tick value={x.forSale} onChange={(v) => S({ ...x, forSale: v })}>
                Προς πώληση
              </Tick>
            </div>
            <div className="metrics">
              <Money label="Κόστος" n={cost(x)} />
              <Money label="Κέρδος" n={gain(x)} cls={tone(gain(x))} />
              <Money label="ROI" n={pct(roi(x))} />
              <Money label="Εκτίμηση 2030" n={forecast(x, d)} />
            </div>
            {existing && (
              <div className="bar">
                {item.trash ? (
                  <Btn
                    icon={ArchiveRestore}
                    onClick={() => act({ trash: false }, "Επαναφορά")}
                  >
                    Επαναφορά
                  </Btn>
                ) : (
                  <>
                    <Btn
                      icon={Archive}
                      onClick={() =>
                        act(
                          { archived: !item.archived },
                          item.archived ? "Επαναφορά" : "Αρχειοθέτηση",
                        )
                      }
                    >
                      {item.archived ? "Επαναφορά" : "Αρχείο"}
                    </Btn>
                    <Btn
                      icon={Trash2}
                      kind="danger"
                      onClick={() =>
                        confirm(
                          "Μεταφορά στον κάδο; Θα μπορείς να το επαναφέρεις από τις ρυθμίσεις.",
                        ) && act({ trash: true }, "Μεταφορά στον κάδο")
                      }
                    >
                      Διαγραφή
                    </Btn>
                  </>
                )}
              </div>
            )}
          </>
        )}
        {page === "Διάγραμμα" && (
          <>
            <PriceChart item={x} />
            <EarlierPrices item={x} set={S} />
          </>
        )}
        {page === "Αποτίμηση" && <Market x={x} set={S} />}
        {page === "Αγορά" && (
          <>
            <Buying
              x={x.buy || { currency: "EUR" }}
              set={(b) => S({ ...x, buy: b })}
            />
            {existing && item.buy && (
              <Btn onClick={() => open("tx", { kind: "buy", item })}>
                Διόρθωση ή αναίρεση
              </Btn>
            )}
          </>
        )}
        {page === "Έλεγχος" && <Checks x={x} set={S} />}
        {page === "Επένδυση" && <Investment x={x} set={S} />}
        {page === "Κάρτα" && <Card x={x} set={S} existing={existing} />}
        {page === "Ιστορικό" && (
          <>
            <p>Τελευταία ενημέρωση · {date(x.updated)}</p>
            {x.prices
              ?.slice()
              .reverse()
              .map((p, j) => (
                <div key={j} className="entry">
                  {date(p.time)} · {p.source}
                  <b>{euro(p.value)}</b>
                </div>
              ))}
            {d.events
              .filter((e) => e.ids?.includes(x.id))
              .map((e, j) => (
                <div className="entry" key={j}>
                  <span>
                    {e.title}
                    <small>{new Date(e.time).toLocaleString("el-GR")}</small>
                  </span>
                </div>
              ))}
          </>
        )}
      </div>
      <Save />
    </form>
  );
}
