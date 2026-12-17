import { useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { admin, errorText } from '../../shared/api';
import { fmtBytes, fmtCurrency, fmtDate, fmtDateTime } from '../../shared/format';
import { Icon } from '../../shared/icons';
import { ErrorBox, Spinner, useAsync } from '../../shared/ui';
import type { Paginated } from '../../shared/types';
import { useAuth } from '../auth';
import { Button, inputCls, Notice } from '../components/Form';
import { PageHeader } from '../components/PageHeader';

/**
 * Expedientes (presupuesto y caja menor): cada sección (Contratos, Proyectos, Presupuesto, Eventos…), sus etapas,
 * tipos y nombres de campos vienen de la configuración (Configuración → Expedientes). Nada está fijo en el código.
 */
type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Section = {
  id: number; slug: string; name: string; description: string | null; icon: string; is_active: boolean;
  label_code: string | null; label_type: string | null; label_counterpart: string | null; label_amount: string | null; label_start: string | null; label_end: string | null;
  stages: { id: number; name: string; description: string | null; is_optional: boolean; is_active: boolean }[];
  types: { id: number; name: string; is_active: boolean }[];
};

const STATUS: Record<string, [string, string]> = { en_curso: ['En curso', 'bg-idead-blue-50 text-[#1d4f88]'], cerrado: ['Cerrado', 'bg-idead-teal-50 text-idead-teal-dark'] };

/** Carga la sección por su dirección (slug). */
function useSection(slug: string) {
  return useAsync(async () => {
    const r = await admin.get<Paginated<Section>>('dossier-sections', { slug, per_page: 1 });
    if (!r.data[0]) throw new Error('Sección no encontrada.');
    return r.data[0];
  }, [slug]);
}

/** Avance de etapas: cuántas etapas obligatorias tienen al menos un documento. */
function Progress({ done, total }: { done: number; total: number }) {
  const pct = total ? Math.min(100, Math.round((done / total) * 100)) : 0;
  return (
    <span className="flex items-center gap-2" title={`${done} de ${total} etapas con documentos`}>
      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-[#f1ebe5]"><span className={`block h-full rounded-full ${pct >= 100 ? 'bg-idead-teal' : 'bg-ut-red'}`} style={{ width: `${pct}%` }} /></span>
      <span className="text-xs text-muted tabular-nums">{done}/{total}</span>
    </span>
  );
}

// ------------------------------------------------------------------ Formulario (crear / editar)

function DossierForm({ section, item, onClose, onSaved }: { section: Section; item: Row | null; onClose: () => void; onSaved: (id: number) => void }) {
  const [f, setF] = useState<Row>(item ? { ...item } : { status: 'en_curso', year: new Date().getFullYear() });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value === '' ? null : e.target.value });
  const save = async () => {
    setBusy(true); setErrors({}); setMsg(null);
    const body = { section_id: section.id, type_id: f.type_id ? Number(f.type_id) : null, title: f.title, code: f.code, year: f.year ? Number(f.year) : null, counterpart: f.counterpart, amount: f.amount === null || f.amount === undefined || f.amount === '' ? null : Number(String(f.amount).replace(/\./g, '').replace(',', '.')), start_date: f.start_date, end_date: f.end_date, status: f.status, notes: f.notes };
    try {
      const r = item ? await admin.put<Row>(`dossiers/${item.id}`, body) : await admin.post<Row>('dossiers', body);
      onSaved(r.id);
    } catch (e) { setErrors((e as { errors?: Record<string, string[]> }).errors ?? {}); setMsg(errorText(e)); } finally { setBusy(false); }
  };
  const field = (k: string, label: string | null, input: ReactNode, full = false) => label && (
    <label className={`block text-sm font-semibold text-ink ${full ? 'md:col-span-2' : ''}`}>{label}{input}{errors[k] && <span className="mt-1 block text-sm font-normal text-ut-red">{errors[k][0]}</span>}</label>
  );
  const types = section.types.filter((t) => t.is_active || t.id === f.type_id);
  return (
    <div className="fade-in fixed inset-0 z-50 flex justify-end bg-[#2b1416]/40 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label={item ? 'Editar expediente' : 'Nuevo expediente'} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="admin-ui flex h-full w-full max-w-2xl flex-col bg-ivory shadow-2xl sm:rounded-l-[1.375rem]">
        <header className="flex items-center gap-3 bg-gradient-to-r from-ut-red to-ut-red-dark px-5 py-4 text-white sm:rounded-tl-[1.375rem]">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 text-xl"><Icon name={section.icon} /></span>
          <div className="min-w-0"><p className="text-[0.68rem] font-bold tracking-[0.14em] text-white/75 uppercase">{section.name}</p><h2 className="text-lg font-extrabold">{item ? 'Editar expediente' : 'Nuevo expediente'}</h2></div>
          <button onClick={onClose} className="ml-auto rounded-xl p-2 text-xl hover:bg-white/15" aria-label="Cerrar" autoFocus><Icon name="close" /></button>
        </header>
        <div className="flex-1 overflow-y-auto p-5">
          {msg && <Notice kind="error">{msg}</Notice>}
          <div className="admin-card mt-3 grid gap-4 p-5 md:grid-cols-2">
            {field('title', 'Nombre u objeto', <textarea value={f.title ?? ''} onChange={set('title')} rows={2} className={inputCls} required />, true)}
            {field('code', section.label_code, <input value={f.code ?? ''} onChange={set('code')} className={inputCls} />)}
            {field('type_id', section.label_type, (
              <select value={f.type_id ?? ''} onChange={set('type_id')} className={inputCls}>
                <option value="">— Seleccione —</option>{types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            ))}
            {field('year', 'Vigencia (año)', <input type="number" value={f.year ?? ''} onChange={set('year')} className={inputCls} />)}
            {field('counterpart', section.label_counterpart, <input value={f.counterpart ?? ''} onChange={set('counterpart')} className={inputCls} />)}
            {field('amount', section.label_amount, <input inputMode="decimal" value={f.amount ?? ''} onChange={set('amount')} placeholder="Ej. 313988455" className={inputCls} />)}
            {field('start_date', section.label_start, <input type="date" value={(f.start_date ?? '').slice(0, 10)} onChange={set('start_date')} className={inputCls} />)}
            {field('end_date', section.label_end, <input type="date" value={(f.end_date ?? '').slice(0, 10)} onChange={set('end_date')} className={inputCls} />)}
            {field('status', 'Estado', (
              <select value={f.status ?? 'en_curso'} onChange={set('status')} className={inputCls}>
                {Object.entries(STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
              </select>
            ))}
            {field('notes', 'Observaciones', <textarea value={f.notes ?? ''} onChange={set('notes')} rows={3} className={inputCls} />, true)}
          </div>
          <p className="mt-3 text-xs text-muted">Los documentos se suben después de guardar, dentro del expediente, en la etapa que corresponda.</p>
        </div>
        <footer className="flex gap-2 border-t border-line bg-white px-5 py-3.5">
          <Button onClick={save} disabled={busy || !f.title}><Icon name="check" /> {busy ? 'Guardando…' : 'Guardar'}</Button>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
        </footer>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Lista de expedientes de una sección

export function DossierList() {
  const { section: slug = '' } = useParams();
  const { can } = useAuth();
  const nav = useNavigate();
  const sec = useSection(slug);
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [year, setYear] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  useEffect(() => { setQ(''); setType(''); setYear(''); setStatus(''); setPage(1); }, [slug]);
  const list = useAsync(async () => (sec.data ? admin.get<Paginated<Row>>('dossiers', { section_id: sec.data.id, q, type_id: type, year, status, page }) : null), [sec.data?.id, q, type, year, status, page]);
  if (sec.loading) return <Spinner />;
  if (sec.error || !sec.data) return <ErrorBox message={sec.error ?? 'Sección no encontrada.'} />;
  const s = sec.data;
  const required = s.stages.filter((st) => st.is_active && !st.is_optional).length;
  const thisYear = new Date().getFullYear();
  const manage = can('dossiers.manage');
  return (
    <div className="mx-auto max-w-[1600px]">
      <PageHeader title={s.name} eyebrow="Presupuesto" icon={s.icon} description={s.description ?? undefined} photo={false}
        actions={manage ? <Button onClick={() => setCreating(true)}><Icon name="plus" /> Nuevo expediente</Button> : undefined} />
      {!manage && <Notice kind="info">Usted puede consultar y descargar estos documentos. Los sube y organiza Presupuesto.</Notice>}
      <div className="admin-card my-3 flex flex-wrap items-end gap-3 p-3">
        <label className="min-w-[14rem] flex-1 text-[0.7rem] font-bold tracking-wider text-muted uppercase">Buscar
          <span className="relative mt-1 block"><Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-lg text-muted" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={[s.label_code, 'nombre', s.label_counterpart].filter(Boolean).join(', ').toLowerCase()} className={`${inputCls} !mt-0 pl-10 font-normal tracking-normal normal-case`} /></span>
        </label>
        {s.label_type && s.types.length > 0 && (
          <label className="text-[0.7rem] font-bold tracking-wider text-muted uppercase">{s.label_type}
            <select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} className={`${inputCls} font-normal tracking-normal normal-case`}><option value="">Todos</option>{s.types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
          </label>
        )}
        <label className="text-[0.7rem] font-bold tracking-wider text-muted uppercase">Vigencia
          <select value={year} onChange={(e) => { setYear(e.target.value); setPage(1); }} className={`${inputCls} font-normal tracking-normal normal-case`}><option value="">Todas</option>{Array.from({ length: 8 }, (_, i) => thisYear + 1 - i).map((y) => <option key={y} value={y}>{y}</option>)}</select>
        </label>
        <label className="text-[0.7rem] font-bold tracking-wider text-muted uppercase">Estado
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={`${inputCls} font-normal tracking-normal normal-case`}><option value="">Todos</option>{Object.entries(STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select>
        </label>
      </div>
      {list.error && <ErrorBox message={list.error} />}
      {list.loading && <Spinner />}
      {list.data && list.data.data.length === 0 && (
        <div className="admin-card flex flex-col items-center gap-2 px-4 py-10 text-center text-muted">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-warm text-2xl"><Icon name={s.icon} /></span>
          <p className="font-semibold text-ink">Aún no hay expedientes{q || type || year || status ? ' con estos filtros' : ''}</p>
          {manage && <Button className="mt-2" onClick={() => setCreating(true)}><Icon name="plus" /> Crear el primero</Button>}
        </div>
      )}
      {list.data && list.data.data.length > 0 && (
        <div className="admin-card overflow-x-auto">
          <table className="admin-table w-full min-w-[46rem] text-left text-sm">
            <thead className="text-[0.7rem] uppercase"><tr>
              {s.label_code && <th className="rounded-tl-[1.125rem] px-4 py-3">{s.label_code}</th>}
              <th className={`px-4 py-3 ${s.label_code ? '' : 'rounded-tl-[1.125rem]'}`}>Nombre u objeto</th>
              {s.label_type && <th className="px-4 py-3">{s.label_type}</th>}
              {s.label_counterpart && <th className="px-4 py-3">{s.label_counterpart}</th>}
              <th className="px-4 py-3">Vigencia</th>
              {s.label_amount && <th className="px-4 py-3 text-right">{s.label_amount}</th>}
              <th className="px-4 py-3">Documentos</th>
              <th className="rounded-tr-[1.125rem] px-4 py-3">Estado</th>
            </tr></thead>
            <tbody className="divide-y divide-[#efe9e3]">
              {list.data.data.map((r) => (
                <tr key={r.id} className="cursor-pointer" onClick={() => nav(`/expedientes/${s.slug}/${r.id}`)}>
                  {s.label_code && <td className="px-4 py-3 font-semibold whitespace-nowrap text-ink">{r.code ?? '—'}</td>}
                  <td className="px-4 py-3"><Link to={`/expedientes/${s.slug}/${r.id}`} onClick={(e) => e.stopPropagation()} className="line-clamp-2 font-semibold text-ink hover:text-ut-red">{r.title}</Link></td>
                  {s.label_type && <td className="px-4 py-3 text-[#4a4f55]">{r.type?.name ?? '—'}</td>}
                  {s.label_counterpart && <td className="max-w-[14rem] truncate px-4 py-3 text-[#4a4f55]">{r.counterpart ?? '—'}</td>}
                  <td className="px-4 py-3 text-[#4a4f55]">{r.year ?? '—'}</td>
                  {s.label_amount && <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">{r.amount ? fmtCurrency(Number(r.amount), false) : '—'}</td>}
                  <td className="px-4 py-3"><span className="flex items-center gap-3"><span className="text-xs font-semibold whitespace-nowrap text-ink">{r.files_count} arch.</span>{required > 0 && <Progress done={Math.min(r.stages_done, required)} total={required} />}</span></td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${STATUS[r.status]?.[1] ?? ''}`}>{STATUS[r.status]?.[0] ?? r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {list.data && list.data.last_page > 1 && (
        <nav className="mt-3 flex items-center justify-end gap-2 text-sm" aria-label="Paginación">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}><Icon name="chevronLeft" /></Button>
          <span>Página {list.data.current_page} de {list.data.last_page} · {list.data.total} expedientes</span>
          <Button variant="secondary" disabled={page >= list.data.last_page} onClick={() => setPage(page + 1)}><Icon name="chevronRight" /></Button>
        </nav>
      )}
      {creating && <DossierForm section={s} item={null} onClose={() => setCreating(false)} onSaved={(id) => nav(`/expedientes/${s.slug}/${id}`)} />}
    </div>
  );
}

// ------------------------------------------------------------------ Ficha del expediente: documentos por etapa

type Upload = { key: string; name: string; size: number; pct: number; error?: string; done?: boolean };

const fileIcon = (mime?: string) => (mime?.startsWith('image/') ? 'image' : mime?.includes('sheet') || mime?.includes('excel') ? 'table' : 'file');

/** Zona para subir documentos a una etapa: arrastrar y soltar o elegir; se suben de uno en uno con progreso. */
function StageUploader({ dossierId, stageId, onDone }: { dossierId: number; stageId: number | null; onDone: () => void }) {
  const [queue, setQueue] = useState<Upload[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const run = async (files: File[]) => {
    const items = files.map((f, i) => ({ key: `${Date.now()}-${i}`, name: f.name, size: f.size, pct: 0 }));
    setQueue((q) => [...q.filter((x) => !x.done), ...items]);
    for (let i = 0; i < files.length; i++) {
      const key = items[i].key;
      try {
        await admin.uploadWithProgress(`dossiers/${dossierId}/files`, files[i], stageId ? { stage_id: String(stageId) } : {}, (pct) =>
          setQueue((q) => q.map((x) => (x.key === key ? { ...x, pct } : x))));
        setQueue((q) => q.map((x) => (x.key === key ? { ...x, pct: 100, done: true } : x)));
      } catch (e) {
        setQueue((q) => q.map((x) => (x.key === key ? { ...x, error: errorText(e) } : x)));
      }
    }
    onDone();
  };
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) run(Array.from(e.dataTransfer.files)); };
  return (
    <div>
      <button type="button" onClick={() => input.current?.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}
        className={`flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed px-3 py-2.5 text-sm font-semibold transition ${over ? 'border-ut-red bg-ut-red-50 text-ut-red' : 'border-[#e3dbd3] text-muted hover:border-ut-red/50 hover:text-ut-red'}`}>
        <Icon name="upload" /> Subir documentos <span className="font-normal">(o arrástrelos aquí)</span>
      </button>
      <input ref={input} type="file" multiple className="sr-only" onChange={(e) => { if (e.target.files?.length) run(Array.from(e.target.files)); e.target.value = ''; }}
        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.csv,.txt,.jpg,.jpeg,.png,.webp" />
      {queue.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {queue.map((u) => (
            <li key={u.key} className="rounded-lg bg-warm px-3 py-2 text-xs">
              <div className="flex items-center gap-2"><span className="min-w-0 flex-1 truncate font-semibold text-ink">{u.name}</span><span className="text-muted">{fmtBytes(u.size)}</span>
                <span className={u.error ? 'font-bold text-ut-red' : u.done ? 'font-bold text-idead-teal-dark' : 'text-muted'}>{u.error ? 'Error' : u.done ? 'Listo' : `${u.pct}%`}</span></div>
              {!u.done && !u.error && <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-ut-red transition-[width]" style={{ width: `${u.pct}%` }} /></div>}
              {u.error && <p className="mt-0.5 text-ut-red">{u.error}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function DossierDetail() {
  const { section: slug = '', id = '' } = useParams();
  const { can } = useAuth();
  const nav = useNavigate();
  const { data: d, error, loading, reload } = useAsync(() => admin.get<Row>(`dossiers/${id}`), [id]);
  const [editing, setEditing] = useState(false);
  const [msg, setMsg] = useState<{ k: 'ok' | 'error'; t: string } | null>(null);
  const manage = can('dossiers.manage');
  if (loading && !d) return <Spinner />;
  if (error || !d) return <ErrorBox message={error ?? 'Expediente no encontrado.'} />;
  const s = d.section as Section;
  const stages = s.stages.filter((st) => st.is_active || (d.files as Row[]).some((f) => f.stage_id === st.id));
  const files = d.files as Row[];
  const byStage = (sid: number | null) => files.filter((f) => (f.stage_id ?? null) === sid);
  const loose = byStage(null).concat(files.filter((f) => f.stage_id && !stages.some((st) => st.id === f.stage_id)));
  const required = stages.filter((st) => !st.is_optional);
  const done = required.filter((st) => byStage(st.id).length > 0).length;
  const facts: [string | null, string | null][] = [
    [s.label_code, d.code], [s.label_type, d.type?.name], [s.label_counterpart, d.counterpart], ['Vigencia', d.year ? String(d.year) : null],
    [s.label_amount, d.amount ? fmtCurrency(Number(d.amount), false) : null], [s.label_start, d.start_date ? fmtDate(d.start_date) : null], [s.label_end, d.end_date ? fmtDate(d.end_date) : null],
  ];
  const remove = async () => {
    if (!confirm(`¿Eliminar este expediente y sus ${files.length} documentos? Esta acción no se puede deshacer.`)) return;
    try { await admin.del(`dossiers/${d.id}`); nav(`/expedientes/${slug}`); } catch (e) { setMsg({ k: 'error', t: errorText(e) }); }
  };
  const delFile = async (f: Row) => {
    if (!confirm(`¿Borrar el documento «${f.title}»?`)) return;
    try { await admin.del(`dossier-files/${f.id}`); reload(); } catch (e) { setMsg({ k: 'error', t: errorText(e) }); }
  };
  const moveFile = async (f: Row, stageId: string) => {
    try { await admin.put(`dossier-files/${f.id}`, { stage_id: stageId ? Number(stageId) : null }); reload(); } catch (e) { setMsg({ k: 'error', t: errorText(e) }); }
  };
  const fileRow = (f: Row) => (
    <li key={f.id} className="group flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-ivory">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ut-red-50 text-lg text-ut-red"><Icon name={fileIcon(f.mime)} /></span>
      <span className="min-w-0 flex-1">
        <a href={admin.url(`dossier-files/${f.id}/download`)} className="block truncate text-sm font-semibold text-ink hover:text-ut-red" title={f.name}>{f.title}</a>
        <span className="block truncate text-xs text-muted">{f.name} · {fmtBytes(f.size)} · {f.by ?? '—'} · {fmtDateTime(f.at)}</span>
      </span>
      <a href={admin.url(`dossier-files/${f.id}/download`)} className="rounded-lg p-1.5 text-lg text-muted hover:bg-white hover:text-ut-red" aria-label={`Descargar ${f.title}`} title="Descargar"><Icon name="download" /></a>
      {manage && (
        <>
          <select aria-label="Mover a otra etapa" title="Mover a otra etapa" value={f.stage_id ?? ''} onChange={(e) => moveFile(f, e.target.value)} className="hidden max-w-[9rem] rounded-lg border border-line bg-white px-1.5 py-1 text-xs group-hover:block group-focus-within:block">
            <option value="">Sin etapa</option>{stages.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
          </select>
          <button type="button" onClick={() => delFile(f)} className="rounded-lg p-1.5 text-lg text-muted hover:bg-white hover:text-ut-red" aria-label={`Borrar ${f.title}`} title="Borrar"><Icon name="trash" /></button>
        </>
      )}
    </li>
  );
  return (
    <div className="mx-auto max-w-[1400px]">
      <Link to={`/expedientes/${slug}`} className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-ut-red hover:underline"><Icon name="chevronLeft" /> {s.name}</Link>
      <section className="admin-card overflow-hidden">
        <div className="flex flex-wrap items-start gap-4 bg-gradient-to-r from-ut-red to-ut-red-dark p-5 text-white">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15 text-2xl"><Icon name={s.icon} /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[0.68rem] font-bold tracking-[0.14em] text-white/75 uppercase">{s.name}{d.code ? ` · ${d.code}` : ''}</p>
            <h1 className="text-lg leading-snug font-extrabold md:text-xl">{d.title}</h1>
          </div>
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-ink">{STATUS[d.status]?.[0] ?? d.status}</span>
          {manage && <span className="flex gap-2"><Button variant="light" onClick={() => setEditing(true)}><Icon name="edit" /> Editar datos</Button><Button variant="light" onClick={remove}><Icon name="trash" /></Button></span>}
        </div>
        <dl className="grid gap-x-6 gap-y-2 p-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {facts.filter(([l, v]) => l && v).map(([l, v]) => <div key={l}><dt className="text-xs text-muted">{l}</dt><dd className="font-semibold text-ink">{v}</dd></div>)}
          {required.length > 0 && <div><dt className="text-xs text-muted">Etapas con documentos</dt><dd className="mt-1"><Progress done={done} total={required.length} /></dd></div>}
          {d.notes && <div className="sm:col-span-2 lg:col-span-4"><dt className="text-xs text-muted">Observaciones</dt><dd className="whitespace-pre-line text-ink">{d.notes}</dd></div>}
        </dl>
      </section>
      {msg && <div className="mt-3"><Notice kind={msg.k}>{msg.t}</Notice></div>}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {stages.map((st, i) => {
          const list = byStage(st.id);
          return (
            <section key={st.id} className="admin-card flex flex-col p-4" aria-labelledby={`st-${st.id}`}>
              <div className="mb-2 flex items-start gap-3">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-extrabold ${list.length ? 'bg-idead-teal text-white' : 'bg-warm text-muted'}`}>{list.length ? <Icon name="check" /> : i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h2 id={`st-${st.id}`} className="font-extrabold text-ink">{st.name} {st.is_optional && <span className="ml-1 rounded-full bg-warm px-2 py-0.5 text-[0.65rem] font-bold text-muted">Si aplica</span>}</h2>
                  {st.description && <p className="text-xs text-muted">{st.description}</p>}
                </div>
                <span className="text-xs font-semibold text-muted">{list.length} {list.length === 1 ? 'documento' : 'documentos'}</span>
              </div>
              {list.length > 0 ? <ul className="mb-2 space-y-0.5">{list.map(fileRow)}</ul> : !manage && <p className="mb-2 text-sm text-muted">Sin documentos.</p>}
              {manage && <div className="mt-auto"><StageUploader dossierId={d.id} stageId={st.id} onDone={reload} /></div>}
            </section>
          );
        })}
        {(loose.length > 0 || stages.length === 0) && (
          <section className="admin-card p-4 lg:col-span-2">
            <h2 className="mb-2 font-extrabold text-ink">Otros documentos</h2>
            {loose.length > 0 && <ul className="mb-2 space-y-0.5">{loose.map(fileRow)}</ul>}
            {manage && <StageUploader dossierId={d.id} stageId={null} onDone={reload} />}
          </section>
        )}
      </div>
      {editing && <DossierForm section={s} item={d} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); reload(); setMsg({ k: 'ok', t: 'Datos guardados.' }); }} />}
    </div>
  );
}
