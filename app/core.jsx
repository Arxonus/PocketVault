import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
} from "react";
import {
  X,
  ImagePlus,
  Plus,
  ChevronRight,
  Boxes,
  Heart,
  Check,
  Camera,
  Trash2,
} from "lucide-react";
export const VaultContext = createContext(null);
export const useVault = () => useContext(VaultContext);
import {
  id,
  now,
  today,
  date,
  num,
  euro,
  pct,
  tone,
  norm,
  title,
  matches,
  known,
  sum,
  total,
  active,
  keyFor,
  photo,
  cats,
  brands,
  platforms,
  conditions,
  complete,
  regions,
  priorities,
  risk,
  checks,
  market,
  sold,
  median,
  quote,
  val,
  cost,
  net,
  gain,
  roi,
  rate,
  forecast,
  scenarios,
  diff,
  unique,
  safe,
  links,
  groups,
  member,
} from "./model";
export * from "./model";
export function Btn({ children, icon: I, kind = "", ...rest }) {
  return (
    <button type="button" className={"btn " + kind} {...rest}>
      {I && <I size={18} />}
      {children}
    </button>
  );
}
export function Icon({ icon: I, label, size = 19, ...rest }) {
  return (
    <button
      type="button"
      className="icon"
      title={label}
      aria-label={label}
      {...rest}
    >
      <I size={size} />
    </button>
  );
}
export function Tabs({ values, value, onChange, cls = "" }) {
  return (
    <div className={"tabs " + cls}>
      {values.map((v) => (
        <button
          type="button"
          key={v}
          aria-pressed={value === v}
          onClick={() => onChange(v)}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
export function Field({
  label,
  value,
  onChange,
  options,
  type = "text",
  list,
  blank = "—",
  wide = false,
  ...rest
}) {
  const ix = React.useId(),
    props = {
      id: ix,
      value: value ?? "",
      onChange: (e) =>
        onChange(type === "number" ? num(e.target.value) : e.target.value),
      ...rest,
    };
  return (
    <label className={"field " + (wide ? "wide" : "")} htmlFor={ix}>
      <span>{label}</span>
      {options ? (
        <select {...props}>
          <option value="">{blank}</option>
          {unique(options).map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea {...props} />
      ) : (
        <input
          type={type}
          list={list ? ix + "list" : undefined}
          step={type === "number" ? "any" : undefined}
          {...props}
        />
      )}
      {list && (
        <datalist id={ix + "list"}>
          {unique(list).map((v) => (
            <option key={v} value={v} />
          ))}
        </datalist>
      )}
    </label>
  );
}
export function fields(x, set) {
  return (k, label, type = "text", args = {}) => (
    <Field
      key={k}
      label={label}
      value={x[k]}
      onChange={(v) => set({ ...x, [k]: v })}
      {...(Array.isArray(type) ? { options: type } : { type })}
      {...(type === "number" ? { min: 0 } : {})}
      {...args}
    />
  );
}
export function Tick({ value, onChange, children }) {
  return (
    <label className="tick">
      <input
        type="checkbox"
        checked={!!value}
        onChange={(e) => onChange(e.target.checked)}
      />
      {children}
    </label>
  );
}
export function Modal({ title, close, children, large = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={large ? "large" : ""}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (
          e.target === ref.current &&
          e.clientX < ref.current.getBoundingClientRect().left
        )
          close();
      }}
    >
      <div className="modalhead">
        <h2>{title}</h2>
        <Icon icon={X} label="Κλείσιμο" onClick={close} />
      </div>
      {children}
    </dialog>
  );
}
export function Empty({ children, icon: I = Boxes }) {
  return (
    <div className="empty">
      <I size={30} />
      <span>{children}</span>
    </div>
  );
}
export function Save({ children = "Αποθήκευση", extra, disabled = false }) {
  let { saving } = useVault();
  return (
    <footer>
      {extra}
      <Btn
        kind="primary"
        icon={Check}
        type="submit"
        disabled={saving || disabled}
      >
        {saving ? "Αποθήκευση…" : children}
      </Btn>
    </footer>
  );
}
export function Cover({ item: i, cls = "" }) {
  const src = photo(i);
  return (
    <div className={"cover " + cls}>
      {src && /^\/(?:covers\/|api\/media\?id=)/.test(src) ? (
        <img src={src} alt={title(i)} loading="lazy" />
      ) : (
        <Camera size={30} />
      )}
    </div>
  );
}
export function ItemRow({ i, children, onClick }) {
  let { detail } = useVault();
  return (
    <button
      type="button"
      className="itemrow"
      onClick={onClick || (() => detail(i))}
    >
      <Cover item={i} />
      <span className="grow cut">
        <strong>{title(i)}</strong>
        <small>
          {[i.platform, i.completeness].filter(Boolean).join(" · ") ||
            i.category}
        </small>
      </span>
      {children ?? <b>{euro(val(i))}</b>}
      <ChevronRight size={16} />
    </button>
  );
}
export function Money({ label, n, onClick, children, cls = "" }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className="money"
    >
      <span>{label}</span>
      <b className={cls}>{typeof n === "string" ? n : euro(n)}</b>
      {children}
    </Tag>
  );
}
export async function upload(file, scope) {
  if (file.size > 12582912) throw Error("Επίλεξε εικόνα έως 12 MB.");
  const resp = await fetch("/api/media", {
    method: "POST",
    headers: {
      "x-vault": "upload",
      "x-vault-scope": scope,
      "Content-Type": file.type,
    },
    body: file,
  });
  if (!resp.ok) throw Error("Η μεταφόρτωση απέτυχε. Δοκίμασε JPG, PNG ή WebP.");
  return (await resp.json()).url;
}
export function Upload({
  onUpload,
  children = "Προσθήκη φωτογραφίας",
  multiple = false,
}) {
  let [busy, B] = useState(false),
    { toast, scope } = useVault();
  return (
    <label className="btn file">
      <ImagePlus size={18} />
      {busy ? "Μεταφόρτωση…" : children}
      <input
        hidden
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        disabled={busy}
        multiple={multiple}
        onChange={async (e) => {
          const el = e.target;
          B(true);
          try {
            const list = [];
            for (let f of el.files) list.push(await upload(f, scope));
            await onUpload(multiple ? list : list[0]);
          } catch (err) {
            toast(err.message);
          } finally {
            el.value = "";
            B(false);
          }
        }}
      />
    </label>
  );
}
export function Searches({ i }) {
  return (
    <div className="bar">
      {Object.entries(links(i)).map(([k, v]) => (
        <a
          target="_blank"
          rel="noopener noreferrer"
          key={k}
          className="btn small"
          href={v}
        >
          {k}
        </a>
      ))}
    </div>
  );
}
export function Fav({ i }) {
  let { update } = useVault();
  return (
    <button
      className={"fav " + (i.favorite ? "on" : "")}
      type="button"
      title="Αγαπημένο"
      aria-label="Αγαπημένο"
      aria-pressed={!!i.favorite}
      onClick={() =>
        update(
          { ...i, favorite: !i.favorite },
          i.favorite ? "Αφαίρεση από αγαπημένα" : "Προσθήκη στα αγαπημένα",
        )
      }
    >
      <Heart size={17} fill={i.favorite ? "currentColor" : "none"} />
    </button>
  );
}
export function Tile({ i, selection, toggle, rank }) {
  let { detail } = useVault();
  return (
    <article className={"tile " + (selection ? "selected" : "")}>
      <button
        className="tileMain"
        onClick={() => (toggle ? toggle(i) : detail(i))}
      >
        <Cover item={i} />
        <div className="meta">
          <strong>{title(i)}</strong>
          <small>
            {[i.platform || i.category, i.completeness]
              .filter(Boolean)
              .join(" · ")}
          </small>
          <b>{euro(i.sale ? net(i) : val(i))}</b>
        </div>
      </button>
      {toggle ? (
        <input
          aria-label="Επιλογή"
          className="tilecheck"
          type="checkbox"
          checked={selection}
          onChange={() => toggle(i)}
        />
      ) : (
        <Fav i={i} />
      )}
      {rank && <span className="rank">#{rank}</span>}
    </article>
  );
}
