"use client";
import React, { useEffect, useState } from "react";
import {
  LockKeyhole,
  LayoutDashboard,
  LibraryBig,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  ChartPie,
  Globe,
  Gem,
  Layers3,
  Search,
  SlidersHorizontal,
  Sun,
  Moon,
  Link2,
  Gamepad2,
  X,
  Heart,
  Boxes,
  Calendar,
  Joystick,
  Share2,
  Check,
} from "lucide-react";
import {
  euro,
  VaultContext,
  date,
  unique,
  member,
  matches,
  total,
  title,
  Btn,
  Icon,
  Tabs,
  Cover,
  Modal,
  Empty,
  known,
} from "./core";
import { Split } from "./dashboard";
import { PriceChart } from "./price-chart";

function brandLabel(i) {
  return i.brand || "Άλλο";
}
function productKey(i) {
  return JSON.stringify([i.name, i.platform, i.region]);
}
function amounts(rows) {
  return total(rows, (i) => i.value) ?? 0;
}
function Breakdown({ items, select }) {
  const [basis, B] = useState("Αξία");
  const groups = unique(items.map(brandLabel))
    .map((key) => {
      const rows = items.filter((i) => brandLabel(i) === key);
      return { key, rows, n: basis === "Αξία" ? amounts(rows) : rows.length };
    })
    .sort((a, b) => b.n - a.n)
    .slice(0, 4);
  return (
    <section className="panel breakdown">
      <div className="row">
        <h3>Ανά εταιρεία</h3>
        <Tabs values={["Αξία", "Πλήθος"]} value={basis} onChange={B} />
      </div>
      {groups.map((g) => (
        <button key={g.key} onClick={() => select(g.key, g.rows)}>
          <span className="cut">{g.key}</span>
          <span className="meter">
            <i style={{ width: (100 * g.n) / (groups[0].n || 1) + "%" }} />
          </span>
          <b>{basis === "Αξία" ? euro(g.n) : g.n}</b>
        </button>
      ))}
      {!groups.length && <small>Δεν υπάρχουν ορατές εγγραφές.</small>}
    </section>
  );
}

export default function Gallery({ signIn = "", onManage = undefined }) {
  const [items, S] = useState(null),
    [error, E] = useState(false),
    [screen, View] = useState("home"),
    [mobile, M] = useState(false),
    [collapsed, Collapse] = useState(false),
    [subset, Sub] = useState(null),
    [q, Q] = useState(""),
    [group, G] = useState("Όλα"),
    [plat, P] = useState(""),
    [sort, O] = useState("Υψηλότερη αξία"),
    [limit, L] = useState(36),
    [sel, D] = useState(null),
    [light, T] = useState(false),
    [copied, C] = useState(false);
  useEffect(() => {
    let stopped = false;
    async function refresh() {
      try {
        const r = await fetch("/api/gallery", { cache: "no-store" });
        if (!r.ok) throw Error();
        const v = await r.json();
        if (!stopped) {
          const map = new Map();
          S(
            v.items.map((i) => {
              const key = productKey(i),
                n = map.get(key) || 0;
              map.set(key, n + 1);
              return { ...i, pc: i.value, id: key + "-" + n };
            }),
          );
          E(false);
        }
      } catch {
        E(true);
      }
    }
    refresh();
    const id = setInterval(() => {
      if (!document.hidden) refresh();
    }, 30000);
    return () => {
      stopped = true;
      clearInterval(id);
    };
  }, []);
  useEffect(() => {
    L(36);
  }, [q, group, plat, sort, subset, screen]);
  useEffect(() => {
    const back = (e) => {
      const view = e.state?.publicView;
      View(view?.screen || "home");
      G(view?.group || "Όλα");
      Sub(view?.subset || null);
      M(false);
      Q("");
      P("");
      D(null);
    };
    const close = (e) => {
      if (e.key === "Escape") M(false);
    };
    window.addEventListener("popstate", back);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("popstate", back);
      window.removeEventListener("keydown", close);
    };
  }, []);
  if (!items)
    return (
      <div className="loading">
        <img src="/favicon.svg" width="52" alt="" />
        PocketVault
        {error && <Btn onClick={() => location.reload()}>Ανανέωση</Btn>}
      </div>
    );
  function go(screen = "home", group = "Όλα", subset = null) {
    View(screen);
    G(group);
    Sub(subset);
    M(false);
    Q("");
    P("");
    L(36);
    D(null);
    window.history.pushState(
      { publicView: { screen, group, subset } },
      "",
      "/",
    );
    window.scrollTo(0, 0);
  }
  const browse = (heading, rows) =>
    go("catalog", "Όλα", { heading, ids: rows.map((i) => i.id) });
  const list = (filter) =>
    filter.ids ? go("catalog", "Όλα", filter) : go("catalog");
  const overview = screen === "home";
  const nav = (I, label, destination, filter = "Όλα") => (
    <button
      key={label}
      type="button"
      className={
        screen === destination && filter === group && !subset ? "active" : ""
      }
      title={label}
      onClick={() => go(destination, filter)}
    >
      <I size={20} />
      <span>{label}</span>
    </button>
  );
  const rows = items
    .filter(
      (i) =>
        (!subset || subset.ids.includes(i.id)) &&
        (group === "Όλα" || member(i, group)) &&
        (!plat || i.platform === plat) &&
        matches(i, q),
    )
    .sort((a, b) =>
      !overview && sort === "Όνομα Α–Ω"
        ? a.name.localeCompare(b.name)
        : a.value == null
          ? 1
          : b.value == null
            ? -1
            : (!overview && sort === "Χαμηλότερη αξία" ? 1 : -1) *
              (a.value - b.value),
    );
  const uniqueCount = new Set(items.map(productKey)).size;
  async function share() {
    try {
      if (navigator.share)
        await navigator.share({
          title: "PocketVault",
          url: location.origin + "/",
        });
      else {
        await navigator.clipboard.writeText(location.origin + "/");
        C(true);
        setTimeout(() => C(false), 2000);
      }
    } catch (e) {
      if (e.name !== "AbortError")
        window.prompt("Σύνδεσμος", location.origin + "/");
    }
  }
  return (
    <div
      data-theme={light ? "light" : "dark"}
      className={
        "shell public " +
        (mobile ? " mobileopen " : "") +
        (collapsed ? " collapsed" : "")
      }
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
          <button onClick={() => go()}>
            <img src="/favicon.svg" alt="" width="34" />
            <span>PocketVault</span>
          </button>
          <Icon icon={X} label="Κλείσιμο" onClick={() => M(false)} />
        </div>
        <nav>
          {nav(LayoutDashboard, "Επισκόπηση", "home")}
          {nav(LibraryBig, "Κατάλογος", "catalog")}
          {nav(ChartPie, "Ανάλυση αξίας", "analysis")}
          <div className="divider" />
          <small className="navname">ΣΥΛΛΟΓΕΣ</small>
          {["Pokémon", "Nintendo", "PlayStation", "Xbox", "PC Gaming"]
            .filter((name) => items.some((i) => member(i, name)))
            .map((name, j) =>
              nav(
                [Gem, Gamepad2, Joystick, Boxes, Layers3][j],
                name,
                "catalog",
                name,
              ),
            )}
          <div className="asideEnd">
            {signIn ? (
              <a href={signIn} target="_top" className="joinVault">
                <strong>Η δική σου συλλογή</strong>
                <small>Συνδέσου με ChatGPT για να ξεκινήσεις.</small>
              </a>
            ) : (
              <button onClick={onManage}>
                <LockKeyhole size={18} />
                <span>Η συλλογή μου</span>
              </button>
            )}
          </div>
        </nav>
        <div className="profile">
          <div className="avatar">AR</div>
          <div className="grow">
            <strong>collector</strong>
            <small>
              <Globe size={13} />
              Δημόσια προβολή
            </small>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header>
          <div className="pubhead">
            <div className="desk">
              <Icon
                icon={collapsed ? PanelLeftOpen : PanelLeftClose}
                label="Σύμπτυξη μενού"
                onClick={() => Collapse(!collapsed)}
              />
            </div>
            <button
              type="button"
              className="mobilebrand logotype"
              onClick={() => M(true)}
            >
              <img src="/favicon.svg" width="30" alt="" />
              PocketVault
            </button>
            <button
              className="searchbox global publicSearch"
              onClick={() => {
                go("catalog");
                requestAnimationFrame(() =>
                  document.getElementById("publicsearch")?.focus(),
                );
              }}
            >
              <Search size={18} />
              Αναζήτηση στη συλλογή…
            </button>
            <div className="grow" />
            <Icon
              icon={light ? Moon : Sun}
              label="Εμφάνιση"
              onClick={() => T(!light)}
            />
            <Icon
              icon={copied ? Check : Share2}
              label="Κοινοποίηση"
              onClick={share}
            />
            {onManage ? (
              <button type="button" className="btn manage" onClick={onManage}>
                <LockKeyhole size={16} />
                <span>Συλλογή μου</span>
              </button>
            ) : signIn ? (
              <a
                href={signIn}
                target="_top"
                className="btn manage"
                aria-label="Σύνδεση για δική σου συλλογή"
                title="Συνδέσου με ChatGPT για τη δική σου ιδιωτική συλλογή"
              >
                <LockKeyhole size={16} />
                <span>Σύνδεση</span>
              </a>
            ) : null}
          </div>
        </header>
        <main key={screen}>
          <div className="pageheading">
            <h1>
              {overview
                ? "Επισκόπηση"
                : screen === "analysis"
                  ? "Ανάλυση αξίας"
                  : "Κατάλογος"}
            </h1>
            <span className="inline muted pubStatus">
              <Globe size={15} /> Δημόσια προβολή
            </span>
          </div>
          {screen !== "catalog" && (
            <div className="dashboard publicDashboard">
              <div className="publicTotals">
                <section className="hero">
                  <div>
                    <div className="heroEyebrow">
                      <Gamepad2 size={20} /> Η συλλογή του collector
                    </div>
                    <h1>{euro(total(items, (i) => i.value))}</h1>
                    <p>Εκτιμώμενη αξία συλλογής</p>
                    <div className="heroStats">
                      <span>
                        <strong>{items.length}</strong> αντικείμενα
                      </span>
                      <span>
                        <strong>{uniqueCount}</strong> προϊόντα
                      </span>
                      <span>
                        <strong>
                          {
                            items.filter((i) => i.franchise === "Pokémon")
                              .length
                          }
                        </strong>{" "}
                        Pokémon
                      </span>
                    </div>
                  </div>
                  <img src="/handheld.svg" alt="" className="art" />
                </section>
                <Breakdown items={items} select={browse} />
              </div>
              <VaultContext.Provider value={{ live: items, list }}>
                <Split />
              </VaultContext.Provider>
            </div>
          )}
          {screen === "analysis" && (
            <section className="panel stack">
              <h2>Αξία ανά πλατφόρμα</h2>
              {unique(items.map((i) => i.platform || "Άλλη πλατφόρμα"))
                .map((label) => ({
                  label,
                  rows: items.filter(
                    (i) => (i.platform || "Άλλη πλατφόρμα") === label,
                  ),
                }))
                .sort((a, b) => amounts(b.rows) - amounts(a.rows))
                .map((g) => (
                  <button
                    key={g.label}
                    className="entry platformSummary"
                    onClick={() => browse(g.label, g.rows)}
                  >
                    <span className="grow">
                      {g.label}
                      <small>
                        {g.rows.length}{" "}
                        {g.rows.length === 1 ? "αντικείμενο" : "αντικείμενα"}
                      </small>
                    </span>
                    <b>{euro(total(g.rows, (i) => i.value))}</b>
                  </button>
                ))}
            </section>
          )}
          {screen === "catalog" && (
            <>
              <div className="pubfilters">
                <div className="searchbox">
                  <Search size={18} />
                  <input
                    id="publicsearch"
                    aria-label="Αναζήτηση"
                    placeholder="Αναζήτηση στη συλλογή…"
                    value={q}
                    onChange={(e) => Q(e.target.value)}
                  />
                  {q && (
                    <Icon icon={X} label="Καθαρισμός" onClick={() => Q("")} />
                  )}
                </div>
                <select
                  aria-label="Πλατφόρμα"
                  value={plat}
                  onChange={(e) => P(e.target.value)}
                >
                  <option value="">Όλες οι πλατφόρμες</option>
                  {unique(items.map((i) => i.platform))
                    .sort()
                    .map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                </select>
                <select
                  aria-label="Ταξινόμηση"
                  value={sort}
                  onChange={(e) => O(e.target.value)}
                >
                  {["Υψηλότερη αξία", "Χαμηλότερη αξία", "Όνομα Α–Ω"].map(
                    (k) => (
                      <option key={k}>{k}</option>
                    ),
                  )}
                </select>
              </div>
              <div className="pubtabs">
                <Tabs
                  cls="pubpills"
                  values={unique([
                    "Όλα",
                    "Pokémon",
                    ...["Nintendo", "PlayStation", "Xbox", "PC Gaming"].filter(
                      (g) => items.some((i) => i.brand === g),
                    ),
                    ...items.map((i) => i.category).sort(),
                  ])}
                  value={group}
                  onChange={(value) => {
                    Sub(null);
                    G(value);
                  }}
                />
              </div>
              {subset && (
                <div className="bar">
                  <Btn icon={X} onClick={() => Sub(null)}>
                    {subset.heading}
                  </Btn>
                </div>
              )}
            </>
          )}
          {screen !== "analysis" && (
            <>
              <div className="row">
                <h2>
                  {overview
                    ? "Πολυτιμότερα αντικείμενα"
                    : group === "Όλα"
                      ? "Αντικείμενα"
                      : group}{" "}
                  {!overview && <span className="muted">{rows.length}</span>}
                </h2>
                {overview ? (
                  <button className="textbtn" onClick={() => go("catalog")}>
                    Όλα τα αντικείμενα
                  </button>
                ) : (
                  <span className="muted">
                    {euro(total(rows, (i) => i.value))}
                  </span>
                )}
              </div>
              <div className="tiles">
                {rows.slice(0, overview ? 10 : limit).map((i, j) => (
                  <article className="tile" key={j}>
                    <button className="tileMain" onClick={() => D(i)}>
                      <Cover item={i} />
                      <div className="meta">
                        <strong>{title(i)}</strong>
                        <small>
                          {[i.platform || i.category, i.completeness]
                            .filter(Boolean)
                            .join(" · ")}
                        </small>
                        <b>
                          {known(i.value) ? euro(i.value) : "Χωρίς αποτίμηση"}
                        </b>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
              {!overview && rows.length > limit && (
                <Btn kind="primary loadmore" onClick={() => L(limit + 48)}>
                  Περισσότερα αντικείμενα
                </Btn>
              )}
              {!rows.length && (
                <Empty>
                  Δεν βρέθηκαν αντικείμενα.
                  <Btn
                    onClick={() => {
                      G("Όλα");
                      Sub(null);
                      P("");
                      Q("");
                    }}
                  >
                    Καθαρισμός φίλτρων
                  </Btn>
                </Empty>
              )}
            </>
          )}
          <small>
            Αρχικές τιμές και εξώφυλλα από το{" "}
            <a
              href="https://www.pricecharting.com/"
              target="_blank"
              rel="noreferrer"
            >
              PriceCharting
            </a>
            . Οι αξίες είναι εκτιμήσεις σε ευρώ. Τα αντίτυπα χωρίς αποτίμηση
            εξαιρούνται από το σύνολο.
          </small>
        </main>
      </div>
      <div className="bottomnav">
        {nav(LayoutDashboard, "Επισκόπηση", "home")}
        {nav(LibraryBig, "Κατάλογος", "catalog")}
        {nav(ChartPie, "Ανάλυση", "analysis")}
        <button onClick={() => M(true)}>
          <Menu size={20} />
          Μενού
        </button>
      </div>
      {sel && (
        <Modal title="Στοιχεία αντικειμένου" close={() => D(null)}>
          <div className="stack">
            <Cover item={sel} cls="pubcover" />
            <h2>{title(sel)}</h2>
            <strong className="pubvalue">{euro(sel.value)}</strong>
            <small>Εκτίμηση · {date(sel.priceDate)}</small>
            <PriceChart item={sel} publicView />
            {[
              ["Κατηγορία", sel.category],
              ["Πλατφόρμα", sel.platform],
              ["Franchise", sel.franchise],
              ["Πληρότητα", sel.completeness],
              ["Region", sel.region],
            ].map(([k, v]) =>
              v ? (
                <div className="row" key={k}>
                  <span className="muted">{k}</span>
                  <b>{v}</b>
                </div>
              ) : null,
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
