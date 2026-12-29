import React, { useState, useRef, useId } from "react";
import {
  ChartNoAxesCombined,
  Layers,
  Boxes,
  Copy,
  ChartPie,
  Info,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Minus,
  Gamepad2,
  Gem,
  CalendarDays,
  History,
  Eye,
  EyeOff,
  Target,
  Wallet,
  Calculator,
  FileUp,
  Plus,
  Layers3,
  ShieldCheck,
  GalleryVerticalEnd,
} from "lucide-react";
import {
  useVault,
  Icon,
  Btn,
  Money,
  ItemRow,
  Tile,
  Tabs,
  Empty,
  euro,
  pct,
  date,
  val,
  currentPrivateQuote,
  cost,
  sum,
  total,
  gain,
  net,
  forecast,
  unique,
  tone,
  diff,
  member,
  known,
  keyFor,
  rate,
  scenarios,
  Field,
} from "./core";
const ranges = {
  "1D": 1,
  "7D": 7,
  "1M": 30,
  "3M": 91,
  "6M": 183,
  "1Y": 365,
  ALL: Infinity,
};
const colors = [
  "#9469ff",
  "#48cbca",
  "#f5b768",
  "#6799ff",
  "#f080b0",
  "#96d68d",
  "#bf91e5",
];
const day = 86400000;
export function Chart({
  series,
  project = false,
  compare = false,
  ticker = false,
}) {
  const ref = useRef(),
    uid = useId().replace(/:/g, ""),
    [hover, H] = useState(null);
  if (series.length < 2)
    return (
      <Empty icon={ChartNoAxesCombined}>
        {series.length
          ? "Μία καταγραφή στις " +
            date(series[0].time) +
            " · " +
            euro(series[0].eur)
          : "Δεν υπάρχουν καταγραφές σε αυτό το διάστημα."}
        <small>Χρειάζονται δύο καταγραφές για τη σύγκριση.</small>
      </Empty>
    );
  const nums = series.map((x) => x.eur),
    top = Math.max(...nums),
    bot = Math.min(...nums),
    span = Math.max(0.03, top - bot || Math.max(1, top * 0.08)),
    unit = 10 ** Math.floor(Math.log10(span / 3)),
    step = Math.ceil(span / 3 / unit) * unit,
    lo = Math.max(0, Math.floor(bot / (step / 2)) * (step / 2)),
    hi = lo + step * (top > lo + step * 3 ? 4 : 3);
  let start = compare ? 0 : series[0].time,
    end = compare ? 1 : series.at(-1).time;
  const points = series.map((p, j) => ({
    x: compare ? j * 1000 : ((p.time - start) / (end - start || 1)) * 1000,
    y: 210 - (200 * (p.eur - lo)) / (hi - lo),
  }));
  const line = points
      .map(({ x, y }, i) => {
        if (!i) return "M" + x + " " + y;
        if (ticker) return "L" + x + " " + y;
        let a = points[i - 1],
          s = (x - a.x) * 0.32;
        return (
          "C" +
          (a.x + s) +
          " " +
          a.y +
          " " +
          (x - s) +
          " " +
          y +
          " " +
          x +
          " " +
          y
        );
      })
      .join(" "),
    idx =
      hover == null ? series.length - 1 : Math.min(hover, series.length - 1),
    sel = series[idx],
    point = points[idx];
  const gridValues = Array.from(
    { length: 1 + Math.round((hi - lo) / step) },
    (_, j) => lo + j * step,
  );
  const compact = hi >= 1000 && step >= 10;
  const labels = gridValues.map((n) =>
    compact
      ? (n / 1000).toLocaleString("el-GR", { maximumFractionDigits: 2 }) + "k"
      : n.toLocaleString("el-GR", { maximumFractionDigits: 2 }),
  );
  const width = Math.max(...labels.map((t) => t.length));
  const cursor = (e) => {
    let b = ref.current.getBoundingClientRect(),
      x = ((e.clientX - b.left) / b.width) * 1000;
    H(
      points.reduce(
        (best, p, j) =>
          Math.abs(p.x - x) < Math.abs(points[best].x - x) ? j : best,
        0,
      ),
    );
  };
  const lab = (t) =>
    compare
      ? t === 0
        ? "Προηγούμενη"
        : date(series.at(-1).time)
      : end - start < day && !project
        ? new Date(t).toLocaleTimeString("el-GR", {
            hour: "2-digit",
            minute: "2-digit",
          })
        : new Date(t).toLocaleDateString(
            "el-GR",
            project
              ? { year: "numeric" }
              : end - start > day * 125
                ? { month: "short", year: "2-digit" }
                : { day: "numeric", month: "short" },
          );
  return (
    <div
      className="chart"
      style={width >= 6 ? { marginLeft: width + 1.6 + "ch" } : undefined}
      role="group"
      aria-label="Διάγραμμα αξίας σε ευρώ"
    >
      <div
        className="plot"
        ref={ref}
        onPointerDown={cursor}
        onPointerMove={cursor}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") H(null);
        }}
        aria-label="Δες τιμές με τα πλήκτρα αριστερά και δεξιά"
        onFocus={() => H(series.length - 1)}
        onBlur={() => H(null)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Escape") H(null);
          if (["ArrowRight", "ArrowLeft"].includes(e.key)) e.preventDefault();
          if (["ArrowRight", "ArrowLeft"].includes(e.key))
            H(
              Math.max(
                0,
                Math.min(
                  idx + (e.key === "ArrowRight" ? 1 : -1),
                  points.length - 1,
                ),
              ),
            );
        }}
      >
        {labels.map((label, j) => {
          return (
            <div
              key={j}
              className="gridline"
              style={{ top: (210 - (200 * j * step) / (hi - lo)) / 2.2 + "%" }}
            >
              <span>{label}</span>
            </div>
          );
        })}
        <svg viewBox="0 0 1000 220" preserveAspectRatio="none">
          <defs>
            <linearGradient id={"g" + uid} x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="var(--line)" stopOpacity=".4" />
              <stop offset="1" stopColor="var(--line)" stopOpacity=".015" />
            </linearGradient>
          </defs>
          <path d={line + " L1000 220 L0 220 Z"} fill={"url(#g" + uid + ")"} />
          <path
            d={line}
            fill="none"
            stroke="var(--line)"
            strokeWidth="2.8"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            strokeDasharray={project ? "6 4" : undefined}
          />
        </svg>
        {ticker && hover != null && (
          <div className="hairline" style={{ left: point.x / 10 + "%" }} />
        )}
        <div
          className="marker"
          style={{ left: point.x / 10 + "%", top: point.y / 2.2 + "%" }}
        />
        {hover != null && (
          <div
            className="charttip"
            aria-live="polite"
            style={{ left: "clamp(72px," + point.x / 10 + "%,100% - 72px)" }}
          >
            <small>
              {compare ? lab(idx) : project ? lab(sel.time) : date(sel.time)}
            </small>
            <b>{euro(sel.eur)}</b>
            {!project && !compare && end - start < day && (
              <small>{lab(sel.time)}</small>
            )}
            {sel.count != null && <small>{sel.count} αντικείμενα</small>}
          </div>
        )}
        <div className="axis">
          {Array.from(
            { length: Math.min(series.length, ticker ? 3 : 5) },
            (_, j) => {
              let t =
                start +
                ((end - start) * j) /
                  (Math.min(series.length, ticker ? 3 : 5) - 1);
              return <span key={j}>{lab(t)}</span>;
            },
          )}
        </div>
      </div>
    </div>
  );
}
export function Split() {
  let { live, list, open } = useVault(),
    [by, B] = useState("category"),
    [hov, H] = useState(-1);
  const all = sum(live, val),
    sorted = unique(live.map((i) => i[by] || "Άλλο"))
      .map((name) => {
        let rows = live.filter((i) => (i[by] || "Άλλο") === name);
        return { name, rows, v: sum(rows, val) };
      })
      .sort((a, b) => b.v - a.v);
  const groups =
    sorted.length > 6
      ? [
          ...sorted.slice(0, 5),
          {
            name: "Υπόλοιπα",
            v: sum(sorted.slice(5), (x) => x.v),
            rows: sorted.slice(5).flatMap((x) => x.rows),
          },
        ]
      : sorted;
  let offset = 0;
  function go(g) {
    list({ ids: g.rows.map((i) => i.id), heading: g.name });
  }
  return (
    <section className="panel split">
      <div className="row">
        <h3>Κατανομή αξίας</h3>
        <select
          aria-label="Κατανομή ανά"
          value={by}
          onChange={(e) => {
            B(e.target.value);
            H(-1);
          }}
        >
          <option value="category">Κατηγορία</option>
          <option value="platform">Πλατφόρμα</option>
          <option value="brand">Εταιρεία</option>
        </select>
      </div>
      <div className="donutwrap">
        <div className="donut">
          <svg viewBox="0 0 120 120">
            {groups.map((g, j) => {
              let size = all ? (g.v / all) * 100 : 0,
                pos = offset;
              offset += size;
              return (
                <circle
                  key={j}
                  cx="60"
                  cy="60"
                  r="51"
                  pathLength="100"
                  stroke={colors[j]}
                  strokeWidth={hov === j ? 14 : 11}
                  opacity={hov === -1 || hov === j ? 1 : 0.52}
                  strokeDasharray={
                    Math.max(0, size - Math.min(0.6, size * 0.22)) + " 100"
                  }
                  strokeDashoffset={-pos}
                  transform="rotate(-90 60 60)"
                  fill="none"
                  onMouseEnter={() => H(j)}
                  onMouseLeave={() => H(-1)}
                  onClick={() => go(g)}
                />
              );
            })}
          </svg>
          <button onClick={() => list({})}>
            <b>{groups[hov]?.rows.length ?? live.length}</b>
            <small>Αντικείμενα</small>
          </button>
        </div>
        <div className="legend">
          {groups.map((g, j) => (
            <button
              onMouseEnter={() => H(j)}
              onMouseLeave={() => H(-1)}
              key={j}
              onClick={() => go(g)}
            >
              <i style={{ background: colors[j] }} />
              <span className="grow cut">
                {g.name === "Figures & Funko Pop" ? "Figures" : g.name}
              </span>
              <b>{euro(g.v)}</b>
              <small>
                {all
                  ? ((g.v / all) * 100).toLocaleString("el-GR", {
                      maximumFractionDigits: 1,
                    }) + "%"
                  : "—"}
              </small>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
function ValueChart() {
  const { d, live, open, list } = useVault(),
    [range, R] = useState("1Y"),
    [chosenSeries, S] = useState(null),
    [hide, Hide] = useState(false);
  const s =
    chosenSeries ||
    (d.points.length > 1 || !d.series.length ? "PocketVault" : "PriceCharting");
  const a = s === "PriceCharting" ? d.series : d.points,
    series = a.filter((p) => p.time >= a.at(-1).time - ranges[range] * day);
  const delta = series.length > 1 ? series.at(-1).eur - series[0].eur : null,
    Trend = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;
  return (
    <section className="panel graph">
      <div className="row">
        <div className="inline muted">
          Συνολική αξία{" "}
          <Icon
            icon={hide ? EyeOff : Eye}
            size={16}
            label="Απόκρυψη ή εμφάνιση αξίας"
            onClick={() => Hide(!hide)}
          />
        </div>
        <select
          aria-label="Πηγή ιστορικού"
          value={s}
          onChange={(e) => S(e.target.value)}
        >
          {d.series.length > 0 && (
            <option value="PriceCharting">Αρχικό ιστορικό</option>
          )}
          <option>PocketVault</option>
        </select>
      </div>
      <button className="bigvalue" onClick={() => list({})}>
        {hide ? "••••• €" : euro(total(live, val))}
      </button>
      <div className="trend">
        {delta != null && !hide ? (
          <>
            <span className={"chip " + tone(delta)}>
              <Trend size={16} />
              {delta > 0 ? "+" : ""}
              {pct(series[0].eur ? (delta / series[0].eur) * 100 : null)}
            </span>
            <span>
              {delta > 0 ? "+" : ""}
              {euro(delta)}
            </span>
            <small>
              {s === "PriceCharting" ? "PriceCharting · " : ""}από{" "}
              {date(series[0].time)}
            </small>
          </>
        ) : (
          <small>
            {s} · {series.length} καταγραφές
          </small>
        )}
        <Icon
          icon={Info}
          size={16}
          label="Πηγές και διαφορές"
          onClick={() => open("audit")}
        />
      </div>
      {hide ? (
        <Empty icon={EyeOff}>Κρυφή αξία</Empty>
      ) : (
        <Chart series={series} />
      )}
      <Tabs
        values={Object.keys(ranges)}
        value={range}
        onChange={R}
        cls="period"
      />
    </section>
  );
}
function Stats() {
  let { d, list, live, nav, counts } = useVault();
  return (
    <div className="stats panel">
      {[
        [Boxes, "Αντικείμενα", live.length, () => list({})],
        [
          Gem,
          "Μοναδικά προϊόντα",
          counts.size,
          () => list({ opt: "Μοναδικά προϊόντα" }),
        ],
        [
          Copy,
          "Επιπλέον αντίτυπα",
          live.length - counts.size,
          () => list({ opt: "Διπλά αντίτυπα" }),
        ],
        [
          Gamepad2,
          "Αξία Pokémon",
          euro(
            total(
              live.filter((x) => member(x, "Pokémon")),
              val,
            ),
          ),
          () => list({ group: "Pokémon" }),
        ],
        [
          ChartNoAxesCombined,
          "Εκτίμηση 2030",
          euro(total(live, (i) => forecast(i, d))),
          () => nav("invest"),
        ],
      ].map(([I, t, n, f], j) => (
        <button key={j} onClick={f}>
          <span className={"statIcon c" + j}>
            <I size={21} />
          </span>
          <span>
            <small>{t}</small>
            <b>{n}</b>
          </span>
        </button>
      ))}
    </div>
  );
}
export function Finance() {
  const { d, live, list, nav } = useVault(),
    sales = d.items.filter((i) => i.sale && !i.trash),
    held = live.filter((i) => gain(i) != null),
    paid = d.items.filter((i) => i.buy && !i.trash);
  const profit = total(held, gain),
    base = total(held, cost),
    tx = () => nav("transactions");
  return (
    <div className="metrics">
      <Money label="Κόστος αγορών" n={total(paid, cost)} onClick={tx} />
      <Money
        label="Εισπράξεις πωλήσεων"
        n={total(sales, (i) => i.sale.price)}
        onClick={() => nav("sales")}
      />
      <Money
        label="Κέρδος πωλήσεων"
        n={total(sales, gain)}
        onClick={() => nav("sales")}
      />
      <Money
        label="Μη πραγματοποιημένο"
        n={profit}
        onClick={() => list({ opt: "Με γνωστό κόστος" })}
      />
      <Money
        label="ROI συλλογής"
        n={base ? pct((profit / base) * 100) : "—"}
        onClick={() => list({ opt: "Με γνωστό κόστος" })}
      />
      <Money
        label="Άγνωστο κόστος"
        n={String(live.filter((i) => cost(i) == null).length)}
        onClick={() => list({ opt: "Χωρίς τιμή αγοράς" })}
      />
    </div>
  );
}
export function Dashboard() {
  const { live, d, open, list, nav, primary, checking, priceCheck } =
      useVault(),
    [move, M] = useState("Αυξήσεις"),
    scroller = useRef();
  if (!d.items.length)
    return (
      <>
        <div className="pageheading">
          <h1>Η συλλογή μου</h1>
        </div>
        <section className="welcome">
          <div className="welcomeArt" aria-hidden="true">
            <div>
              <Layers3 />
            </div>
            <div>
              <GalleryVerticalEnd />
            </div>
            <div>
              <Gamepad2 />
            </div>
          </div>
          <div>
            <span className="inline">
              <ShieldCheck size={18} />
              {primary ? "Δημόσιος κατάλογος" : "Ιδιωτική συλλογή"}
            </span>
            <h2>Ξεκίνα τη συλλογή σου</h2>
            <p>
              Πρόσθεσε το πρώτο σου παιχνίδι, κονσόλα ή κάρτα. Αν έχεις ήδη
              λίστα, μπορείς να την εισαγάγεις από Excel ή CSV.
            </p>
            <div className="bar">
              <Btn kind="primary" icon={Plus} onClick={() => open("edit")}>
                Νέο αντικείμενο
              </Btn>
              <Btn icon={FileUp} onClick={() => open("import")}>
                Εισαγωγή αρχείου
              </Btn>
            </div>
          </div>
        </section>
        <section className="firstSteps">
          <button
            className="panel"
            onClick={() =>
              open("edit", { item: { category: "Κάρτες", brand: "Άλλο" } })
            }
          >
            <GalleryVerticalEnd />
            <span>
              <strong>Συλλεκτικές κάρτες</strong>
              <small>Καταχώρισε την πρώτη κάρτα σου</small>
            </span>
            <ChevronRight size={18} />
          </button>
          <button className="panel" onClick={() => open("wish")}>
            <Target />
            <span>
              <strong>Wishlist</strong>
              <small>Σημείωσε τι θέλεις να αποκτήσεις</small>
            </span>
            <ChevronRight size={18} />
          </button>
        </section>
        {!primary && (
          <p className="hint">
            Μόνο εσύ βλέπεις τις καταχωρίσεις σου. Το κουμπί «Κατάλογος» ανοίγει
            τη δημόσια συλλογή του collector.
          </p>
        )}
      </>
    );
  let top = [...live].sort((a, b) => val(b) - val(a)).slice(0, 10),
    up = move === "Αυξήσεις" ? 1 : -1;
  const sorted = live
    .filter((i) => diff(i) * up > 0)
    .sort((a, b) => (diff(b) - diff(a)) * up)
    .slice(0, 5);
  return (
    <>
      <div className="pageheading">
        <h1>Επισκόπηση</h1>
        <button className="inline muted" onClick={() => open("audit")}>
          <CalendarDays size={17} />
          {date(d.events[0]?.time)}
        </button>
      </div>
      {primary && (
        <button className="pricecheck" onClick={() => nav("settings")}>
          <ShieldCheck size={17} />
          <span>PriceCharting · Ιδιωτικό</span>
          <small>
            {checking
              ? "Έλεγχος σε εξέλιξη…"
              : priceCheck ||
                (d.quoteStatus
                  ? date(d.quoteStatus.at) +
                    " · " +
                    d.quoteStatus.priced +
                    " τιμές · " +
                    d.quoteStatus.changed +
                    " μεταβολές"
                  : "Αναμονή πρώτου ελέγχου")}
          </small>
          <ChevronRight size={15} />
        </button>
      )}
      <div className="dashboard">
        <ValueChart />
        <Split />
      </div>
      <Stats />
      {top.length > 0 && (
        <section className="top">
          <div className="row">
            <h2>Πολυτιμότερα αντικείμενα</h2>
            <div className="inline">
              <button
                className="textbtn"
                onClick={() =>
                  list({
                    ids: top.map((i) => i.id),
                    heading: "Top " + top.length,
                  })
                }
              >
                Top {top.length}
              </button>
              <Icon
                icon={ChevronLeft}
                label="Προηγούμενα"
                onClick={() =>
                  scroller.current.scrollBy({
                    left: -scroller.current.clientWidth,
                    behavior: "smooth",
                  })
                }
              />
              <Icon
                icon={ChevronRight}
                label="Επόμενα"
                onClick={() =>
                  scroller.current.scrollBy({
                    left: scroller.current.clientWidth,
                    behavior: "smooth",
                  })
                }
              />
            </div>
          </div>
          <div ref={scroller} className="rail">
            {top.map((i, j) => (
              <Tile key={i.id} i={i} rank={j + 1} />
            ))}
          </div>
        </section>
      )}
      <section className="panel">
        <div className="row">
          <h3>Αγορές και αποδόσεις</h3>
          <button className="textbtn" onClick={() => nav("transactions")}>
            Συναλλαγές
          </button>
        </div>
        <Finance />
        <small>
          Στις αποδόσεις συμμετέχουν μόνο αντίτυπα με γνωστό κόστος και αξία.
        </small>
      </section>
      <div className="halves">
        <section className="panel">
          <div className="row">
            <h3>Μεταβολές αξίας</h3>
            <Tabs values={["Αυξήσεις", "Πτώσεις"]} value={move} onChange={M} />
          </div>
          <p className="hint">
            Τελευταία μεταβολή ανά αντίτυπο.
            {primary &&
              d.series.length > 0 &&
              (d.quoteStatus
                ? " Περιλαμβάνεται η μεταβολή της ισοτιμίας σε ευρώ."
                : " Η αρχική διαφορά προέρχεται από το PriceCharting.")}
          </p>
          {sorted.map((i) => (
            <ItemRow key={i.id} i={i}>
              <b className={tone(diff(i))}>
                {up > 0 ? "+" : ""}
                {euro(diff(i))}
              </b>
            </ItemRow>
          ))}
          {!sorted.length && <Empty>Καμία καταγραφή.</Empty>}
        </section>
        <section className="panel">
          <div className="row">
            <h3>Εκκρεμότητες</h3>
            <button className="textbtn" onClick={() => nav("tasks")}>
              Προβολή όλων
            </button>
          </div>
          {d.tasks
            .filter((t) => !t.done)
            .slice(0, 4)
            .map((t) => (
              <button
                key={t.id}
                className="entry"
                onClick={() => open("task", { t })}
              >
                <span>
                  <strong>{t.title}</strong>
                  <small>
                    {d.items.find((i) => i.id === t.item)?.name || t.priority}
                  </small>
                </span>
                <ChevronRight size={16} />
              </button>
            ))}
          {!d.tasks.some((t) => !t.done) && (
            <Empty>Δεν υπάρχουν ανοιχτές εργασίες.</Empty>
          )}
          <button className="textbtn" onClick={() => nav("history")}>
            Τελευταία αλλαγή · {d.events[0]?.title}
          </button>
        </section>
      </div>
      <div className="halves">
        {["buy", "sale"].map((k) => {
          let rows = d.items
            .filter((i) => i[k] && !i.trash)
            .sort((a, b) => (b[k].date || "").localeCompare(a[k].date || ""))
            .slice(0, 4);
          return (
            <section className="panel" key={k}>
              <div className="row">
                <h3>Πρόσφατες {k === "buy" ? "αγορές" : "πωλήσεις"}</h3>
                <button
                  className="textbtn"
                  onClick={() => nav(k === "buy" ? "transactions" : "sales")}
                >
                  Προβολή
                </button>
              </div>
              {rows.map((i) => (
                <ItemRow key={i.id} i={i}>
                  <b>{euro(k === "buy" ? cost(i) : net(i))}</b>
                </ItemRow>
              ))}
              {!rows.length && <Empty icon={Wallet}>Χωρίς συναλλαγές</Empty>}
            </section>
          );
        })}
      </div>
    </>
  );
}
export function Audit() {
  let { d, live, list, close, primary } = useVault();
  return (
    <div className="stack">
      <p>
        Η συνολική αξία αθροίζει τις επιλεγμένες αποτιμήσεις των ενεργών
        αντιτύπων με πλήρη ακρίβεια. Οι τιμές που λείπουν μένουν εκτός.
      </p>
      <div className="metrics">
        <Money
          label="Με αποτίμηση"
          n={String(live.filter((i) => val(i) != null).length)}
        />
        <Money
          label="Χωρίς αποτίμηση"
          n={String(live.filter((i) => val(i) == null).length)}
          onClick={() => list({ opt: "Χωρίς αποτίμηση" })}
        />
        <Money label="Αξία" n={total(live, val)} />
      </div>
      {primary && d.series.length > 0 ? (
        <>
          <h3>Αρχικό ιστορικό PriceCharting</h3>
          {d.quoteStatus && (
            <p>
              Οι νέες ιδιωτικές αποτιμήσεις βρίσκονται στο διάγραμμα
              «PocketVault». Η τελευταία ενημέρωση έγινε στις{" "}
              {date(d.quoteStatus.at)} με ισοτιμία{" "}
              {d.quoteStatus.rate.toLocaleString("el-GR", {
                maximumFractionDigits: 8,
              })}{" "}
              € ανά δολάριο.
            </p>
          )}
          <p>
            Οι καταγραφές της πλατφόρμας περιλαμβάνουν και τις αλλαγές πλήθους.
            Μετατροπή με σταθερή ισοτιμία 0,937758 € ανά δολάριο. Η τελευταία
            σύνοψη της πηγής ({date(d.series.at(-1)?.time)}) δίνει{" "}
            {euro(d.series.at(-1)?.eur)}. Η διαφορά από το αρχικό άθροισμα των
            τιμολογημένων εγγραφών δεν επιμερίστηκε.
          </p>
          <div className="metrics">
            {[1, 7, 30, 365].map((n) => {
              let last = d.series.at(-1),
                first = d.series.filter(
                  (p) => p.time >= last.time - n * day,
                )[0];
              return (
                <Money
                  key={n}
                  label={
                    n === 1
                      ? "Ημέρα"
                      : n === 7
                        ? "Εβδομάδα"
                        : n === 30
                          ? "Μήνας"
                          : "Έτος"
                  }
                  n={first && first !== last ? last.eur - first.eur : null}
                >
                  {first && first !== last && (
                    <small>από {date(first.time)}</small>
                  )}
                </Money>
              );
            })}
          </div>
          <p>
            Για κάθε περίοδο συγκρίνονται η πρώτη και η τελευταία διαθέσιμη
            καταγραφή μέσα στο διάστημα. Το PocketVault καταγράφει τη δική σου
            αξία μετά από αλλαγές.
          </p>
          <h3>Αντιστοίχιση Pokémon</h3>
          <p>
            Το Excel της 29/12/2026 χρησιμοποιεί ισοτιμία 1,0677 USD ανά ευρώ.
            Διατηρείται ξεχωριστά στην καρτέλα κάθε αντιτύπου. Οι διεθνείς
            αποτιμήσεις δεν τεκμηριώνουν πωλήσεις στην Ελλάδα.
          </p>
          <div className="metrics">
            <Money label="Excel Pokémon" n={total(live, (i) => i.excel)} />
            <Money
              label="PriceCharting Pokémon"
              n={total(
                live.filter((i) => i.franchise === "Pokémon"),
                (i) => currentPrivateQuote(i)?.eur ?? i.pc,
              )}
            />
          </div>
          {live
            .filter(
              (i) =>
                known(i.excelUsd) &&
                i.excelUsd !== (currentPrivateQuote(i)?.usd ?? i.usd),
            )
            .map((i) => (
              <ItemRow key={i.id} i={i}>
                <small>
                  {euro(i.excel)} / {euro(currentPrivateQuote(i)?.eur ?? i.pc)}
                </small>
              </ItemRow>
            ))}
        </>
      ) : (
        <>
          <h3>Ιστορικό αξίας</h3>
          <p>
            Η αξία ενημερώνεται με βάση τις τιμές που επιλέγεις στις καρτέλες
            των αντικειμένων. Κάθε αλλαγή στο πλήθος ή στην αξία της συλλογής
            καταγράφεται αυτόματα.
          </p>
          <Chart series={d.points} />
        </>
      )}
    </div>
  );
}
export function Invest() {
  let { d, save, live, detail } = useVault(),
    [rates, R] = useState(d.rates),
    [scenario, S] = useState(d.scenario),
    [only, O] = useState(false);
  const data = { ...d, rates: rates.map((r, j) => r ?? d.rates[j]), scenario },
    rows = live.filter((i) => !only || i.hold).sort((a, b) => val(b) - val(a)),
    years = [2027, 2028, 2029, 2030, 2035],
    series = years.map((y) => ({
      time: Date.UTC(y, 11, 31),
      eur: sum(rows, (i) => forecast(i, data, y)),
    })),
    covered = rows.filter((i) => cost(i) != null && val(i) != null),
    base = sum(covered, cost),
    profit = total(covered, (i) => forecast(i, data) - cost(i));
  return (
    <>
      <h1>Επενδύσεις 2030+</h1>
      <section className="panel stack">
        <div className="row">
          <Tabs
            values={scenarios}
            value={scenarios[scenario]}
            onChange={(s) => S(scenarios.indexOf(s))}
          />
          <Btn
            kind={only ? "selected" : ""}
            icon={Target}
            onClick={() => O(!only)}
          >
            Διακράτηση 2030+
          </Btn>
        </div>
        <p>
          Υποθετικά σενάρια με ετήσιο ανατοκισμό από το τρέχον έτος. Οι
          προσωπικοί συντελεστές κάθε αντιτύπου υπερισχύουν των γενικών.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await save({ ...d, rates, scenario }, "Ενημέρωση σεναρίων");
          }}
        >
          <div className="bar">
            {scenarios.map((s, j) => (
              <Field
                key={s}
                required
                type="number"
                min={-100}
                max={500}
                label={s + " (%)"}
                value={rates[j]}
                onChange={(v) => R(rates.map((r, k) => (k === j ? v : r)))}
              />
            ))}
            <Btn type="submit" kind="primary">
              Αποθήκευση
            </Btn>
          </div>
        </form>
        <div className="metrics">
          <Money label="Τρέχουσα αξία" n={total(rows, val)} />
          <Money
            label="Σενάριο 2030"
            n={total(rows, (i) => forecast(i, data))}
          />
          <Money label="Κέρδος 2030" n={profit} />
          <Money label="ROI 2030" n={base ? pct((profit / base) * 100) : "—"} />
        </div>
        {rows.length > 0 && <Chart series={series} project />}
        <small>
          Το κέρδος και το ROI καλύπτουν {covered.length} αντίτυπα με γνωστό
          κόστος και αξία.
        </small>
      </section>
      <div className="tablebox">
        <table>
          <thead>
            <tr>
              {[
                "Αντικείμενο",
                "Αξία",
                "Κόστος",
                "Ετήσια %",
                ...years,
                "Κέρδος 2030",
                "ROI 2030",
                "Score",
                "Στάση",
              ].map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => {
              let p =
                cost(i) != null && val(i) != null
                  ? forecast(i, data) - cost(i)
                  : null;
              return (
                <tr key={i.id} onClick={() => detail(i, "Επένδυση")}>
                  <td>
                    <button>{i.name}</button>
                  </td>
                  <td>{euro(val(i))}</td>
                  <td>{euro(cost(i))}</td>
                  <td>{pct(rate(i, data))}</td>
                  {years.map((y) => (
                    <td key={y}>{euro(forecast(i, data, y))}</td>
                  ))}
                  <td>{euro(p)}</td>
                  <td>
                    {cost(i) && p != null ? pct((p / cost(i)) * 100) : "—"}
                  </td>
                  <td>{i.score || "—"}</td>
                  <td>{i.action || "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && (
          <Empty>
            Επίλεξε διακράτηση στην καρτέλα επένδυσης ενός αντικειμένου.
          </Empty>
        )}
      </div>
    </>
  );
}
