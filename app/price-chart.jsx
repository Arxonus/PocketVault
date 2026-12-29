import React, { useState } from "react";
import { Chart } from "./dashboard";
import {
  Btn,
  Field,
  Icon,
  Tabs,
  date,
  euro,
  num,
  known,
  pct,
  priceTimeline,
  priorQuote,
  priceLink,
  seriesWindow,
  today,
  useVault,
} from "./core";
import {
  ExternalLink,
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";

const windows = {
  "24Ω": 1,
  "7Η": 7,
  "1Μ": 30,
  "3Μ": 91,
  "1Ε": 365,
  Όλα: Infinity,
};
export function PriceChart({ item, publicView = false }) {
  const [period, choose] = useState("Όλα");
  const history = publicView ? item.timeline : priceTimeline(item);
  const previous = publicView ? item.previous : priorQuote(item);
  const link = publicView ? item.priceLink : priceLink(item.productId);
  const compare = period === "Όλα" && history.length === 1 && known(previous);
  const rows = compare
    ? [{ time: null, eur: previous }, ...history]
    : seriesWindow(history, windows[period]);
  const values = rows.map((p) => p.eur);
  const first = rows[0],
    last = rows.at(-1),
    delta = rows.length >= 2 ? last.eur - first.eur : null;
  const Arrow = delta > 0 ? ArrowUpRight : delta < 0 ? ArrowDownRight : Minus;
  const trend = delta > 0 ? "gain" : delta < 0 ? "loss" : "";
  const range = compare
    ? "Προηγούμενη τιμή χωρίς ημερομηνία"
    : rows.length >= 2
      ? date(first.time) + " – " + date(last.time)
      : "";
  return (
    <section className={"ticker " + trend} aria-label="Διάγραμμα τιμής">
      <div className="row">
        <h3>Πορεία τιμής</h3>
        {link && (
          <a className="inline" href={link} target="_blank" rel="noreferrer">
            PriceCharting <ExternalLink size={14} />
          </a>
        )}
      </div>
      {rows.length >= 2 && (
        <>
          <div className="tickerDelta">
            <strong className={trend}>
              <Arrow size={18} />
              {delta > 0 ? "+" : ""}
              {euro(delta)}{" "}
              {first.eur > 0 && " (" + pct((delta / first.eur) * 100) + ")"}
            </strong>
            <small>{range}</small>
          </div>
        </>
      )}
      {rows.length >= 2 ? (
        <Chart
          key={period + rows.length}
          series={rows}
          ticker
          compare={compare}
        />
      ) : (
        <div className="onePrice">
          <strong>
            {last ? euro(last.eur) + " · " + date(last.time) : "Χωρίς τιμή"}
          </strong>
          <small>
            {history.length > 1
              ? "Μία καταγραφή στην περίοδο. Επίλεξε μεγαλύτερο διάστημα."
              : "Το διάγραμμα εμφανίζεται μετά τη δεύτερη καταγραφή."}
          </small>
        </div>
      )}
      {history.length > 1 && (
        <Tabs
          cls="period"
          values={Object.keys(windows)}
          value={period}
          onChange={choose}
        />
      )}
      {rows.length >= 2 && (
        <div className="tickerValues">
          <span>
            <small>{compare ? "Προηγούμενη" : "Χαμηλό"}</small>
            <b>{euro(compare ? first.eur : Math.min(...values))}</b>
          </span>
          <span>
            <small>{compare ? "Τελευταία" : "Υψηλό"}</small>
            <b>{euro(compare ? last.eur : Math.max(...values))}</b>
          </span>
          {!compare && (
            <span>
              <small>Καταγραφές</small>
              <b>{rows.length}</b>
            </span>
          )}
        </div>
      )}
      <small>
        {compare
          ? "Η προηγούμενη τιμή υπολογίστηκε από τη μεταβολή που αναφέρει το PriceCharting. Δεν δίνεται ημερομηνία."
          : history.length > 1
            ? "Οι περίοδοι μετρούν από την τελευταία διαθέσιμη τιμή. Οι γραμμές συνδέουν καταγεγραμμένες αποτιμήσεις."
            : !publicView &&
                item.privateQuote &&
                item.source === "PriceCharting" &&
                !item.pcPaused
              ? "Η πρώτη ιδιωτική τιμή έχει καταγραφεί. Εδώ θα εμφανιστούν οι επόμενες αποτιμήσεις."
              : "Οι τιμές ενημερώνονται από τις καταχωρίσεις του συλλέκτη."}
      </small>
    </section>
  );
}

export function EarlierPrices({ item, set }) {
  const { toast, primary } = useVault();
  const [day, changeDay] = useState(""),
    [value, changeValue] = useState(null),
    [text, changeText] = useState("");
  const history = item.pastValues || [];
  const latest = item.priceDate || today();
  function append(rows) {
    const map = new Map(history.map((p) => [p.time, p.value]));
    for (const [stamp, amount] of rows) {
      const iso = stamp?.trim(),
        time = Date.parse(iso + "T12:00:00Z");
      const n = num(
        String(amount ?? "")
          .trim()
          .replace(",", "."),
      );
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(iso) ||
        !Number.isFinite(time) ||
        new Date(time).toISOString().slice(0, 10) !== iso ||
        iso >= latest ||
        time <= 0 ||
        !known(n) ||
        n < 0
      )
        return toast(
          "Έλεγξε ημερομηνίες και τιμές. Χρειάζεται ημερομηνία πριν από " +
            date(latest) +
            ".",
        );
      map.set(time, n);
    }
    set({
      ...item,
      pastValues: [...map]
        .sort((a, b) => a[0] - b[0])
        .map(([time, value]) => ({ time, value })),
    });
    changeText("");
    changeDay("");
    changeValue(null);
  }
  return (
    <div className="stack previousQuotes">
      <h3>Παλαιότερες αποτιμήσεις</h3>
      <small>
        Καταχώρισε αξίες σε ευρώ πριν από τις {date(latest)}.{" "}
        {primary &&
          !item.hidden &&
          "Οι χειροκίνητες καταχωρίσεις εδώ φαίνονται και στον δημόσιο κατάλογο. Οι αυτόματες παραμένουν ιδιωτικές."}
      </small>
      <div className="bar">
        <Field
          type="date"
          label="Ημερομηνία"
          value={day}
          onChange={changeDay}
        />
        <Field
          type="number"
          label="Αξία (€)"
          value={value}
          onChange={changeValue}
          min="0"
        />
        <Btn
          icon={Plus}
          disabled={!day || !known(value)}
          onClick={() => append([[day, value]])}
        >
          Προσθήκη
        </Btn>
      </div>
      <details>
        <summary>Επικόλληση ιστορικού από Excel ή CSV</summary>
        <p>
          Δύο στήλες χωρίς επικεφαλίδες. Πρώτα ημερομηνία σε μορφή ΕΕΕΕ-ΜΜ-ΗΗ
          και μετά αξία σε ευρώ. Ίδια ημερομηνία ενημερώνει την παλιά τιμή.
        </p>
        <Field
          type="textarea"
          label="Μία αποτίμηση ανά γραμμή"
          value={text}
          onChange={changeText}
        />
        <Btn
          disabled={!text.trim()}
          onClick={() =>
            append(
              text
                .trim()
                .split(/\r?\n/)
                .filter((x) => x.trim())
                .map(
                  (x) =>
                    x
                      .trim()
                      .match(
                        /^(\d{4}-\d{2}-\d{2})[;\t, ]+([0-9]+(?:[.,][0-9]+)?)$/,
                      )
                      ?.slice(1) || [],
                ),
            )
          }
        >
          Προσθήκη τιμών
        </Btn>
      </details>
      {history.length > 0 && (
        <details>
          <summary>Χειροκίνητες αποτιμήσεις · {history.length}</summary>
          {history
            .slice()
            .reverse()
            .map((p) => (
              <div key={p.time} className="row">
                <span>{date(p.time)}</span>
                <b>{euro(p.value)}</b>
                <Icon
                  icon={Trash2}
                  label={"Αφαίρεση τιμής " + date(p.time)}
                  onClick={() =>
                    set({
                      ...item,
                      pastValues: history.filter((r) => r.time !== p.time),
                    })
                  }
                />
              </div>
            ))}
        </details>
      )}
      <small>Πάτησε «Αποθήκευση» για να κρατήσεις τις αλλαγές.</small>
    </div>
  );
}
