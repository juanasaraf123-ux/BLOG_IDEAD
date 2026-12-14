import { useEffect, useId, useState, type ReactNode } from 'react';
import { admin, errorText } from '../../shared/api';
import { Icon } from '../../shared/icons';
import { RichText } from './RichText';

/** Definición declarativa de campos de formulario del panel. */
export type FieldDef = {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'html' | 'number' | 'date' | 'datetime' | 'select' | 'relation' | 'multirelation' | 'checkbox' | 'image' | 'gallery' | 'repeater' | 'email' | 'url' | 'password';
  required?: boolean;
  help?: string;
  options?: { value: string; label: string }[];
  /** Para relation/multirelation: endpoint del panel y forma de mostrar cada opción. */
  endpoint?: string;
  optionLabel?: (o: Record<string, unknown>) => string;
  /** Para repeater: subcampos. */
  fields?: FieldDef[];
  full?: boolean;
  /** Para relation a «documents»: permite subir el archivo desde el mismo formulario. */
  upload?: { categoryCode: string; confidentiality: string; relatedType?: string };
  step?: string;
};

export const inputCls = 'mt-1 w-full rounded-xl border border-[#e3dbd3] bg-white px-3.5 py-2.5 text-sm text-ink shadow-[inset_0_1px_2px_rgb(0_0_0/0.03)] transition placeholder:text-gray-400 hover:border-[#cfc4ba] focus:border-ut-red focus:ring-4 focus:ring-ut-red/12 focus:outline-none disabled:bg-warm disabled:text-muted';

const OPTION_LISTS = new Set(['cats', 'programs', 'projects', 'indicators', 'dependencies', 'periods', 'news-categories', 'education-levels', 'knowledge-areas', 'departments', 'document-categories']);
const optionCache = new Map<string, Promise<Record<string, unknown>[]>>();
export function useOptions(endpoint?: string) {
  const [opts, setOpts] = useState<Record<string, unknown>[]>([]);
  useEffect(() => {
    if (!endpoint) return;
    if (!optionCache.has(endpoint)) {
      // Listas públicas del panel (no sensibles): cualquier rol puede usarlas en sus formularios.
      const src = OPTION_LISTS.has(endpoint) ? `options/${endpoint}` : endpoint;
      optionCache.set(endpoint, admin.get<{ data?: Record<string, unknown>[] } | Record<string, unknown>[]>(src, { per_page: 200 })
        .then((r) => (Array.isArray(r) ? r : r.data ?? [])).catch(() => { optionCache.delete(endpoint); return []; }));
    }
    optionCache.get(endpoint)!.then(setOpts);
  }, [endpoint]);
  return opts;
}
export const clearOptionCache = () => optionCache.clear();

const toLocalInput = (v: unknown) => (typeof v === 'string' && v ? v.slice(0, 16).replace(' ', 'T') : '');

function ImageField({ value, onChange, url }: { value: unknown; onChange: (v: unknown) => void; url?: string | null }) {
  const [preview, setPreview] = useState<string | null>(url ?? null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => setPreview(url ?? null), [url]);
  return (
    <div className="mt-1 flex flex-wrap items-center gap-3">
      {preview ? <img src={preview} alt="" className="h-20 w-32 rounded-xl border border-line object-cover shadow-sm" /> : <div className="grid h-20 w-32 place-items-center rounded-xl border border-dashed border-line text-xs text-muted">Sin imagen</div>}
      <label className="cursor-pointer rounded-xl border border-[#e3dbd3] bg-white px-3 py-2 text-sm font-semibold shadow-sm hover:border-ut-red hover:text-ut-red">
        {busy ? 'Subiendo…' : 'Cargar imagen (JPG, PNG, WebP)'}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setBusy(true); setErr(null);
          try { const r = await admin.upload<{ id: number; url: string }>('uploads/image', f); onChange(r.id); setPreview(r.url); } catch (x) { setErr(errorText(x)); } finally { setBusy(false); }
        }} />
      </label>
      {value ? <button type="button" onClick={() => { onChange(null); setPreview(null); }} className="text-sm text-ut-red hover:underline">Quitar</button> : null}
      {err && <p className="w-full text-sm text-ut-red">{err}</p>}
    </div>
  );
}

/** Galería de varias fotos (carrusel de la noticia): subir, reordenar y quitar. El valor es la lista de ids. */
function GalleryField({ value, onChange, items }: { value: unknown; onChange: (v: unknown) => void; items?: { id: number; url: string }[] }) {
  const ids = (Array.isArray(value) ? value : []).map(Number);
  const [urls, setUrls] = useState<Record<number, string>>(() => Object.fromEntries((items ?? []).map((x) => [x.id, x.url])));
  useEffect(() => { if (items?.length) setUrls((u) => ({ ...u, ...Object.fromEntries(items.map((x) => [x.id, x.url])) })); }, [items]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setErr(null);
    const next = [...ids];
    try {
      for (const f of Array.from(files).slice(0, 12 - ids.length)) {
        const r = await admin.upload<{ id: number; url: string }>('uploads/image', f);
        next.push(r.id); setUrls((u) => ({ ...u, [r.id]: r.url }));
      }
    } catch (x) { setErr(errorText(x)); } finally { setBusy(false); onChange(next); }
  };
  const move = (k: number, d: number) => { const n = [...ids]; const [x] = n.splice(k, 1); n.splice(k + d, 0, x); onChange(n); };
  return (
    <div className="mt-1">
      <ul className="flex flex-wrap gap-2">
        {ids.map((id, k) => (
          <li key={id} className="group relative h-24 w-24 overflow-hidden rounded-xl border border-line bg-warm shadow-sm">
            {urls[id] ? <img src={urls[id]} alt={`Foto ${k + 1}`} className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-xs text-muted">Foto {k + 1}</span>}
            <span className="absolute top-1 left-1 rounded-full bg-black/60 px-1.5 text-[0.65rem] font-bold text-white">{k + 1}</span>
            <span className="absolute inset-x-0 bottom-0 flex justify-between bg-black/55 px-1 py-0.5 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
              <button type="button" disabled={k === 0} onClick={() => move(k, -1)} aria-label="Mover a la izquierda" className="text-white disabled:opacity-30"><Icon name="chevronLeft" /></button>
              <button type="button" onClick={() => onChange(ids.filter((x) => x !== id))} aria-label="Quitar foto" className="text-white"><Icon name="trash" /></button>
              <button type="button" disabled={k === ids.length - 1} onClick={() => move(k, 1)} aria-label="Mover a la derecha" className="text-white disabled:opacity-30"><Icon name="chevronRight" /></button>
            </span>
          </li>
        ))}
        {ids.length < 12 && (
          <li>
            <label className="grid h-24 w-24 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-ut-red/40 text-center text-xs font-semibold text-ut-red hover:bg-ut-red-50">
              <span><Icon name="plus" className="mx-auto text-2xl" />{busy ? 'Subiendo…' : 'Agregar fotos'}</span>
              <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
            </label>
          </li>
        )}
      </ul>
      <p className="mt-1 text-xs text-muted">Hasta 12 fotos. Se muestran en carrusel después de la portada, en este orden. Solo fotos con autorización de uso de imagen.</p>
      {err && <p className="mt-1 text-sm text-ut-red">{err}</p>}
    </div>
  );
}

function Repeater({ def, value, onChange }: { def: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const rows = (Array.isArray(value) ? value : []) as Record<string, unknown>[];
  const set = (i: number, k: string, v: unknown) => onChange(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  return (
    <div className="mt-1 space-y-2">
      {rows.map((r, i) => (
        <div key={i} className="flex flex-wrap items-end gap-2 rounded-xl border border-line bg-ivory/60 p-2.5">
          {def.fields!.map((f) => (
            <div key={f.name} className="min-w-[8rem] flex-1">
              <FieldInput def={{ ...f, label: f.label }} value={r[f.name]} onChange={(v) => set(i, f.name, v)} compact />
            </div>
          ))}
          <button type="button" aria-label="Quitar fila" onClick={() => onChange(rows.filter((_, j) => j !== i))} className="mb-1 rounded p-2 text-ut-red hover:bg-ut-red-50"><Icon name="trash" /></button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...rows, Object.fromEntries(def.fields!.map((f) => [f.name, f.type === 'checkbox' ? true : null]))])}
        className="inline-flex items-center gap-1 rounded-lg border border-dashed border-line px-3 py-1.5 text-sm font-semibold hover:border-ut-red"><Icon name="plus" /> Agregar</button>
    </div>
  );
}

export function FieldInput({ def, value, onChange, error, compact, imageUrl }: { def: FieldDef; value: unknown; onChange: (v: unknown) => void; error?: string; compact?: boolean; imageUrl?: unknown }) {
  const opts = useOptions(def.type === 'relation' || def.type === 'multirelation' ? def.endpoint : undefined);
  const id = `f-${def.name}-${useId()}`;
  const [extra, setExtra] = useState<Record<string, unknown>[]>([]);
  const lbl = (o: Record<string, unknown>) => (def.optionLabel ? def.optionLabel(o) : String(o.name ?? o.title ?? o.label ?? o.code ?? o.id));
  let input: ReactNode;
  switch (def.type) {
    case 'html':
      input = <RichText id={id} value={(value as string) ?? ''} onChange={(v) => onChange(v)} />;
      break;
    case 'textarea':
      input = <textarea id={id} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} rows={3} className={inputCls} />;
      break;
    case 'number':
      input = <input id={id} type="number" step={def.step ?? 'any'} value={value === null || value === undefined ? '' : String(value)} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} className={inputCls} />;
      break;
    case 'date':
      input = <input id={id} type="date" value={typeof value === 'string' ? value.slice(0, 10) : ''} onChange={(e) => onChange(e.target.value || null)} className={inputCls} />;
      break;
    case 'datetime':
      input = <input id={id} type="datetime-local" value={toLocalInput(value)} onChange={(e) => onChange(e.target.value ? e.target.value.replace('T', ' ') + ':00' : null)} className={inputCls} />;
      break;
    case 'select':
      input = (
        <select id={id} value={value === null || value === undefined ? '' : String(value)} onChange={(e) => onChange(e.target.value || null)} className={inputCls}>
          <option value="">— Seleccione —</option>
          {def.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
      break;
    case 'relation':
      input = (
        <>
          <select id={id} value={value === null || value === undefined ? '' : String(value)} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)} className={inputCls}>
            <option value="">— Ninguno —</option>
            {[...extra, ...opts.filter((o) => !extra.some((x) => x.id === o.id))].map((o) => <option key={String(o.id)} value={String(o.id)}>{lbl(o)}</option>)}
          </select>
          {def.upload && <InlineUpload cfg={def.upload} onUploaded={(doc) => { setExtra((x) => [doc, ...x]); onChange(doc.id); }} />}
        </>
      );
      break;
    case 'multirelation': {
      const sel = new Set(((value as number[]) ?? []).map(Number));
      input = (
        <div className="mt-1 max-h-44 overflow-y-auto rounded-xl border border-[#e3dbd3] bg-white p-2.5">
          {opts.length === 0 && <p className="text-sm text-muted">Sin opciones.</p>}
          {opts.map((o) => (
            <label key={String(o.id)} className="flex items-center gap-2 py-0.5 text-sm">
              <input type="checkbox" checked={sel.has(Number(o.id))} onChange={(e) => { const n = new Set(sel); if (e.target.checked) n.add(Number(o.id)); else n.delete(Number(o.id)); onChange([...n]); }} />
              {lbl(o)}
            </label>
          ))}
        </div>
      );
      break;
    }
    case 'checkbox':
      return (
        <label className={`flex items-center gap-2 text-sm font-semibold ${compact ? 'mb-2' : 'mt-6'}`}>
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-ut-red" /> {def.label}
          {def.help && <span className="font-normal text-muted">— {def.help}</span>}
        </label>
      );
    case 'image':
      input = <ImageField value={value} onChange={onChange} url={imageUrl as string | null | undefined} />;
      break;
    case 'gallery':
      input = <GalleryField value={value} onChange={onChange} items={imageUrl as { id: number; url: string }[] | undefined} />;
      break;
    case 'repeater':
      input = <Repeater def={def} value={value} onChange={onChange} />;
      break;
    default:
      input = <input id={id} type={def.type === 'email' ? 'email' : def.type === 'url' ? 'url' : def.type === 'password' ? 'password' : 'text'} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} className={inputCls} autoComplete={def.type === 'password' ? 'new-password' : undefined} />;
  }
  return (
    <div>
      <label htmlFor={id} className={`block font-semibold text-ink ${compact ? 'text-xs' : 'text-sm'}`}>{def.label}{def.required && <span className="text-ut-red"> *</span>}</label>
      {input}
      {def.type === 'html' && <p className="mt-1 text-xs text-muted">Escriba como en Word. Use los botones de arriba para subtítulos, negrita, listas y enlaces.</p>}
      {def.help && <p className="mt-1 text-xs text-muted">{def.help}</p>}
      {error && <p className="mt-1 text-sm text-ut-red" role="alert">{error}</p>}
    </div>
  );
}

export function Notice({ kind, children }: { kind: 'ok' | 'error' | 'info'; children: ReactNode }) {
  const cfg = {
    ok: ['border-idead-teal/35 bg-idead-teal-50 text-idead-teal-dark', 'check', 'bg-idead-teal'],
    error: ['border-ut-red/30 bg-ut-red-50 text-ut-red-dark', 'alert', 'bg-ut-red'],
    info: ['border-idead-blue/25 bg-idead-blue-50 text-[#1d4f88]', 'info', 'bg-idead-blue'],
  }[kind];
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`fade-in flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${cfg[0]}`}>
      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-sm text-white ${cfg[2]}`}><Icon name={cfg[1]} /></span>
      <div className="min-w-0 flex-1 pt-0.5">{children}</div>
    </div>
  );
}

/** Botones con jerarquía: principal en rojo institucional, secundaria neutra, peligro, clara (sobre fondos rojos) y fantasma. */
export function Button({ children, variant = 'primary', ...props }: { variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'light' | 'teal' } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const v = {
    primary: 'bg-gradient-to-b from-[#d6232d] to-ut-red text-white shadow-[0_6px_16px_-6px_rgb(201_21_32/0.7)] hover:from-ut-red hover:to-ut-red-dark',
    secondary: 'border border-[#e3dbd3] bg-white text-ink shadow-sm hover:border-ut-red/50 hover:text-ut-red',
    danger: 'border border-ut-red/40 bg-white text-ut-red hover:bg-ut-red-50',
    light: 'bg-white text-ut-red shadow hover:bg-ut-red-50',
    teal: 'bg-idead-teal text-white shadow-[0_6px_16px_-6px_rgb(32_169_156/0.7)] hover:bg-idead-teal-dark',
    ghost: 'text-ink hover:bg-warm',
  }[variant];
  return <button type="button" {...props} className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-ut-red/20 disabled:pointer-events-none disabled:opacity-50 ${v} ${props.className ?? ''}`}>{children}</button>;
}

/** Selector de archivo en español (reemplaza el botón del navegador «Choose File»). */
export function FilePicker({ file, onPick, label = 'Elegir archivo', accept }: { file: File | null; onPick: (f: File | null) => void; label?: string; accept?: string }) {
  return (
    <label className="mt-1 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-ut-red/40 bg-white px-3 py-2.5 text-sm hover:border-ut-red hover:bg-ut-red-50/40">
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-ut-red px-3 py-1.5 font-semibold text-white"><Icon name="upload" /> {label}</span>
      <span className={`truncate ${file ? 'font-semibold text-ink' : 'text-muted'}`}>{file ? file.name : 'Ningún archivo seleccionado'}</span>
      <input type="file" accept={accept} className="sr-only" onChange={(e) => onPick(e.target.files?.[0] ?? null)} />
    </label>
  );
}

/** Sube un archivo como documento (p. ej. la factura de un gasto) sin salir del formulario. */
function InlineUpload({ cfg, onUploaded }: { cfg: { categoryCode: string; confidentiality: string; relatedType?: string }; onUploaded: (doc: Record<string, unknown>) => void }) {
  const cats = useOptions('document-categories');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const pick = async (f: File | undefined) => {
    if (!f) return;
    const cat = cats.find((c) => c.code === cfg.categoryCode);
    if (!cat) { setErr('No se encontró el tipo de documento. Súbalo desde Documentos.'); return; }
    setBusy(true); setErr(null);
    const fd = new FormData();
    fd.append('file', f); fd.append('title', f.name.replace(/\.[^.]+$/, '')); fd.append('category_id', String(cat.id)); fd.append('confidentiality', cfg.confidentiality);
    if (cfg.relatedType) fd.append('related_type', cfg.relatedType);
    try { const doc = await admin.post<Record<string, unknown>>('documents', fd); clearOptionCache(); onUploaded(doc); } catch (e) { setErr(errorText(e)); } finally { setBusy(false); }
  };
  return (
    <div className="mt-1.5">
      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-ut-red/50 px-3 py-1.5 text-sm font-semibold text-ut-red hover:bg-ut-red-50">
        <Icon name="upload" /> {busy ? 'Subiendo…' : 'Subir el archivo desde aquí'}
        <input type="file" className="sr-only" disabled={busy} onChange={(e) => pick(e.target.files?.[0])} />
      </label>
      {err && <p className="mt-1 text-sm text-ut-red">{err}</p>}
    </div>
  );
}
