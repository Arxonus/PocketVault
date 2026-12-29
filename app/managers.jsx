import React, { useState } from "react";
import {
  Plus,
  Trash2,
  Check,
  CheckCircle2,
  Circle,
  ShoppingBag,
  Tags,
  Wallet,
  Archive,
  History,
  Copy,
  FileUp,
  Upload as UploadIcon,
  Camera,
  Library,
  Notebook,
  Search,
  Clock,
  Heart,
  Calculator,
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
} from "./core";
import { Buying } from "./details";
import { Finance } from "./dashboard";
export function Transactions({ sales }) {
  const { d, open, nav, detail, list } = useVault(),
    [q, Q] = useState(""),
    kind = sales ? "sale" : "buy",
    rows = d.items
      .filter((i) => !i.trash && i[kind] && matches(i, q))
      .sort((a, b) => (b[kind].date || "").localeCompare(a[kind].date || ""));
  return (
    <>
      <div className="pageheading">
        <h1>Συναλλαγές</h1>
        <div className="bar">
          <Btn icon={Plus} onClick={() => open("tx", { kind: "buy" })}>
            Αγορά
          </Btn>
          <Btn
            icon={ShoppingBag}
            kind="primary"
            onClick={() => open("tx", { kind: "sale" })}
          >
            Πώληση
          </Btn>
        </div>
      </div>
      <section className="panel">
        <Finance />
        <small>Τα άγνωστα κόστη εξαιρούνται από το κέρδος και το ROI.</small>
      </section>
      <div className="row">
        <Tabs
          values={["Αγορές", "Πωλήσεις"]}
          value={sales ? "Πωλήσεις" : "Αγορές"}
          onChange={(k) => nav(k === "Αγορές" ? "transactions" : "sales")}
        />
        <div className="searchbox">
          <Search size={16} />
          <input
            aria-label="Αναζήτηση συναλλαγών"
            value={q}
            onChange={(e) => Q(e.target.value)}
            placeholder="Αναζήτηση"
          />
        </div>
      </div>
      <section className="panel">
        {rows.map((i) => (
          <div key={i.id} className="entry">
            <button className="inline grow" onClick={() => detail(i)}>
              <Cover item={i} />
              <span>
                <strong>{title(i)}</strong>
                <small>
                  {date(i[kind].date)} · {i[kind].store} {i[kind].status}
                </small>
              </span>
            </button>
            <button onClick={() => open("tx", { item: i, kind })}>
              <b>{euro(sales ? net(i) : cost(i))}</b>
              <small>
                {sales
                  ? "Κέρδος " + euro(gain(i))
                  : i.buy.price + " " + i.buy.currency}
              </small>
            </button>
            <Btn kind="small" onClick={() => open("tx", { item: i, kind })}>
              Διόρθωση
            </Btn>
          </div>
        ))}
        {!rows.length && (
          <Empty icon={Wallet}>
            Δεν υπάρχουν καταχωρισμένες {sales ? "πωλήσεις" : "αγορές"}.
          </Empty>
        )}
      </section>
    </>
  );
}
export function Tx({ item, kind }) {
  const { d, update, close, open, live, toast } = useVault(),
    buy = kind === "buy",
    [i, I] = useState(item),
    [q, Q] = useState(""),
    [x, S] = useState(item?.[kind] || { currency: "EUR", date: today() }),
    f = fields(x, S),
    label = buy ? "Αγορά" : "Πώληση",
    r = { ...i, [kind]: x };
  async function apply(undo = false) {
    if (!i) return;
    if (undo && !confirm("Να αναιρεθεί η συναλλαγή για αυτό το αντίτυπο;"))
      return;
    if (!undo && !known(x.price))
      return toast("Συμπλήρωσε την τιμή συναλλαγής.");
    if (
      await update(
        {
          ...i,
          [kind]: undo ? null : x,
          ...(buy
            ? {}
            : {
                forSale: undo ? !!i.sale?.wasListed : false,
                sale: undo
                  ? null
                  : { ...x, wasListed: i.sale?.wasListed ?? i.forSale },
              }),
        },
        (undo ? "Αναίρεση · " : "") + label + " · " + i.name,
      )
    )
      close();
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
    >
      <div className="stack">
        {!i ? (
          <>
            <Field
              label="Αναζήτηση αντικειμένου"
              value={q}
              onChange={Q}
              autoFocus
            />
            {buy && (
              <Btn
                onClick={() =>
                  open("edit", {
                    tab: "Στοιχεία",
                    item: { buy: { currency: "EUR", date: today() } },
                  })
                }
              >
                Νέο αντικείμενο με αγορά
              </Btn>
            )}
            {live
              .filter((x) => matches(x, q))
              .map((x) => (
                <ItemRow
                  key={x.id}
                  i={x}
                  onClick={() => {
                    I(x);
                    S(x[kind] || { currency: "EUR", date: today() });
                  }}
                >
                  <small>
                    {x.buy ? "Κόστος " + euro(cost(x)) : x.id.slice(-5)}
                  </small>
                </ItemRow>
              ))}
          </>
        ) : (
          <>
            <ItemRow i={i} onClick={() => I(null)} />
            {buy ? (
              <Buying x={x} set={S} />
            ) : (
              <>
                <div className="formgrid">
                  {f("price", "Τιμή πώλησης (€)", "number", { required: true })}
                  {f("date", "Ημερομηνία πώλησης", "date", { required: true })}
                  {f("store", "Πλατφόρμα")}
                  {f("fees", "Προμήθειες (€)", "number")}
                  {f("ship", "Μεταφορικά (€)", "number")}
                </div>
                <div className="metrics">
                  <Money
                    label="Καθαρό ποσό"
                    n={known(x.price) ? net(r) : null}
                  />
                  <Money label="Κέρδος" n={known(x.price) ? gain(r) : null} />
                  <Money label="ROI" n={known(x.price) ? pct(roi(r)) : "—"} />
                </div>
              </>
            )}
          </>
        )}
      </div>
      {i && (
        <Save
          extra={
            i[kind] && (
              <Btn kind="danger" onClick={() => apply(true)}>
                Αναίρεση συναλλαγής
              </Btn>
            )
          }
        />
      )}
    </form>
  );
}
const todo = [
  "Προς πώληση",
  "Χρειάζεται φωτογράφιση",
  "Χρειάζεται νέα φωτογράφιση",
  "Χρειάζεται έλεγχο αυθεντικότητας",
  "Χρειάζεται επιβεβαίωση κατάστασης",
  "Χρειάζεται ενημέρωση τιμής",
  "Εκκρεμεί παραλαβή",
  "Λείπει κουτί",
  "Λείπει manual",
  "Λείπει αξεσουάρ",
  "Χρειάζεται επισκευή",
  "Υποψήφιο για grading",
  "Εκκρεμής καταχώριση",
  "Έλεγχος διπλομέτρησης",
];
export function Tasks() {
  const { d, open, save } = useVault(),
    [tab, T] = useState("Ανοιχτές"),
    rows = d.tasks
      .filter((t) => !!t.done === (tab === "Ολοκληρωμένες"))
      .sort(
        (a, b) =>
          priorities.indexOf(a.priority) - priorities.indexOf(b.priority) ||
          (a.date || "z").localeCompare(b.date || "z"),
      );
  return (
    <>
      <div className="pageheading">
        <h1>Εκκρεμότητες</h1>
        <Btn icon={Plus} kind="primary" onClick={() => open("task")}>
          Νέα εργασία
        </Btn>
      </div>
      <Tabs values={["Ανοιχτές", "Ολοκληρωμένες"]} value={tab} onChange={T} />
      <section className="panel">
        {rows.map((t) => {
          let i = d.items.find((i) => i.id === t.item);
          return (
            <div className="entry" key={t.id}>
              <Icon
                label="Αλλαγή κατάστασης"
                icon={t.done ? CheckCircle2 : Circle}
                onClick={() =>
                  save(
                    {
                      ...d,
                      tasks: d.tasks.map((y) =>
                        y === t ? { ...t, done: !t.done } : y,
                      ),
                    },
                    t.done ? "Επαναφορά εργασίας" : "Ολοκλήρωση εργασίας",
                    i ? [i.id] : [],
                  )
                }
              />
              {i && <Cover item={i} />}
              <button className="grow" onClick={() => open("task", { t })}>
                <strong>{t.title}</strong>
                <small>{i?.name}</small>
                <small>{t.notes}</small>
              </button>
              <button onClick={() => open("task", { t })}>
                {t.priority}
                <small>{date(t.date)}</small>
              </button>
            </div>
          );
        })}
        {!rows.length && (
          <Empty icon={CheckCircle2}>
            Δεν υπάρχουν εργασίες σε αυτή την προβολή.
          </Empty>
        )}
      </section>
    </>
  );
}
export function Task({ t }) {
  const { d, save, close, detail } = useVault(),
    [x, S] = useState({ id: id(), priority: "Μεσαία", ...t }),
    f = fields(x, S),
    i = d.items.find((i) => i.id === x.item);
  async function apply(del) {
    if (del && !confirm("Διαγραφή εργασίας;")) return;
    let a = d.tasks.filter((t) => t.id !== x.id);
    if (!del) a.unshift(x);
    if (
      await save(
        { ...d, tasks: a },
        del ? "Διαγραφή εργασίας" : x.title,
        x.item ? [x.item] : [],
      )
    )
      close();
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply(false);
      }}
    >
      <div className="formgrid">
        {f("title", "Εργασία", "text", {
          list: todo,
          wide: true,
          required: true,
        })}
        <label className="field wide">
          <span>Αντικείμενο</span>
          <select
            value={x.item || ""}
            onChange={(e) => S({ ...x, item: e.target.value })}
          >
            <option value="">Χωρίς σύνδεση</option>
            {d.items
              .filter((i) => !i.trash)
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} · {i.completeness} · {i.id.slice(-5)}
                </option>
              ))}
          </select>
        </label>
        {f("priority", "Προτεραιότητα", priorities)}
        {f("date", "Προθεσμία", "date")}
        {f("notes", "Σημειώσεις", "textarea", { wide: true })}
      </div>
      {i && <ItemRow i={i} />}
      <Tick value={x.done} onChange={(v) => S({ ...x, done: v })}>
        Ολοκληρώθηκε
      </Tick>
      <Save
        extra={
          t?.id && (
            <Btn kind="danger" onClick={() => apply(true)}>
              Διαγραφή
            </Btn>
          )
        }
      />
    </form>
  );
}
export function watch(w) {
  let p = (w.prices || []).filter(
    (p) => p.time >= Date.now() - 30 * 86400000 && known(p.value),
  );
  if (p.length < 2 || p[0].value <= 0) return null;
  return (p.at(-1).value / p[0].value - 1) * 100;
}
function owned(live, w) {
  return live.find((i) => i.id === w.match || norm(i.name) === norm(w.name));
}
export function Wishlist() {
  let { d, open, live } = useVault();
  return (
    <>
      <div className="pageheading">
        <h1>Wishlist</h1>
        <Btn kind="primary" icon={Plus} onClick={() => open("wish")}>
          Νέα επιθυμία
        </Btn>
      </div>
      <p>
        Ειδοποίηση για μεταβολή τουλάχιστον 15% μέσα στις τελευταίες 30 ημέρες,
        με δύο ή περισσότερες τιμές.
      </p>
      <div className="wishgrid">
        {d.wishes.map((w) => {
          let i = owned(live, w),
            delta =
              known(w.current) && known(w.target) ? w.current - w.target : null;
          return (
            <section className="panel stack" key={w.id}>
              <button className="inline" onClick={() => open("wish", { w })}>
                {i ? (
                  <Cover item={i} />
                ) : (
                  <span className="statIcon">
                    <Heart size={20} />
                  </span>
                )}
                <strong>{w.name}</strong>
              </button>
              {i && (
                <small>
                  Υπάρχει σε {i.completeness || "άγνωστη πληρότητα"} · Ζητούμενο{" "}
                  {w.completeness || "προς έλεγχο"}
                </small>
              )}
              <div className="metrics">
                <Money label="Τιμή" n={w.current} />
                <Money label="Στόχος" n={w.target} />
                <Money label="Διαφορά" n={delta} />
              </div>
              <div className="bar">
                <Btn onClick={() => open("wish", { w })}>Επεξεργασία</Btn>
                <Btn
                  icon={ShoppingBag}
                  onClick={() =>
                    open("edit", {
                      wish: w,
                      item: { buy: { date: today(), currency: "EUR" } },
                    })
                  }
                >
                  Αγοράστηκε
                </Btn>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
export function Wish({ w }) {
  const { d, live, save, close } = useVault(),
    [x, S] = useState(w || { id: id() }),
    f = fields(x, S),
    i = owned(live, x);
  async function apply(del) {
    if (del && !confirm("Αφαίρεση από τη Wishlist;")) return;
    let a = d.wishes.filter((w) => w.id !== x.id);
    if (!del)
      a.unshift({
        ...x,
        prices:
          known(x.current) && x.current !== w?.current
            ? [...(x.prices || []), { time: Date.now(), value: x.current }]
            : x.prices,
      });
    if (await save({ ...d, wishes: a }, "Wishlist · " + x.name)) close();
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply(false);
      }}
    >
      <div className="formgrid">
        {f("name", "Όνομα", "text", { required: true, wide: true })}
        {f("target", "Τιμή στόχος (€)", "number")}
        {f("current", "Τρέχουσα τιμή (€)", "number")}
        {f("max", "Μέγιστη τιμή (€)", "number")}
        {f("priority", "Προτεραιότητα", priorities)}
        {f("region", "Region", regions)}
        {f("condition", "Κατάσταση", conditions)}
        {f("completeness", "Πληρότητα", complete)}
        {f("urls", "Αγγελίες, μία ανά γραμμή", "textarea", { wide: true })}
      </div>
      {i && <ItemRow i={i} />}
      {x.urls
        ?.split("\n")
        .filter(safe)
        .map((u, j) => (
          <a key={j} target="_blank" rel="noreferrer" href={u}>
            Αγγελία {j + 1}{" "}
          </a>
        ))}
      <Searches i={x} />
      <Save
        extra={
          w && (
            <Btn kind="danger" onClick={() => apply(true)}>
              Αφαίρεση
            </Btn>
          )
        }
      />
    </form>
  );
}
export function Cards() {
  const { d, live, save, open, list } = useVault(),
    [b, B] = useState(""),
    rows = live.filter((i) => i.category === "Κάρτες");
  return (
    <>
      <div className="pageheading">
        <h1>Κάρτες</h1>
        <div className="bar">
          <Btn icon={FileUp} onClick={() => open("import", { card: true })}>
            Μαζική εισαγωγή
          </Btn>
          <Btn
            kind="primary"
            icon={Plus}
            onClick={() =>
              open("edit", {
                item: {
                  category: "Κάρτες",
                  franchise: "Yu-Gi-Oh!",
                  brand: "Άλλο",
                },
              })
            }
          >
            Νέα κάρτα
          </Btn>
        </div>
      </div>
      <section className="panel stack">
        <h3>Binders</h3>
        <div className="bar">
          <Field value={b} onChange={B} label="Όνομα binder" />
          <Btn
            icon={Plus}
            disabled={!b.trim()}
            onClick={async () => {
              if (
                await save(
                  { ...d, binders: unique([...d.binders, b.trim()]) },
                  "Δημιουργία binder",
                )
              )
                B("");
            }}
          >
            Δημιουργία
          </Btn>
        </div>
        {d.binders.map((v) => (
          <div className="entry" key={v}>
            <button onClick={() => list({ group: "Κάρτες", binder: v })}>
              {v} · {rows.filter((i) => i.binder === v).length} κάρτες
            </button>
            <Btn
              onClick={() => {
                let name = prompt("Νέο όνομα binder", v)?.trim();
                if (name && name !== v)
                  save(
                    {
                      ...d,
                      binders: unique(
                        d.binders.map((x) => (x === v ? name : x)),
                      ),
                      items: d.items.map((i) =>
                        i.binder === v ? { ...i, binder: name } : i,
                      ),
                    },
                    "Μετονομασία binder",
                  );
              }}
            >
              Μετονομασία
            </Btn>
            <Icon
              icon={Trash2}
              label="Αφαίρεση binder"
              onClick={() =>
                confirm("Αφαίρεση binder χωρίς διαγραφή καρτών;") &&
                save(
                  {
                    ...d,
                    binders: d.binders.filter((x) => x !== v),
                    items: d.items.map((i) =>
                      i.binder === v ? { ...i, binder: "" } : i,
                    ),
                  },
                  "Αφαίρεση binder",
                )
              }
            />
          </div>
        ))}
      </section>
      <div className="bar">
        {["Yu-Gi-Oh! Cards", "Pokémon", "Άλλες κάρτες"].map((k) => (
          <Btn
            key={k}
            onClick={() => list({ group: k, ids: rows.map((i) => i.id) })}
          >
            {k}
          </Btn>
        ))}
      </div>
      {rows.length ? (
        <div className="tiles">
          {rows.map((i) => (
            <Tile key={i.id} i={i} />
          ))}
        </div>
      ) : (
        <Empty icon={Library}>
          Δεν έχουν καταχωριστεί ακόμη κάρτες. Η καρτέλα κάθε κάρτας
          περιλαμβάνει υπολογισμό grading.
        </Empty>
      )}
    </>
  );
}
export function Log() {
  const { d, list } = useVault();
  return (
    <>
      <h1>Ιστορικό</h1>
      <section className="panel">
        {d.events.map((e, j) => (
          <div className="entry" key={j}>
            <Clock size={17} />
            <span className="grow">
              {e.title}
              <small>
                {new Date(e.time).toLocaleString("el-GR")}{" "}
                {e.fields?.join(", ")}
              </small>
            </span>
            {e.ids?.length > 0 && (
              <Btn
                onClick={() => {
                  let i = d.items.find((i) => i.id === e.ids[0]);
                  list({
                    ids: e.ids,
                    heading: e.title,
                    trash: i?.trash,
                    archived: i?.archived,
                    opt: i?.sale ? "Πωλημένα" : "",
                  });
                }}
              >
                {e.ids.length} εγγρ.
              </Btn>
            )}
          </div>
        ))}
      </section>
    </>
  );
}
