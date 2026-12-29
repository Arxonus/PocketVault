"use client";
import React, { useEffect, useState, useRef } from "react";
import {
  LayoutDashboard,
  LibraryBig,
  ChartNoAxesCombined,
  ArrowLeftRight,
  Heart,
  ClipboardList,
  History,
  Settings,
  Layers,
  Boxes,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Plus,
  ChevronRight,
  ChevronDown,
  X,
  SquareStack,
  Gamepad2,
  Monitor,
  Tags,
  Star,
  Sun,
  Moon,
  Bell,
  Check,
  LoaderCircle,
  CircleDashed,
  Bookmark,
  CloudCheck,
  ShieldCheck,
  Wallet,
  Archive,
  ShoppingBag,
  HandCoins,
  NotebookTabs,
  GalleryVerticalEnd,
  Joystick,
  Landmark,
  Gamepad,
  Disc3,
} from "lucide-react";
import {
  VaultContext,
  useVault,
  active,
  keyFor,
  val,
  unique,
  total,
  now,
  today,
  id,
  euro,
  pct,
  date,
  title,
  ItemRow,
  Icon,
  Btn,
  Modal,
  Empty,
  matches,
  member,
  groups,
  known,
  Field,
  tone,
} from "./core";
import { Dashboard, Invest, Audit } from "./dashboard";
import { Collection, Bulk } from "./inventory";
import { Editor } from "./details";
import {
  Transactions,
  Tx,
  Tasks,
  Task,
  Wishlist,
  Wish,
  Cards,
  Log,
  watch,
} from "./managers";
import { Settings as Preferences, Import } from "./data";
const sections = {
  home: ["Επισκόπηση", LayoutDashboard],
  collection: ["Η συλλογή μου", LibraryBig],
  transactions: ["Συναλλαγές", ArrowLeftRight],
  invest: ["Επενδύσεις", ChartNoAxesCombined],
  cards: ["Κάρτες", GalleryVerticalEnd],
  wishlist: ["Wishlist", Heart],
  tasks: ["Εκκρεμότητες", ClipboardList],
  history: ["Ιστορικό", History],
  settings: ["Ρυθμίσεις", Settings],
};
const pages = {
  home: Dashboard,
  collection: Collection,
  transactions: Transactions,
  sales: Transactions,
  invest: Invest,
  cards: Cards,
  wishlist: Wishlist,
  tasks: Tasks,
  history: Log,
  settings: Preferences,
};
function Pokeball() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="12" cy="12" r="9.3" />
      <path d="M3 12h6m6 0h6" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function Finder() {
  let { d, detail, list } = useVault(),
    [q, Q] = useState(""),
    rows = d.items
      .filter((i) => !i.trash && matches(i, q))
      .sort((a, b) => val(b) - val(a));
  return (
    <div className="stack">
      <div className="searchbox">
        <Search size={18} />
        <input
          autoFocus
          value={q}
          aria-label="Αναζήτηση"
          onChange={(e) => Q(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && rows[0]) detail(rows[0]);
          }}
          placeholder="Τίτλος, πλατφόρμα, barcode…"
        />
      </div>
      {rows.slice(0, 20).map((i) => (
        <ItemRow key={i.id} i={i} />
      ))}
      {!rows.length && <Empty>Κανένα αποτέλεσμα.</Empty>}
      {rows.length > 20 && (
        <Btn onClick={() => list({ q })}>Όλα τα ενεργά αποτελέσματα</Btn>
      )}
    </div>
  );
}
function Alerts() {
  const { d, alerts, detail, open, list, nav, live } = useVault(),
    unknown = live.filter((i) => val(i) == null);
  return (
    <div className="stack">
      <h3>Μεταβολές 15% σε 30 ημέρες</h3>
      {alerts.length ? (
        alerts.map(([i, n]) => (
          <button
            className="entry"
            key={i.id}
            onClick={() =>
              d.wishes.includes(i) ? open("wish", { w: i }) : detail(i)
            }
          >
            {i.name}
            <b className={tone(n)}>{pct(n)}</b>
          </button>
        ))
      ) : (
        <small>Δεν καταγράφηκαν μεταβολές με επαρκή στοιχεία.</small>
      )}
      {unknown.length > 0 && (
        <Btn onClick={() => list({ opt: "Χωρίς αποτίμηση" })}>
          Χωρίς αποτίμηση · {unknown.length}
        </Btn>
      )}
      <Btn onClick={() => nav("tasks")}>
        Ανοιχτές εργασίες · {d.tasks.filter((t) => !t.done).length}
      </Btn>
    </div>
  );
}
function Categories() {
  let { d, list } = useVault();
  return (
    <div className="stack">
      {unique([...groups, ...d.categories]).map((g) => (
        <button className="entry" key={g} onClick={() => list({ group: g })}>
          {g}
          <ChevronRight size={17} />
        </button>
      ))}
      {[
        "Αγαπημένα",
        "Προς πώληση",
        "Πωλημένα",
        "Διπλά αντίτυπα",
        "Χωρίς τιμή αγοράς",
      ].map((opt) => (
        <button key={opt} className="entry" onClick={() => list({ opt })}>
          {opt}
          <ChevronRight size={17} />
        </button>
      ))}
    </div>
  );
}
const mods = {
  edit: Editor,
  bulk: Bulk,
  import: Import,
  audit: Audit,
  tx: Tx,
  task: Task,
  wish: Wish,
  search: Finder,
  alerts: Alerts,
  groups: Categories,
};
export default function Vault({ signOut, onCatalog }) {
  const [state, D] = useState(null),
    [error, E] = useState(""),
    [page, G] = useState("home"),
    [collapsed, C] = useState(false),
    [mobile, M] = useState(false),
    [theme, T] = useState("dark"),
    [filters, F] = useState({}),
    [modal, U] = useState(null),
    [saving, B] = useState(false),
    [message, H] = useState(""),
    [remote, W] = useState(false),
    [offline, O] = useState(false);
  const currentScope = useRef(null);
  const [priceCheck, setPriceCheck] = useState(""),
    [checking, setChecking] = useState(false),
    autoAttempt = useRef(""),
    syncBusy = useRef(false);
  const busy = useRef(false),
    timer = useRef(),
    d = state?.data,
    primary = state?.primary === true,
    user = primary
      ? "collector"
      : (typeof d?.profileName === "string" && d.profileName.trim()) ||
        "Συλλέκτης",
    live = d?.items.filter(active) || [],
    counts = new Map();
  for (let i of live) counts.set(keyFor(i), (counts.get(keyFor(i)) || 0) + 1);
  const alerts = d
    ? [...d.wishes, ...live]
        .map((i) => [i, watch(i)])
        .filter(([, n]) => Math.abs(n) >= 15)
    : [];
  const toast = (msg) => {
    clearTimeout(timer.current);
    H(msg);
    timer.current = setTimeout(() => H(""), 3500);
  };
  const reloadSession = () => {
    D(null);
    U(null);
    window.location.replace("/");
  };
  const load = async () => {
    try {
      let r = await fetch("/api/vault", { cache: "no-store" });
      if (r.status === 401 || r.status === 403) {
        if (state) reloadSession();
        else E("Η σύνδεσή σου έληξε. Άνοιξε ξανά το PocketVault.");
        return;
      }
      if (!r.ok) throw Error();
      let v = await r.json();
      if (state && state.scope !== v.scope) return reloadSession();
      if (!busy.current) {
        if (!currentScope.current) {
          currentScope.current = v.scope;
          const prev = window.history.state;
          if (prev?.scope === v.scope && Object.hasOwn(pages, prev.page)) {
            G(prev.page);
            F(prev.filters || {});
          }
        }
        D((old) => (old?.rev > v.rev ? old : v));
        W(false);
        O(false);
        E("");
      }
    } catch {
      O(true);
      E("Αδυναμία σύνδεσης στη βάση. Έλεγξε τη σύνδεσή σου και δοκίμασε ξανά.");
    }
  };
  useEffect(() => {
    load();
    T(localStorage.getItem("pvtheme") || "dark");
    C(localStorage.getItem("pvside") === "true");
    const key = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open("search");
      }
      if (e.key === "Escape") M(false);
    };
    const back = (e) => {
      U(null);
      const previous = e.state?.scope === currentScope.current ? e.state : null;
      G(previous?.page || "home");
      F(previous?.filters || {});
      M(false);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("popstate", back);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("popstate", back);
    };
  }, []);
  useEffect(() => {
    if (!state) return;
    let stop = false;
    const poll = async () => {
      if (document.hidden || busy.current) return;
      try {
        let r = await fetch("/api/vault?rev=1", { cache: "no-store" });
        if (stop) return;
        if (r.status === 401 || r.status === 403) return reloadSession();
        if (!r.ok) throw Error();
        let v = await r.json();
        if (stop) return;
        if (v.scope !== state.scope) return reloadSession();
        if (busy.current) return;
        O(false);
        if (v.rev > state.rev) {
          if (modal) W(true);
          else await load();
        }
      } catch {
        O(true);
      }
    };
    let iv = setInterval(poll, 15000);
    window.addEventListener("focus", poll);
    document.addEventListener("visibilitychange", poll);
    const restore = (e) => {
      if (e.persisted) reloadSession();
    };
    window.addEventListener("pageshow", restore);
    if (remote && !modal) poll();
    return () => {
      stop = true;
      clearInterval(iv);
      window.removeEventListener("focus", poll);
      document.removeEventListener("visibilitychange", poll);
      window.removeEventListener("pageshow", restore);
    };
  }, [state, modal, remote]);
  async function checkPrices(quiet = false) {
    if (!primary || !state.scope || syncBusy.current || busy.current) return;
    syncBusy.current = true;
    setChecking(true);
    try {
      const r = await fetch("/api/quotes", {
        method: "POST",
        cache: "no-store",
        headers: { "x-vault": "quotes", "x-vault-scope": state.scope },
      });
      if (r.status === 403) return reloadSession();
      const ans = await r.json();
      if (!r.ok || !ans.ok)
        throw Error(
          ans.code === "wait"
            ? "Έγινε πρόσφατη προσπάθεια. Δοκίμασε σε 15 λεπτά."
            : "Η πηγή δεν έδωσε πλήρη στοιχεία. Οι προηγούμενες τιμές διατηρήθηκαν.",
        );
      setPriceCheck("");
      if (!quiet)
        toast(
          ans.unchanged
            ? "Ο σημερινός έλεγχος έχει ολοκληρωθεί."
            : "Ολοκληρώθηκε ο έλεγχος τιμών.",
        );
      if (!ans.unchanged || ans.summary?.day !== d.quoteStatus?.day) {
        if (document.querySelector("dialog[open]") || busy.current) W(true);
        else await load();
      }
    } catch (err) {
      const msg =
        err.message.startsWith("Έγινε") || err.message.startsWith("Η πηγή")
          ? err.message
          : "Δεν ολοκληρώθηκε η ενημέρωση. Διατηρήθηκαν οι προηγούμενες τιμές.";
      setPriceCheck(msg);
      if (!quiet) toast(msg);
    } finally {
      setChecking(false);
      syncBusy.current = false;
    }
  }
  useEffect(() => {
    if (!primary || !state?.scope || !d?.items?.some((i) => i.pcCondition))
      return;
    const run = () => {
      if (document.hidden || modal || busy.current || syncBusy.current) return;
      const day = new Date().toLocaleDateString("sv-SE", {
        timeZone: "Europe/Athens",
      });
      const hour = Number(
        new Date().toLocaleTimeString("en-GB", {
          timeZone: "Europe/Athens",
          hour: "2-digit",
          hourCycle: "h23",
        }),
      );
      if (d.quoteStatus?.day === day) {
        setPriceCheck("");
        return;
      }
      if (hour < 9 || autoAttempt.current === day) return;
      autoAttempt.current = day;
      checkPrices(true);
    };
    run();
    const timer = setInterval(run, 120000);
    document.addEventListener("visibilitychange", run);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", run);
    };
  }, [state, primary, modal]);
  const close = () => {
      if (!busy.current) U(null);
    },
    open = (key, props = {}) => {
      M(false);
      U({ key, props, nonce: id() });
    },
    detail = (item, tab) => open("edit", { item, tab });
  const nav = (next, f = {}) => {
    M(false);
    U(null);
    F(f);
    G(next);
    window.history.pushState(
      { page: next, filters: f, scope: state.scope },
      "",
      "/",
    );
    window.scrollTo(0, 0);
  };
  const list = (f = {}) => nav("collection", f);
  function changeTheme(t) {
    T(t);
    localStorage.setItem("pvtheme", t);
  }
  async function save(next, label, ids = [], restore = false) {
    if (busy.current) return false;
    busy.current = true;
    B(true);
    try {
      const time = now(),
        old = new Map(d.items.map((i) => [i.id, i])),
        changed = [];
      let items = restore
        ? next.items
        : next.items.map((i) => {
            let prev = old.get(i.id);
            if (i === prev) return i;
            changed.push(i.id);
            let a = {
              ...i,
              updated: time,
              tags: unique((i.tags || []).map((t) => t.trim())),
            };
            if (prev && prev.pc !== a.pc) {
              a.pcDate = today();
              if (prev.pcCondition) a.pcPaused = true;
            }
            const manualValue = (row) =>
              val({ ...row, privateQuote: undefined });
            if (
              !prev ||
              manualValue(prev) !== manualValue(a) ||
              prev.source !== a.source
            ) {
              let history = prev?.prices || [];
              if (!history.length && prev && known(manualValue(prev)))
                history = [
                  {
                    time:
                      Date.parse(prev.priceDate || prev.updated) ||
                      Date.now() - 1,
                    source: prev.source,
                    value: manualValue(prev),
                  },
                ];
              a.priceDate = today();
              a.prices = [
                ...history,
                { time: Date.now(), source: a.source, value: manualValue(a) },
              ];
            }
            return a;
          });
      let a = items.filter(active),
        value = total(a, val) ?? 0,
        points = next.points,
        last = points.at(-1);
      if (
        !last ||
        last.count !== a.length ||
        Math.abs(last.eur - value) > 0.00001
      )
        points = [...points, { time: Date.now(), count: a.length, eur: value }];
      let data = {
        ...next,
        items,
        points,
        events: [
          { time, title: label, ids: ids.length ? ids : changed },
          ...next.events,
        ],
      };
      let r = await fetch("/api/vault", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-vault": "save",
          "x-vault-scope": state.scope,
        },
        body: JSON.stringify({ rev: state.rev, data }),
      });
      if (r.status === 401 || r.status === 403) {
        reloadSession();
        return false;
      }
      if (r.status === 409) {
        W(true);
        throw Error("Νεότερη έκδοση σε άλλη συσκευή. Κλείσε για ανανέωση.");
      }
      if (!r.ok)
        throw Error(
          r.status === 413
            ? "Το αρχείο ξεπερνά το όριο της βάσης."
            : "Η αποθήκευση απέτυχε. Οι αλλαγές δεν καταχωρίστηκαν.",
        );
      D({ ...state, data, rev: (await r.json()).rev });
      O(false);
      toast("Αποθηκεύτηκε");
      return true;
    } catch (e) {
      toast(e.message);
      return false;
    } finally {
      B(false);
      busy.current = false;
    }
  }
  const update = (x, label) =>
    save(
      {
        ...d,
        items: d.items.map((i) => (x.id === i.id ? x : i)),
        binders: unique([...d.binders, x.binder]),
      },
      label,
      [x.id],
    );
  if (!d)
    return (
      <div className="loading">
        <img src="/favicon.svg" width="55" alt="" />
        PocketVault
        {error ? (
          <>
            <p>{error}</p>
            <Btn onClick={() => window.location.replace("/")}>Δοκιμή ξανά</Btn>
          </>
        ) : (
          <LoaderCircle className="spinner" />
        )}
      </div>
    );
  const context = {
    d,
    primary,
    scope: state.scope,
    checking,
    checkPrices,
    priceCheck,
    live,
    counts,
    filters,
    setFilters: F,
    nav,
    list,
    detail,
    open,
    close,
    update,
    save,
    saving,
    toast,
    alerts,
    theme,
    changeTheme,
  };
  const Page = pages[page],
    Mod = modal && mods[modal.key],
    props = modal?.props || {},
    unread = alerts.length + live.filter((i) => val(i) == null).length;
  const name = {
    edit: props.duplicate
      ? "Νέο αντίτυπο"
      : props.item?.id
        ? "Καρτέλα αντικειμένου"
        : "Νέο αντικείμενο",
    bulk: "Μαζική επεξεργασία",
    import: "Εισαγωγή αρχείου",
    audit: "Πηγές αποτίμησης",
    tx: props.kind === "buy" ? "Καταχώριση αγοράς" : "Καταχώριση πώλησης",
    task: "Εργασία",
    wish: "Wishlist",
    search: "Αναζήτηση",
    alerts: "Ειδοποιήσεις",
    groups: "Κατηγορίες",
  };
  const menu = (k) => {
    let [s, I] = sections[k],
      on =
        (page === k &&
          !(k === "collection" && (filters.group || filters.opt))) ||
        (page === "sales" && k === "transactions");
    return (
      <button
        key={k}
        className={on ? "active" : ""}
        onClick={() => nav(k)}
        title={s}
      >
        <I size={20} />
        <span>{s}</span>
        {k === "tasks" && d.tasks.some((t) => !t.done) && (
          <em>{d.tasks.filter((t) => !t.done).length}</em>
        )}
      </button>
    );
  };
  const add = () =>
    open("edit", {
      item:
        page === "cards"
          ? { category: "Κάρτες", brand: "Άλλο", franchise: "Yu-Gi-Oh!" }
          : undefined,
    });
  return (
    <VaultContext.Provider value={context}>
      <div
        className={
          "shell " +
          (collapsed ? "collapsed " : "") +
          (mobile ? "mobileopen " : "")
        }
        data-theme={theme}
      >
        {mobile && (
          <button
            className="scrim"
            onClick={() => M(false)}
            aria-label="Κλείσιμο μενού"
          />
        )}
        <aside>
          <div className="brand">
            <button onClick={() => nav("home")}>
              <img src="/favicon.svg" alt="" width="34" />
              <span>PocketVault</span>
            </button>
            <Icon icon={X} label="Κλείσιμο" onClick={() => M(false)} />
          </div>
          <nav>
            {[
              "home",
              "collection",
              "transactions",
              "invest",
              "cards",
              "wishlist",
              "tasks",
            ].map(menu)}
            <div className="divider" />
            <small className="navname">ΣΥΛΛΟΓΕΣ</small>
            {[
              [Pokeball, "Pokémon"],
              [Gamepad2, "Nintendo"],
              [Joystick, "PlayStation"],
              [Tags, "Προς πώληση"],
            ].map(([I, t], j) => (
              <button
                key={t}
                title={t}
                className={(filters.group || filters.opt) === t ? "active" : ""}
                onClick={() => list(j === 3 ? { opt: t } : { group: t })}
              >
                <I size={20} />
                <span>{t}</span>
              </button>
            ))}
            <button title="Όλες οι κατηγορίες" onClick={() => open("groups")}>
              <Layers size={20} />
              <span>Κατηγορίες</span>
              <ChevronRight size={16} />
            </button>
            <div className="asideEnd">
              {menu("history")}
              {menu("settings")}
              <a className="exitlink" href={signOut} target="_top">
                Αποσύνδεση
              </a>
            </div>
          </nav>
          <div className="profile">
            <div className="avatar">{user.slice(0, 2).toUpperCase()}</div>
            <div className="grow cut">
              <strong className="cut">{user}</strong>
              <small>
                <ShieldCheck size={13} />{" "}
                {primary ? "Διαχειριστής" : "Ιδιωτική συλλογή"}
              </small>
            </div>
            <Icon
              icon={theme === "dark" ? Sun : Moon}
              label="Εμφάνιση"
              onClick={() => changeTheme(theme === "dark" ? "light" : "dark")}
            />
          </div>
        </aside>
        <div className="workspace">
          <header>
            <div className="desk">
              <Icon
                icon={collapsed ? PanelLeftOpen : PanelLeftClose}
                label="Σύμπτυξη μενού"
                onClick={() => {
                  localStorage.setItem("pvside", String(!collapsed));
                  C(!collapsed);
                }}
              />
            </div>
            <button className="mobilebrand" onClick={() => M(true)}>
              <img src="/favicon.svg" alt="" width="28" />
              PocketVault
            </button>
            <button
              className="searchbox global"
              title="Αναζήτηση"
              aria-label="Αναζήτηση"
              onClick={() => open("search")}
            >
              <Search size={19} />
              <span>Αναζήτηση στη συλλογή…</span>
              <kbd>⌘ K</kbd>
            </button>
            <div className="grow desktopgrow" />
            <button
              type="button"
              className="gallerylink"
              onClick={onCatalog}
              title="Δημόσιος κατάλογος"
              aria-label="Δημόσιος κατάλογος"
            >
              <LibraryBig size={18} />
              <span>Κατάλογος</span>
            </button>
            {offline ? (
              <span className="loss">Εκτός σύνδεσης</span>
            ) : saving ? (
              <LoaderCircle className="spinner" size={18} />
            ) : null}
            <div className="bell">
              <Icon
                label="Ειδοποιήσεις"
                icon={Bell}
                size={21}
                onClick={() => open("alerts")}
              />
              {unread > 0 && <i />}
            </div>
            <Btn kind="primary headeradd" icon={Plus} onClick={add}>
              Προσθήκη
            </Btn>
          </header>
          <main key={page}>
            <Page sales={page === "sales"} />
          </main>
        </div>
        <div className="bottomnav">
          {menu("home")}
          {menu("collection")}
          <button className="addcircle" onClick={add} aria-label="Προσθήκη">
            <Plus />
          </button>
          {menu("wishlist")}
          <button onClick={() => M(true)}>
            <Menu size={21} />
            Μενού
          </button>
        </div>
        {Mod && (
          <Modal
            key={modal.nonce}
            title={name[modal.key]}
            close={close}
            large={["edit", "import", "audit"].includes(modal.key)}
          >
            {remote && (
              <p className="notice">
                Υπάρχουν νεότερες αλλαγές. Κλείσε την καρτέλα για ανανέωση.
              </p>
            )}
            <Mod {...props} />
            {message && (
              <div className="toast" role="status">
                {message}
              </div>
            )}
          </Modal>
        )}
        {!Mod && message && (
          <div className="toast" role="status">
            {message}
          </div>
        )}
      </div>
    </VaultContext.Provider>
  );
}
