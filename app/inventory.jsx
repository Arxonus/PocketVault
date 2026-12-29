import React, { useState } from "react";
import {
  LayoutGrid,
  Table2,
  List,
  SlidersHorizontal,
  CheckSquare,
  Plus,
  X,
  Heart,
  FileUp,
  Search,
  ImagePlus,
  Trash2,
  Archive,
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
} from "./core";
export const grades = [
  "Raw",
  "PSA 8",
  "PSA 9",
  "PSA 10",
  "BGS 9",
  "BGS 9.5",
  "BGS 10",
  "CGC",
];
export function Collection() {
  let {
    d,
    list,
    counts,
    filters: f,
    setFilters: F,
    open,
    detail,
    live,
    update,
    save,
  } = useVault();
  const [view, V] = useState("Πλέγμα"),
    [panel, P] = useState(false),
    [selected, A] = useState(null),
    [limit, L] = useState(40);
  const change = (part) => {
    F({ ...f, ...part });
    L(40);
    A(null);
  };
  const field = fields(f, (x) => change(x)),
    catsAll = unique([
      ...groups,
      ...d.categories,
      ...d.items.flatMap((i) => [i.category, ...(i.tags || [])]),
    ]),
    filters = [
      "platform",
      "franchise",
      "condition",
      "region",
      "completeness",
      "auth",
      "rarity",
      "action",
      "binder",
      "brand",
      "hold",
    ];
  const cohort = f.archived
    ? d.items.filter((i) => i.archived && !i.trash)
    : f.trash
      ? d.items.filter((i) => i.trash)
      : f.opt === "Πωλημένα"
        ? d.items.filter((i) => i.sale && !i.trash)
        : live;
  const seen = new Set(),
    sorts = {
      Αξία: val,
      Κόστος: cost,
      Κέρδος: gain,
      ROI: roi,
      Αγορά: (i) => Date.parse(i.buy?.date) || null,
      "Τελευταία αλλαγή": (i) => Date.parse(i.updated) || null,
      Όνομα: (i) => i.name,
    },
    rules = {
      Αγαπημένα: (i) => i.favorite,
      "Διπλά αντίτυπα": (i) => counts.get(keyFor(i)) > 1,
      "Χωρίς τιμή αγοράς": (i) => cost(i) == null,
      "Με γνωστό κόστος": (i) => cost(i) != null,
      "Χωρίς αποτίμηση": (i) => val(i) == null,
      "Χωρίς φωτογραφία": (i) => !photo(i),
      "Χωρίς προσωπική φωτογραφία": (i) => !i.photos?.length,
      "Προς πώληση": (i) => i.forSale,
      Πωλημένα: (i) => !!i.sale,
      "Μοναδικά προϊόντα": (i) => true,
      "Διακράτηση 2030+": (i) => i.hold,
      "Για έλεγχο": (i) => i.review,
    };
  const rows = cohort
    .filter(
      (i) =>
        member(i, f.group) &&
        (!f.ids || f.ids.includes(i.id)) &&
        (!f.opt || rules[f.opt]?.(i)) &&
        matches(i, f.q) &&
        filters.every((k) => !f[k] || f[k] === i[k]) &&
        ["val", "cost", "gain", "roi"].every((k, j) => {
          let a = f["min" + k],
            b = f["max" + k],
            v = [val, cost, gain, roi][j](i);
          return (
            (a == null || (v != null && v >= a)) &&
            (b == null || (v != null && v <= b))
          );
        }) &&
        (!f.from || i.buy?.date >= f.from) &&
        (!f.to || i.buy?.date <= f.to),
    )
    .sort((a, b) => {
      let fn = sorts[f.sort] || val,
        x = fn(a),
        y = fn(b);
      return x == null
        ? 1
        : y == null
          ? -1
          : (f.asc ? -1 : 1) *
            (typeof x === "string" ? x.localeCompare(y, "el") : y - x);
    })
    .filter((i) => {
      if (f.opt !== "Μοναδικά προϊόντα") return true;
      let k = keyFor(i);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  const more = Object.entries(f).filter(
    ([k, v]) =>
      v !== undefined &&
      v !== null &&
      v !== "" &&
      !["q", "sort", "asc", "heading", "ids", "trash", "archived"].includes(k),
  );
  const toggle = (i) =>
    A(
      selected.includes(i.id)
        ? selected.filter((x) => x !== i.id)
        : [...selected, i.id],
    );
  const tap = (i) => (selected ? toggle(i) : detail(i));
  return (
    <>
      <div className="pageheading">
        <div>
          <h1>
            {f.heading ||
              f.group ||
              f.opt ||
              (f.trash ? "Κάδος" : f.archived ? "Αρχείο" : "Η συλλογή μου")}
          </h1>
          <p>
            {rows.length} αντικείμενα ·{" "}
            {euro(sum(rows, (i) => (i.sale ? net(i) : val(i))))}
          </p>
        </div>
        <div className="bar">
          <Btn icon={FileUp} onClick={() => open("import")}>
            Εισαγωγή
          </Btn>
          <Btn icon={CheckSquare} onClick={() => A(selected ? null : [])}>
            {selected ? "Ακύρωση" : "Επιλογή"}
          </Btn>
        </div>
      </div>
      <div className="toolbar">
        <div className="searchbox">
          <Search size={18} />
          <input
            aria-label="Αναζήτηση συλλογής"
            value={f.q || ""}
            onChange={(e) => change({ q: e.target.value })}
            placeholder="Αναζήτηση στη συλλογή"
          />
        </div>
        <select
          aria-label="Ενότητα"
          value={f.group || ""}
          onChange={(e) => change({ group: e.target.value })}
        >
          <option value="">Όλες οι κατηγορίες</option>
          {catsAll.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          aria-label="Ταξινόμηση"
          value={(f.sort || "Αξία") + (f.asc ? " a" : " d")}
          onChange={(e) =>
            change({
              sort: e.target.value.slice(0, -2),
              asc: e.target.value.endsWith("a"),
            })
          }
        >
          {Object.keys(sorts).flatMap((x) => [
            <option value={x + " d"} key={x}>
              {x} · {x === "Όνομα" ? "Α–Ω" : "φθίνουσα"}
            </option>,
            <option key={x + "a"} value={x + " a"}>
              {x} · {x === "Όνομα" ? "Ω–Α" : "αύξουσα"}
            </option>,
          ])}
        </select>
        <Btn
          icon={SlidersHorizontal}
          kind={panel ? "selected" : ""}
          onClick={() => P(!panel)}
        >
          Φίλτρα{more.length ? " (" + more.length + ")" : ""}
        </Btn>
        <div className="tabs">
          {[
            ["Πλέγμα", LayoutGrid],
            ["Πίνακας", Table2],
            ["Λίστα", List],
          ].map(([k, I]) => (
            <button
              aria-pressed={view === k}
              key={k}
              title={k}
              aria-label={k}
              onClick={() => V(k)}
            >
              <I size={18} />
            </button>
          ))}
        </div>
      </div>
      {panel && (
        <div className="panel filters">
          {field("opt", "Προβολή", Object.keys(rules))}
          {field(
            "platform",
            "Πλατφόρμα",
            unique([...platforms, ...d.items.map((i) => i.platform)]),
          )}
          {field(
            "franchise",
            "Franchise",
            unique(d.items.map((i) => i.franchise)),
          )}
          {field("condition", "Κατάσταση", conditions)}
          {field("region", "Region", regions)}
          {field("completeness", "Πληρότητα", complete)}
          {field("auth", "Αυθεντικότητα", [
            "Αυθεντικό",
            "Ανεπιβεβαίωτο",
            "Αντίγραφο",
            "Πρόβλημα",
          ])}
          {field("rarity", "Σπανιότητα", unique(d.items.map((i) => i.rarity)))}
          {field("action", "Ενδιαφέρον", ["Hold", "Watch", "Sell"])}
          {field("binder", "Binder", d.binders)}
          {[
            ["val", "Αξία"],
            ["cost", "Κόστος"],
            ["gain", "Κέρδος"],
            ["roi", "ROI %"],
          ].map(([k, t]) => (
            <div key={k} className="inline">
              {field("min" + k, t + " από", "number", { min: undefined })}
              {field("max" + k, "έως", "number", { min: undefined })}
            </div>
          ))}
          {field("from", "Αγορά από", "date")}
          {field("to", "Αγορά έως", "date")}
        </div>
      )}
      {(more.length > 0 || f.ids || f.archived || f.trash) && (
        <div className="bar">
          {more.map(([k, v]) => (
            <Btn
              kind="small"
              key={k}
              onClick={() => change({ [k]: undefined })}
            >
              {k.startsWith("min") ? "≥ " : k.startsWith("max") ? "≤ " : ""}
              {String(v)} <X size={14} />
            </Btn>
          ))}
          <button
            className="textbtn"
            onClick={() => {
              A(null);
              F({});
            }}
          >
            Καθαρισμός
          </button>
        </div>
      )}
      {selected && (
        <div className="bar panel bulk">
          <Tick
            value={selected.length === rows.length}
            onChange={(v) => A(v ? rows.map((i) => i.id) : [])}
          >
            Όλα ({selected.length})
          </Tick>
          <Btn
            disabled={!selected.length}
            kind="primary"
            onClick={() => open("bulk", { ids: selected, done: () => A(null) })}
          >
            Μαζική επεξεργασία
          </Btn>
        </div>
      )}
      {!rows.length ? (
        <Empty>Δεν βρέθηκαν αντικείμενα.</Empty>
      ) : view === "Πλέγμα" ? (
        <div className="tiles">
          {rows.slice(0, limit).map((i) => (
            <Tile
              key={i.id}
              i={i}
              selection={selected?.includes(i.id)}
              toggle={selected ? toggle : null}
            />
          ))}
        </div>
      ) : view === "Λίστα" ? (
        <section className="panel">
          {rows.slice(0, limit).map((i) => (
            <div className="inline" key={i.id}>
              {selected && (
                <Tick
                  value={selected.includes(i.id)}
                  onChange={() => toggle(i)}
                />
              )}
              <ItemRow i={i} onClick={() => tap(i)} />
              <Fav i={i} />
            </div>
          ))}
        </section>
      ) : (
        <div className="tablebox">
          <table>
            <thead>
              <tr>
                {[
                  "Αντικείμενο",
                  "Πλατφόρμα",
                  "Πληρότητα",
                  "Κατάσταση",
                  "Αξία",
                  "Κόστος",
                  "Κέρδος",
                  "ROI",
                  "Region",
                  "Αγορά",
                ].map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, limit).map((i) => (
                <tr key={i.id} onClick={() => tap(i)}>
                  <td>
                    <button className="inline">
                      {selected && (
                        <input
                          type="checkbox"
                          checked={selected.includes(i.id)}
                          readOnly
                        />
                      )}
                      <Cover item={i} />
                      {title(i)}
                    </button>
                  </td>
                  <td>{i.platform}</td>
                  <td>{i.completeness}</td>
                  <td>{i.condition}</td>
                  <td>{euro(val(i))}</td>
                  <td>{euro(cost(i))}</td>
                  <td className={tone(gain(i))}>{euro(gain(i))}</td>
                  <td>{pct(roi(i))}</td>
                  <td>{i.region}</td>
                  <td>{date(i.buy?.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {limit < rows.length && (
        <Btn onClick={() => L(limit + 60)}>
          Περισσότερα ({rows.length - limit})
        </Btn>
      )}
    </>
  );
}
export function Bulk({ ids, done }) {
  const { d, save, close } = useVault(),
    [x, S] = useState({}),
    f = fields(x, S);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const { tag, ...props } = x,
          patch = Object.fromEntries(
            Object.entries(props).filter(([, v]) => v !== ""),
          );
        if (
          await save(
            {
              ...d,
              items: d.items.map((i) =>
                ids.includes(i.id)
                  ? { ...i, ...patch, tags: unique([...(i.tags || []), tag]) }
                  : i,
              ),
            },
            "Μαζική αλλαγή",
            ids,
          )
        ) {
          done();
          close();
        }
      }}
    >
      <p>Θα αλλάξουν μόνο τα συμπληρωμένα πεδία για {ids.length} αντίτυπα.</p>
      <div className="formgrid">
        {f("condition", "Κατάσταση", conditions)}
        {f("completeness", "Πληρότητα", complete)}
        {f("region", "Region", regions)}
        {f("category", "Κατηγορία", [...cats, ...d.categories])}
        {f("tag", "Επιπλέον κατηγορία", unique([...groups, ...d.categories]))}
        {f("platform", "Πλατφόρμα", "text", { list: platforms })}
        {f("action", "Στάση", ["Hold", "Watch", "Sell"])}
        {f("binder", "Binder", d.binders)}
        {["favorite", "forSale", "hold", "archived"].map((k, j) => (
          <Field
            key={k}
            label={
              ["Αγαπημένο", "Προς πώληση", "Διακράτηση", "Αρχειοθέτηση"][j]
            }
            options={["Ναι", "Όχι"]}
            value={x[k] == null || x[k] === "" ? "" : x[k] ? "Ναι" : "Όχι"}
            onChange={(v) => S({ ...x, [k]: v ? v === "Ναι" : "" })}
          />
        ))}
      </div>
      <Save />
    </form>
  );
}
