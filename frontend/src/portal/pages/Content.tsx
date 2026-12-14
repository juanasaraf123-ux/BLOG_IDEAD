import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { publicGet } from '../../shared/api';
import { fmtCurrency, fmtDate, fmtDateTime, fmtNumber, label } from '../../shared/format';
import { Icon } from '../../shared/icons';
import type { EventCard, NewsCard, Paginated } from '../../shared/types';
import { Badge, DemoBadge, ErrorBox, Pending, SectionTitle, Spinner, useAsync, useDocumentTitle } from '../../shared/ui';
import { DataTable } from '../../shared/DataTable';
import { PageShell } from '../components/Layout';
import { PageHero } from '../components/PageHero';
import { IdeadAvatar, NewsPost, PhotoCarousel } from '../components/Social';
import { ProgressBars, TrendChart } from '../components/Charts';
import { PROJECT_STATUS_TONE } from '../components/Widgets';
import { useFilterOptions } from '../components/Filters';
import NotFound from './NotFound';

type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

function Pager({ page, last, onPage }: { page: number; last: number; onPage: (p: number) => void }) {
  if (last <= 1) return null;
  return (
    <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Paginación">
      <button disabled={page <= 1} onClick={() => onPage(page - 1)} className="rounded-lg border border-line px-4 py-2 font-semibold disabled:opacity-40">Anterior</button>
      <span>Página {page} de {last}</span>
      <button disabled={page >= last} onClick={() => onPage(page + 1)} className="rounded-lg border border-line px-4 py-2 font-semibold disabled:opacity-40">Siguiente</button>
    </nav>
  );
}

// ------------------------------------------------------------------ Programas

const LEVEL_STYLE: Record<string, { bar: string; icon: string; soft: string }> = {
  'Profesional universitario': { bar: 'from-ut-red to-ut-red-dark', icon: 'graduation', soft: 'bg-ut-red-50 text-ut-red-dark' },
  'Tecnológico': { bar: 'from-[#20a99c] to-[#13786f]', icon: 'settings', soft: 'bg-[#e8f3f0] text-[#13786f]' },
  'Técnico profesional': { bar: 'from-[#e0a019] to-[#a8740a]', icon: 'settings', soft: 'bg-amber-50 text-amber-900' },
  'Especialización': { bar: 'from-[#2869b2] to-[#1d4f88]', icon: 'book', soft: 'bg-[#e9f0f9] text-[#1d4f88]' },
  'Maestría': { bar: 'from-[#8a5cc8] to-[#5b3a8c]', icon: 'flask', soft: 'bg-[#f3ecfb] text-[#5b3a8c]' },
  'Doctorado': { bar: 'from-ink to-black', icon: 'flask', soft: 'bg-surface text-ink' },
};
const levelStyle = (l?: string | null) => LEVEL_STYLE[l ?? ''] ?? { bar: 'from-ut-red to-ut-red-dark', icon: 'graduation', soft: 'bg-ut-red-50 text-ut-red-dark' };
const heroChip = (active: boolean) => `rounded-full px-4 py-1.5 text-sm font-semibold transition ${active ? 'bg-white text-ut-red shadow-md' : 'bg-white/12 text-white ring-1 ring-white/30 hover:bg-white/20'}`;
const cardCls = 'group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-[0_10px_28px_-20px_rgb(120_20_30/0.55)] transition hover:-translate-y-1 hover:shadow-[0_22px_40px_-20px_rgb(120_20_30/0.6)]';

export function Programs() {
  useDocumentTitle('Oferta académica');
  const opts = useFilterOptions();
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') ?? '';
  const [level, setLevel] = useState('');
  const [q, setQ] = useState('');
  const set = (k: string, v: string) => { const p = new URLSearchParams(params); if (v) p.set(k, v); else p.delete(k); setParams(p, { replace: true }); };
  const { data, error, loading } = useAsync(() => publicGet<Any[]>('programs', { cat }), [cat]);
  const all = data ?? [];
  const levels = [...new Set(all.map((p) => p.level ?? 'Otros'))];
  const rows = all.filter((p) => (!level || (p.level ?? 'Otros') === level) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));
  const groups = [...new Set(rows.map((p) => p.level ?? 'Otros'))];
  return (
    <div>
      <PageHero title="Oferta académica" icon="graduation" crumb="Programas" intro="Programas a distancia de pregrado y posgrado del IDEAD, cerca de ti en los Centros de Atención Tutorial."
        stats={data ? [[String(all.length), 'programas'], [String(levels.length), 'niveles']] : undefined}>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex min-w-[16rem] flex-1 items-center gap-2 rounded-full bg-white px-4 text-ink shadow-lg sm:max-w-sm">
            <Icon name="search" className="text-muted" /><span className="sr-only">Buscar programa</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="¿Qué quieres estudiar?" className="w-full bg-transparent py-2.5 text-sm focus:outline-none" />
          </label>
          <label className="flex items-center gap-2 rounded-full bg-white/12 px-3 ring-1 ring-white/30">
            <Icon name="building" /><span className="sr-only">CAT</span>
            <select value={cat} onChange={(e) => set('cat', e.target.value)} className="bg-transparent py-2 text-sm font-semibold text-white focus:outline-none [&>option]:text-ink">
              <option value="">Todos los CAT</option>{opts.data?.cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setLevel('')} aria-pressed={!level} className={heroChip(!level)}>Todos</button>
          {levels.map((l) => <button key={l} type="button" onClick={() => setLevel(l)} aria-pressed={level === l} className={heroChip(level === l)}>{l}</button>)}
        </div>
      </PageHero>
      <div className="mx-auto max-w-[1500px] px-4 py-5 lg:px-8">
        {loading && <Spinner />}
        {error && <ErrorBox message={error} />}
        {!loading && rows.length === 0 && <Pending text="No hay programas con estos filtros." />}
        <div className="space-y-8">
          {groups.map((g) => {
            const st = levelStyle(g);
            const list = rows.filter((p) => (p.level ?? 'Otros') === g);
            return (
              <section key={g} aria-labelledby={`nivel-${g}`}>
                <h2 id={`nivel-${g}`} className="mb-3 flex items-center gap-3 text-lg font-extrabold text-ink">
                  <span className={`grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br text-base text-white shadow-md ${st.bar}`}><Icon name={st.icon} /></span>
                  {g}<span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${st.soft}`}>{list.length}</span>
                  <span className="h-px flex-1 bg-line" aria-hidden />
                </h2>
                <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {list.map((p) => (
                    <li key={p.slug}>
                      <Link to={`/programas/${p.slug}`} className={cardCls}>
                        <div className={`relative overflow-hidden bg-gradient-to-br ${st.bar} ${p.cover_url ? 'h-32' : 'h-20'}`}>
                          {p.cover_url && <img src={p.cover_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
                          <span className="absolute -top-10 -right-8 h-32 w-32 rounded-full border-[16px] border-white/15" aria-hidden />
                          <span className="absolute -bottom-12 left-8 h-28 w-28 rounded-full bg-white/10" aria-hidden />
                          <Icon name={st.icon} className="absolute right-5 bottom-3 text-6xl text-white/25 transition group-hover:scale-110" />
                          <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-ink capitalize shadow">{p.modality}</span>
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <p className="leading-snug font-extrabold text-ink group-hover:text-ut-red">{p.name}</p>
                          <ul className="mt-3 grid grid-cols-2 gap-2 text-xs">
                            <li className="rounded-xl bg-surface px-3 py-2"><span className="block text-muted">Duración</span><span className="font-bold text-ink">{p.duration_semesters ? `${p.duration_semesters} semestres` : 'Por confirmar'}</span></li>
                            <li className="rounded-xl bg-surface px-3 py-2"><span className="block text-muted">SNIES</span><span className="font-bold text-ink">{p.snies_code ?? 'Por confirmar'}</span></li>
                          </ul>
                          <p className="mt-auto flex items-center justify-between pt-3 text-sm">
                            <span className="text-muted">{p.cats_count ? `En ${p.cats_count} CAT` : p.credits ? `${p.credits} créditos` : ''}</span>
                            <span className="inline-flex items-center gap-1 font-bold text-ut-red">Conocer <Icon name="arrowRight" className="transition group-hover:translate-x-1" /></span>
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ProgramDetail() {
  const { slug } = useParams();
  const { data: p, error, loading, status } = useAsync(() => publicGet<Any>(`programs/${slug}`), [slug]);
  useDocumentTitle(p?.name ?? 'Programa');
  if (status === 404) return <NotFound />;
  return (
    <PageShell title={p?.name ?? '…'} crumbs={[{ to: '/programas', label: 'Programas' }]} intro={p && <span className="flex flex-wrap gap-2">{p.level?.name} <Badge tone={p.status === 'activo' ? 'green' : 'amber'}>{label(p.status)}</Badge>{p.is_demo && <DemoBadge />}</span>}>
      {loading && <Spinner />}
      {error && <ErrorBox message={error} />}
      {p && (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div>
            {p.description ? <div className="prose-idead" dangerouslySetInnerHTML={{ __html: p.description }} /> : <Pending />}
            <SectionTitle>CAT donde se ofrece</SectionTitle>
            {p.offerings.length === 0 ? <Pending /> : (
              <DataTable rows={p.offerings} caption="Oferta del programa por CAT" csvName={`oferta_${p.slug}`} columns={[
                { key: 'period', label: 'Período' },
                { key: 'cat', label: 'CAT', render: (r: Any) => <Link to={`/cat/${r.cat_slug}`} className="text-ut-red hover:underline">{r.cat}</Link> },
                { key: 'department', label: 'Departamento' },
                { key: 'admits_new', label: 'Admisión', value: (r: Any) => (r.admits_new ? 'Recibe estudiantes nuevos' : 'Solo cohortes en curso') },
                { key: 'approved_quota', label: 'Cupos', align: 'right' },
              ]} />
            )}
          </div>
          <aside className="h-fit rounded-2xl border border-line bg-surface/60 p-5">
            <dl className="space-y-3 text-sm">
              <div><dt className="font-bold">Código SNIES</dt><dd>{p.snies_code ?? 'Pendiente'}</dd></div>
              <div><dt className="font-bold">Modalidad</dt><dd className="capitalize">{p.modality}</dd></div>
              <div><dt className="font-bold">Duración</dt><dd>{p.duration_semesters ? `${p.duration_semesters} semestres` : 'Pendiente'}</dd></div>
              <div><dt className="font-bold">Créditos</dt><dd>{p.credits ?? 'Pendiente'}</dd></div>
              <div><dt className="font-bold">Registro calificado vigente hasta</dt><dd>{p.qualified_registry_until ? fmtDate(p.qualified_registry_until) : 'Pendiente'}</dd></div>
              <div><dt className="font-bold">Acreditación de alta calidad</dt><dd>{p.accreditation_until ? `Hasta ${fmtDate(p.accreditation_until)}` : 'No registra'}</dd></div>
            </dl>
          </aside>
        </div>
      )}
    </PageShell>
  );
}

// ------------------------------------------------------------------ Noticias

const STORY_ICON: Record<string, string> = { institucional: 'building', academica: 'graduation', investigacion: 'flask', bienestar: 'heart', territorio: 'pin', eventos: 'calendar' };

export function NewsList() {
  useDocumentTitle('Noticias');
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') ?? 1);
  const category = params.get('category') ?? '';
  const cats = useAsync(() => publicGet<{ slug: string; name: string }[]>('news-categories'), []);
  const { data, error, loading } = useAsync(() => publicGet<Paginated<NewsCard>>('news', { page, category }), [page, category]);
  const set = (k: string, v: string) => { const p = new URLSearchParams(params); if (v) p.set(k, v); else p.delete(k); if (k !== 'page') p.delete('page'); setParams(p); };
  const posts = data?.data ?? [];
  const story = (slug: string, name: string, icon: string) => (
    <li key={slug || 'todas'}>
      <button type="button" onClick={() => set('category', slug)} aria-pressed={category === slug} className="group flex w-20 flex-col items-center gap-1.5">
        <span className={`grid h-[4.25rem] w-[4.25rem] place-items-center rounded-full p-[3px] transition ${category === slug ? 'bg-gradient-to-tr from-[#f5a623] via-ut-red to-[#8e1fb0]' : 'bg-line group-hover:bg-ut-red/40'}`}>
          <span className="grid h-full w-full place-items-center rounded-full border-[3px] border-white bg-gradient-to-br from-ut-red-50 to-white text-2xl text-ut-red"><Icon name={icon} /></span>
        </span>
        <span className={`w-full truncate text-center text-xs ${category === slug ? 'font-bold text-ink' : 'text-muted'}`}>{name}</span>
      </button>
    </li>
  );
  return (
    <div>
      <PageHero title="Noticias" icon="book" crumb="Noticias" intro="El día a día del IDEAD y sus Centros de Atención Tutorial, en fotos." stats={data ? [[String(data.total), 'publicaciones']] : undefined} />
      <div className="mx-auto max-w-[1100px] px-4 py-6 lg:px-8">
        {/* Historias: categorías */}
        <ul className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:none]" aria-label="Categorías">
          {story('', 'Todas', 'home')}
          {cats.data?.map((c) => story(c.slug, c.name, STORY_ICON[c.slug] ?? 'book'))}
        </ul>
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] lg:justify-center">
          <div className="space-y-8">
            {loading && <Spinner />}
            {error && <ErrorBox message={error} />}
            {!loading && posts.length === 0 && <Pending text="No hay noticias publicadas en esta categoría." />}
            {posts.map((n) => <div key={n.slug} id={`post-${n.slug}`} className="scroll-mt-28"><NewsPost n={n} /></div>)}
            {data && <Pager page={data.current_page} last={data.last_page} onPage={(p) => set('page', String(p))} />}
          </div>
          {posts.length > 0 && (
            <aside className="hidden lg:block">
              <div className="sticky top-28 rounded-[1.5rem] border border-line bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3"><IdeadAvatar size="h-14 w-14" />
                  <div className="leading-tight"><p className="font-extrabold text-ink">idead.ut</p><p className="text-xs text-muted">Instituto de Educación a Distancia · Universidad del Tolima</p></div>
                </div>
                <p className="mt-4 mb-2 text-xs font-bold tracking-wide text-muted uppercase">Publicaciones recientes</p>
                <ul className="grid grid-cols-3 gap-1">
                  {posts.slice(0, 9).map((n) => (
                    <li key={n.slug}><a href={`#post-${n.slug}`} onClick={(e) => { e.preventDefault(); document.getElementById(`post-${n.slug}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} title={n.title} className="block aspect-square overflow-hidden rounded-md bg-ut-red-50">
                      {(n.images?.[0] ?? n.image_url) ? <img src={n.images?.[0] ?? n.image_url!} alt="" loading="lazy" className="h-full w-full object-cover transition hover:scale-105" /> : <span className="grid h-full place-items-center text-ut-red"><Icon name="book" /></span>}
                    </a></li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}

export function NewsDetail() {
  const { slug } = useParams();
  const { data: n, error, loading, status } = useAsync(() => publicGet<Any>(`news/${slug}`), [slug]);
  useDocumentTitle(n?.title ?? 'Noticia');
  if (status === 404) return <NotFound />;
  return (
    <PageShell title={n?.title ?? '…'} crumbs={[{ to: '/noticias', label: 'Noticias' }]} intro={n && <span>{n.category} · {fmtDate(n.date)} {n.is_demo && <DemoBadge />}</span>}>
      {loading && <Spinner />}
      {error && <ErrorBox message={error} />}
      {n && (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <article>
            {(n.images?.length || n.image_url) && <div className="mb-6 overflow-hidden rounded-2xl"><PhotoCarousel images={n.images?.length ? n.images : [n.image_url]} alt={n.title} aspect="aspect-video" /></div>}
            {n.summary && <p className="mb-4 text-xl text-ink">{n.summary}</p>}
            <div className="prose-idead" dangerouslySetInnerHTML={{ __html: n.body ?? '' }} />
          </article>
          {n.related.length > 0 && (
            <aside><h2 className="mb-3 font-extrabold text-ut-red">Relacionadas</h2>
              <ul className="space-y-3">{n.related.map((r: NewsCard) => <li key={r.slug}><Link to={`/noticias/${r.slug}`} className="font-semibold hover:text-ut-red">{r.title}</Link><p className="text-xs text-muted">{fmtDate(r.date)}</p></li>)}</ul>
            </aside>
          )}
        </div>
      )}
    </PageShell>
  );
}

// ------------------------------------------------------------------ Actividades

const CATEGORY_STYLE: Record<string, { chip: string; bar: string; icon: string }> = {
  'académica': { chip: 'bg-ut-red-50 text-ut-red-dark', bar: 'from-ut-red to-ut-red-dark', icon: 'graduation' },
  cultural: { chip: 'bg-[#e8f3f0] text-[#13786f]', bar: 'from-[#20a99c] to-[#13786f]', icon: 'heart' },
  deportiva: { chip: 'bg-[#e9f0f9] text-[#1d4f88]', bar: 'from-[#2869b2] to-[#1d4f88]', icon: 'people' },
  institucional: { chip: 'bg-amber-50 text-amber-900', bar: 'from-[#e0a019] to-[#a8740a]', icon: 'building' },
  bienestar: { chip: 'bg-[#f3ecfb] text-[#5b3a8c]', bar: 'from-[#8a5cc8] to-[#5b3a8c]', icon: 'heart' },
  investigación: { chip: 'bg-[#e9f0f9] text-[#1d4f88]', bar: 'from-[#2869b2] to-[#1d4f88]', icon: 'flask' },
};
const catStyle = (c?: string | null) => CATEGORY_STYLE[(c ?? '').toLowerCase()] ?? { chip: 'bg-surface text-ink', bar: 'from-ut-red to-ut-red-dark', icon: 'calendar' };
const monthKey = (iso: string) => iso.slice(0, 7);
const monthName = (key: string) => new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(new Date(`${key}-01T12:00`));
const hour = (iso: string) => new Date(iso).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const daysUntil = (iso: string) => Math.ceil((new Date(iso).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000);
const timeRange = (e: EventCard) => `${hour(e.starts_at)}${e.ends_at ? (e.ends_at.slice(0, 10) === e.starts_at.slice(0, 10) ? ` – ${hour(e.ends_at)}` : ` – ${fmtDate(e.ends_at)}`) : ''}`;

/** Calendario del mes: los días con actividad se marcan con el color de su categoría; al tocar uno se va a la actividad. */
function MiniCalendar({ events, month, onMonth }: { events: EventCard[]; month: string; onMonth: (m: string) => void }) {
  const [y, m] = month.split('-').map(Number);
  const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const days = new Date(y, m, 0).getDate();
  const byDay = new Map<number, EventCard[]>();
  events.filter((e) => monthKey(e.starts_at) === month).forEach((e) => { const d = new Date(e.starts_at).getDate(); byDay.set(d, [...(byDay.get(d) ?? []), e]); });
  const shift = (n: number) => { const d = new Date(y, m - 1 + n, 1); onMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`); };
  const today = new Date();
  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-[0_14px_34px_-20px_rgb(120_20_30/0.5)]">
      <div className="relative flex items-center overflow-hidden bg-gradient-to-r from-ut-red to-ut-red-dark px-3 py-4 text-white">
        <span className="absolute -top-8 -right-6 h-24 w-24 rounded-full bg-white/10" aria-hidden />
        <button type="button" onClick={() => shift(-1)} aria-label="Mes anterior" className="relative grid h-9 w-9 place-items-center rounded-full hover:bg-white/15"><Icon name="chevronLeft" /></button>
        <p className="relative flex-1 text-center text-lg font-extrabold first-letter:uppercase">{monthName(month)}</p>
        <button type="button" onClick={() => shift(1)} aria-label="Mes siguiente" className="relative grid h-9 w-9 place-items-center rounded-full hover:bg-white/15"><Icon name="chevronRight" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 p-3 text-center text-sm">
        {WEEKDAYS.map((w, i) => <span key={i} className="py-1 text-xs font-bold text-muted">{w}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: days }, (_, i) => i + 1).map((d) => {
          const evs = byDay.get(d);
          const isToday = d === today.getDate() && m === today.getMonth() + 1 && y === today.getFullYear();
          return evs ? (
            <a key={d} href={`#ev-${evs[0].slug}`} title={evs.map((e) => e.title).join(' · ')}
              className={`relative grid aspect-square place-items-center rounded-xl bg-gradient-to-br font-bold text-white shadow-md transition hover:scale-110 ${catStyle(evs[0].category).bar}`}>
              {d}{evs.length > 1 && <span className="absolute -top-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-white text-[0.6rem] text-ink shadow">{evs.length}</span>}
            </a>
          ) : <span key={d} className={`grid aspect-square place-items-center rounded-xl ${isToday ? 'font-bold text-ut-red ring-2 ring-ut-red/40' : 'text-ink/75'}`}>{d}</span>;
        })}
      </div>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 border-t border-line px-4 py-3 text-xs text-muted">
        {[...new Set(events.map((e) => e.category).filter(Boolean))].map((c) => (
          <li key={c} className="flex items-center gap-1.5 capitalize"><span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-br ${catStyle(c).bar}`} />{c}</li>
        ))}
      </ul>
    </div>
  );
}

export function Events() {
  useDocumentTitle('Actividades');
  const [when, setWhen] = useState<'upcoming' | 'past'>('upcoming');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [month, setMonth] = useState<string | null>(null);
  const { data, error, loading } = useAsync(() => publicGet<Paginated<EventCard>>('events', { when: when === 'past' ? 'past' : undefined, category: category || undefined, page }), [when, category, page]);
  const all = useAsync(() => publicGet<Paginated<EventCard>>('events', { when: when === 'past' ? 'past' : undefined }), [when]);
  const categories = [...new Set((all.data?.data ?? []).map((e) => e.category).filter(Boolean))] as string[];
  const events = data?.data ?? [];
  const featured = when === 'upcoming' && page === 1 ? events[0] : undefined;
  const rest = featured ? events.slice(1) : events;
  const months = [...new Set(rest.map((e) => monthKey(e.starts_at)))];
  const calMonth = month ?? (events[0] ? monthKey(events[0].starts_at) : monthKey(new Date().toISOString()));
  const chip = (active: boolean) => `rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition ${active ? 'bg-white text-ut-red shadow-md' : 'bg-white/12 text-white ring-1 ring-white/30 hover:bg-white/20'}`;
  return (
    <div>
      <PageHero title="Actividades" icon="calendar" crumb="Actividades" intro="Agenda académica, cultural, deportiva e institucional del IDEAD y sus CAT."
        stats={all.data ? [[String(all.data.total), when === 'upcoming' ? 'próximas' : 'realizadas']] : undefined}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-2 flex rounded-full bg-black/15 p-1" role="tablist" aria-label="Período">
            {(['upcoming', 'past'] as const).map((w) => (
              <button key={w} role="tab" type="button" aria-selected={when === w} onClick={() => { setWhen(w); setPage(1); setMonth(null); setCategory(''); }}
                className={`rounded-full px-5 py-1.5 text-sm font-bold transition ${when === w ? 'bg-white text-ut-red shadow' : 'text-white/90 hover:text-white'}`}>{w === 'upcoming' ? 'Próximas' : 'Realizadas'}</button>
            ))}
          </div>
          {categories.length > 1 && ['', ...categories].map((c) => (
            <button key={c || 'todas'} type="button" aria-pressed={category === c} onClick={() => { setCategory(c); setPage(1); setMonth(null); }} className={chip(category === c)}>{c || 'Todas'}</button>
          ))}
        </div>
      </PageHero>

      <div className="mx-auto max-w-[1500px] px-4 py-5 lg:px-8">
        {loading && <Spinner />}
        {error && <ErrorBox message={error} />}
        {!loading && events.length === 0 && <Pending text={when === 'upcoming' ? 'No hay actividades programadas por ahora.' : 'No hay actividades realizadas registradas.'} />}
        {events.length > 0 && (
          <div className="grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
            <aside className="lg:sticky lg:top-28 lg:self-start"><MiniCalendar events={events} month={calMonth} onMonth={setMonth} /></aside>
            <div>
              {featured && (() => {
                const d = new Date(featured.starts_at); const n = daysUntil(featured.starts_at); const st = catStyle(featured.category);
                return (
                  <Link id={`ev-${featured.slug}`} to={`/actividades/${featured.slug}`} className={`group relative mb-6 block scroll-mt-28 overflow-hidden rounded-[1.5rem] bg-gradient-to-br p-5 text-white shadow-[0_24px_48px_-24px_rgb(120_20_30/0.8)] ${st.bar}`}>
                    <span className="absolute -top-16 -right-10 h-56 w-56 rounded-full border-[26px] border-white/10" aria-hidden />
                    <Icon name={st.icon} className="absolute right-8 bottom-6 text-[7rem] text-white/10" aria-hidden />
                    <p className="relative text-xs font-bold tracking-[0.18em] text-white/80 uppercase">Próxima actividad</p>
                    <div className="relative mt-3 flex flex-wrap items-center gap-6">
                      <time dateTime={featured.starts_at} className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-white text-center leading-none text-ink shadow-xl">
                        <span><span className="block text-xs font-bold text-muted uppercase">{d.toLocaleDateString('es-CO', { weekday: 'long' })}</span>
                          <span className="block text-4xl font-extrabold text-ut-red">{d.getDate()}</span>
                          <span className="block text-sm font-bold uppercase">{d.toLocaleDateString('es-CO', { month: 'long' })}</span></span>
                      </time>
                      <div className="min-w-0 flex-1">
                        {featured.category && <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold capitalize ring-1 ring-white/30">{featured.category}</span>}
                        <h2 className="mt-1 text-xl leading-tight font-extrabold md:text-2xl">{featured.title}</h2>
                        <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/90">
                          <span className="inline-flex items-center gap-1.5"><Icon name="clock" />{timeRange(featured)}</span>
                          {featured.location && <span className="inline-flex items-center gap-1.5"><Icon name="pin" />{featured.location}</span>}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white/15 px-5 py-3 text-center ring-1 ring-white/25 backdrop-blur">
                        <span className="block text-3xl leading-none font-extrabold">{n <= 0 ? '¡Hoy!' : n}</span>
                        {n > 0 && <span className="text-xs text-white/85">{n === 1 ? 'día' : 'días'} para el evento</span>}
                      </div>
                    </div>
                  </Link>
                );
              })()}
              <div className="space-y-6">
                {months.map((mk) => (
                  <section key={mk} aria-labelledby={`m-${mk}`}>
                    <h2 id={`m-${mk}`} className="mb-3 flex items-center gap-3 font-extrabold text-ink first-letter:uppercase">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-ut-red-50 text-ut-red"><Icon name="calendar" /></span>{monthName(mk)}
                      <span className="h-px flex-1 bg-line" aria-hidden />
                    </h2>
                    <ol className="relative space-y-3 border-l-2 border-dashed border-ut-red/25 pl-6 sm:ml-4">
                      {rest.filter((e) => monthKey(e.starts_at) === mk).map((e) => {
                        const d = new Date(e.starts_at); const st = catStyle(e.category);
                        return (
                          <li key={e.slug} id={`ev-${e.slug}`} className="relative scroll-mt-28">
                            <span className={`absolute top-6 -left-[2.05rem] h-4 w-4 rounded-full bg-gradient-to-br ring-4 ring-white ${st.bar}`} aria-hidden />
                            <Link to={`/actividades/${e.slug}`} className="group flex items-stretch overflow-hidden rounded-[1.25rem] border border-line bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl">
                              <time dateTime={e.starts_at} className={`flex w-24 shrink-0 flex-col items-center justify-center bg-gradient-to-b py-4 text-white ${st.bar}`}>
                                <span className="text-xs font-semibold uppercase opacity-85">{d.toLocaleDateString('es-CO', { weekday: 'short' }).replace('.', '')}</span>
                                <span className="text-3xl leading-none font-extrabold">{d.getDate()}</span>
                                <span className="text-xs font-bold uppercase">{d.toLocaleDateString('es-CO', { month: 'short' }).replace('.', '')}</span>
                              </time>
                              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-3">
                                {e.category && <span className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${st.chip}`}>{e.category}</span>}
                                <h3 className="leading-snug font-bold text-ink group-hover:text-ut-red">{e.title}</h3>
                                <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                                  <span className="inline-flex items-center gap-1.5"><Icon name="clock" className="text-ut-red" />{timeRange(e)}</span>
                                  {e.location && <span className="inline-flex items-center gap-1.5"><Icon name="pin" className="text-ut-red" />{e.location}</span>}
                                </p>
                              </div>
                              <span className="hidden items-center pr-5 text-2xl text-line transition group-hover:translate-x-1 group-hover:text-ut-red sm:flex"><Icon name="arrowRight" /></span>
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                  </section>
                ))}
              </div>
              {data && <Pager page={data.current_page} last={data.last_page} onPage={(p) => { setPage(p); setMonth(null); }} />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function EventDetail() {
  const { slug } = useParams();
  const { data: e, error, loading, status } = useAsync(() => publicGet<Any>(`events/${slug}`), [slug]);
  useDocumentTitle(e?.title ?? 'Actividad');
  if (status === 404) return <NotFound />;
  return (
    <PageShell title={e?.title ?? '…'} crumbs={[{ to: '/actividades', label: 'Actividades' }]}>
      {loading && <Spinner />}
      {error && <ErrorBox message={error} />}
      {e && (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <article>
            {e.image_url && <img src={e.image_url} alt={e.title} className="mb-6 w-full rounded-xl" />}
            <div className="prose-idead" dangerouslySetInnerHTML={{ __html: e.body ?? `<p>${e.summary ?? ''}</p>` }} />
          </article>
          <aside className="h-fit space-y-3 rounded-2xl border border-line bg-surface/60 p-5 text-sm">
            {e.is_demo && <DemoBadge />}
            <p className="flex gap-2"><Icon name="calendar" className="mt-0.5 text-ut-red" /><span><strong>Inicio:</strong> {fmtDateTime(e.starts_at)}{e.ends_at && <><br /><strong>Fin:</strong> {fmtDateTime(e.ends_at)}</>}</span></p>
            {e.location && <p className="flex gap-2"><Icon name="pin" className="mt-0.5 text-ut-red" />{e.location}</p>}
            {e.cat_slug && <p><Link to={`/cat/${e.cat_slug}`} className="font-semibold text-ut-red hover:underline">Ver ficha del {e.cat}</Link></p>}
            <p><Badge>{e.category}</Badge></p>
          </aside>
        </div>
      )}
    </PageShell>
  );
}

// ------------------------------------------------------------------ Multimedia

export function Multimedia() {
  useDocumentTitle('Multimedia');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<Any | null>(null);
  const { data, error, loading } = useAsync(() => publicGet<Paginated<Any> & { albums: string[] }>('media', { type, page }), [type, page]);
  const embed = (url: string) => {
    const yt = url.match(/(?:v=|youtu\.be\/)([\w-]{6,})/);
    if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
    const vm = url.match(/vimeo\.com\/(\d+)/);
    return vm ? `https://player.vimeo.com/video/${vm[1]}` : null;
  };
  return (
    <PageShell title="Multimedia" intro="Fotografías autorizadas y videos institucionales.">
      <div className="mb-6 flex gap-2">
        {[['', 'Todo'], ['foto', 'Fotografías'], ['video', 'Videos']].map(([v, l]) => <button key={v} aria-pressed={type === v} onClick={() => { setType(v); setPage(1); }} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${type === v ? 'bg-ut-red text-white' : 'border border-line'}`}>{l}</button>)}
      </div>
      {loading && <Spinner />}
      {error && <ErrorBox message={error} />}
      {data && data.data.length === 0 && <Pending text="Aún no hay material multimedia publicado." />}
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {data?.data.map((m) => (
          <li key={m.id}>
            <button onClick={() => setOpen(m)} className="group block w-full overflow-hidden rounded-xl border border-line text-left">
              {m.type === 'foto' && m.url ? <img src={m.url} alt={m.title} loading="lazy" className="aspect-video w-full object-cover transition group-hover:scale-105" />
                : <div className="grid aspect-video place-items-center bg-ink text-4xl text-white"><Icon name="video" /></div>}
              <p className="p-2 text-sm font-semibold">{m.title} {m.is_demo && <DemoBadge />}</p>
            </button>
          </li>
        ))}
      </ul>
      {data && <Pager page={data.current_page} last={data.last_page} onPage={setPage} />}
      {open && (
        <div role="dialog" aria-modal="true" aria-label={open.title} className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4" onClick={() => setOpen(null)} onKeyDown={(e) => e.key === 'Escape' && setOpen(null)}>
          <div className="w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <button autoFocus onClick={() => setOpen(null)} className="mb-2 ml-auto flex items-center gap-1 text-white"><Icon name="close" /> Cerrar</button>
            {open.type === 'foto' ? <img src={open.url} alt={open.title} className="max-h-[75vh] w-full rounded-lg object-contain" />
              : embed(open.video_url) ? <iframe title={open.title} src={embed(open.video_url)!} className="aspect-video w-full rounded-lg" allowFullScreen /> : <a href={open.video_url} className="text-white underline">Abrir video</a>}
            <p className="mt-2 text-white">{open.title}{open.description ? ` — ${open.description}` : ''}</p>
          </div>
        </div>
      )}
    </PageShell>
  );
}

// ------------------------------------------------------------------ Proyectos

const LINE_STYLE: Record<string, { bar: string; icon: string }> = {
  infraestructura: { bar: 'from-ut-red to-ut-red-dark', icon: 'building' }, equipos: { bar: 'from-[#2869b2] to-[#1d4f88]', icon: 'settings' },
  tecnologia: { bar: 'from-[#20a99c] to-[#13786f]', icon: 'globe' }, academia: { bar: 'from-[#8a5cc8] to-[#5b3a8c]', icon: 'graduation' },
  bienestar: { bar: 'from-[#e0a019] to-[#a8740a]', icon: 'heart' }, investigacion: { bar: 'from-[#2869b2] to-[#1d4f88]', icon: 'flask' },
};
const lineStyle = (l?: string | null) => LINE_STYLE[l ?? ''] ?? { bar: 'from-ut-red to-ut-red-dark', icon: 'project' };
const STATUS_ORDER = ['radicado', 'aprobado', 'en_ejecucion', 'finalizado', 'suspendido'];

export function Projects() {
  useDocumentTitle('Proyectos');
  const [status, setStatus] = useState('');
  const { data, error, loading } = useAsync(() => publicGet<Any[]>('projects', {}), []);
  const all = data ?? [];
  const list = all.filter((p) => !status || p.status === status);
  const counts = all.reduce<Record<string, number>>((m, p) => ((m[p.status] = (m[p.status] ?? 0) + 1), m), {});
  return (
    <div>
      <PageHero title="Proyectos" icon="project" crumb="Proyectos" intro="Proyectos de inversión y gestión del IDEAD: qué se hace, dónde, cuánto se invierte y cómo avanza."
        stats={data ? [[String(all.length), 'proyectos'], [String(counts.en_ejecucion ?? 0), 'en ejecución']] : undefined}>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setStatus('')} aria-pressed={!status} className={heroChip(!status)}>Todos</button>
          {STATUS_ORDER.filter((s) => counts[s]).map((s) => <button key={s} type="button" onClick={() => setStatus(s)} aria-pressed={status === s} className={heroChip(status === s)}>{label(s)} · {counts[s]}</button>)}
        </div>
      </PageHero>
      <div className="mx-auto max-w-[1500px] px-4 py-5 lg:px-8">
        {loading && <Spinner />}
        {error && <ErrorBox message={error} />}
        {!loading && list.length === 0 && <Pending text="No hay proyectos publicados con estos filtros." />}
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const st = lineStyle(p.investment_line); const pct = Math.max(0, Math.min(100, Number(p.progress_pct ?? 0)));
            return (
              <li key={p.slug}>
                <Link to={`/proyectos/${p.slug}`} className={cardCls}>
                  <div className={`relative overflow-hidden bg-gradient-to-br ${st.bar} ${p.cover_url ? 'h-36' : 'h-28'}`}>
                    {p.cover_url && <img src={p.cover_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
                    <span className="absolute -top-10 -right-8 h-36 w-36 rounded-full border-[18px] border-white/15" aria-hidden />
                    <Icon name={st.icon} className="absolute right-5 bottom-3 text-7xl text-white/25 transition group-hover:scale-110" />
                    <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                      <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-ink shadow">{label(p.status)}</span>
                      <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/30">{label(p.investment_line)}</span>
                    </div>
                    <div className="absolute bottom-3 left-4 grid h-14 w-14 place-items-center rounded-full shadow-lg" style={{ background: `conic-gradient(#ffffff ${pct * 3.6}deg, rgb(255 255 255 / 0.25) 0)` }} role="img" aria-label={`Avance ${pct} %`}>
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-xs font-extrabold text-ink">{pct}%</span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="leading-snug font-extrabold text-ink group-hover:text-ut-red">{p.name}</h2>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><Icon name="pin" className="shrink-0 text-ut-red" />{p.location}</p>
                    <ul className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <li className="rounded-xl bg-surface px-3 py-2"><span className="block text-muted">Inversión</span><span className="font-bold text-ink">{fmtCurrency(p.approved_amount)}</span></li>
                      <li className="rounded-xl bg-surface px-3 py-2"><span className="block text-muted">Beneficiarios</span><span className="font-bold text-ink">{p.beneficiaries_count ? fmtNumber(p.beneficiaries_count, 0) : 'Por confirmar'}</span></li>
                    </ul>
                    <p className="mt-auto flex items-center justify-between pt-3 text-sm">
                      <span className="text-muted">{p.end_date ? `Hasta ${fmtDate(p.end_date)}` : ''}</span>
                      <span className="inline-flex items-center gap-1 font-bold text-ut-red">Ver proyecto <Icon name="arrowRight" className="transition group-hover:translate-x-1" /></span>
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function ProjectDetail() {
  const { slug } = useParams();
  const { data: p, error, loading, status } = useAsync(() => publicGet<Any>(`projects/${slug}`), [slug]);
  useDocumentTitle(p?.name ?? 'Proyecto');
  if (status === 404) return <NotFound />;
  return (
    <PageShell title={p?.name ?? '…'} crumbs={[{ to: '/proyectos', label: 'Proyectos' }]} intro={p && <span className="flex flex-wrap gap-2"><Badge tone={PROJECT_STATUS_TONE[p.status]}>{label(p.status)}</Badge><Badge>{label(p.investment_line)}</Badge>{p.code && <Badge tone="blue">{p.code}</Badge>}{p.is_demo && <DemoBadge />}</span>}>
      {loading && <Spinner />}
      {error && <ErrorBox message={error} />}
      {p && (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            {p.image_url && <img src={p.image_url} alt={p.name} className="w-full rounded-xl" />}
            <section><SectionTitle>Objetivo</SectionTitle><p className="text-lg">{p.objective ?? 'Pendiente'}</p></section>
            <section><SectionTitle>Descripción</SectionTitle>{p.description ? <div className="prose-idead" dangerouslySetInnerHTML={{ __html: p.description }} /> : <Pending />}</section>
            <section><SectionTitle>Resultados</SectionTitle>{p.results ? <p className="whitespace-pre-line">{p.results}</p> : <Pending text="Resultados pendientes de reporte" />}</section>
            {p.progress.length > 1 && <section><SectionTitle>Evolución del avance</SectionTitle><TrendChart data={p.progress.map((x: Any) => ({ period: fmtDate(x.reported_on, { month: 'short', year: 'numeric' }), value: x.progress_pct }))} valueType="percent" name="Avance" /></section>}
            {p.documents.length > 0 && (
              <section><SectionTitle>Documentos públicos</SectionTitle>
                <ul className="space-y-2">{p.documents.map((d: Any) => <li key={d.id}><a href={`/api/public/v1/documents/${d.id}/download`} className="inline-flex items-center gap-2 text-ut-red hover:underline"><Icon name="file" />{d.title}</a></li>)}</ul>
              </section>
            )}
          </div>
          <aside className="h-fit space-y-4 rounded-2xl border border-line bg-surface/60 p-5">
            <ProgressBars data={[{ label: 'Porcentaje de avance', value: p.progress_pct }]} />
            <dl className="space-y-3 text-sm">
              <div><dt className="font-bold">Inversión aprobada</dt><dd>{fmtCurrency(p.approved_amount, false)}</dd></div>
              <div><dt className="font-bold">Recursos ejecutados</dt><dd>{fmtCurrency(p.executed_amount, false)}</dd></div>
              <div><dt className="font-bold">Beneficiarios</dt><dd>{fmtNumber(p.beneficiaries_count)}</dd></div>
              <div><dt className="font-bold">Lugar de ejecución</dt><dd>{p.location ?? 'Pendiente'}</dd></div>
              <div><dt className="font-bold">CAT beneficiados</dt><dd>{p.cats.length ? p.cats.map((c: Any, i: number) => <span key={c.slug}>{i > 0 && ', '}<Link to={`/cat/${c.slug}`} className="text-ut-red hover:underline">{c.name}</Link></span>) : 'Todos / no aplica'}</dd></div>
              <div><dt className="font-bold">Período</dt><dd>{fmtDate(p.start_date)} – {fmtDate(p.end_date)}</dd></div>
            </dl>
            {p.agreements.length > 0 && <div><p className="text-sm font-bold">Convenios asociados</p><ul className="text-sm">{p.agreements.map((a: Any) => <li key={a.number}>{a.number} — {a.counterpart}</li>)}</ul></div>}
          </aside>
        </div>
      )}
    </PageShell>
  );
}
