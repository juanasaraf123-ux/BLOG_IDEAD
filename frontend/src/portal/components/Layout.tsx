import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../../shared/icons';
import { useSite } from '../site';

/** Logotipo oficial UT · IDEAD (vectorial). Si se carga otro desde Configuración, se usa ese. */
export function Logo() {
  const site = useSite();
  return (
    <Link to="/" className="flex shrink-0 items-center" aria-label="Inicio — Instituto de Educación a Distancia, Universidad del Tolima">
      <img src={site?.settings.logo_url ?? '/img/logo-ut-idead.svg'} alt="Universidad del Tolima · Conocimiento que transforma · Instituto de Educación a Distancia" className="h-8 w-auto xl:h-10" />
    </Link>
  );
}

const NAV: { to: string; label: string; end?: boolean; icon?: string; mIcon: string }[] = [
  { to: '/', label: 'Inicio', end: true, icon: 'home', mIcon: 'home' },
  { to: '/cat', label: 'CAT', mIcon: 'building' },
  { to: '/programas', label: 'Programas', mIcon: 'graduation' },
  { to: '/actividades', label: 'Actividades', mIcon: 'calendar' },
  { to: '/proyectos', label: 'Proyectos', mIcon: 'project' },
  { to: '/noticias', label: 'Noticias', mIcon: 'book' },
  { to: '/multimedia', label: 'Multimedia', mIcon: 'image' },
];
const NAV_END = [
  { to: '/sobre-idead', label: 'Sobre IDEAD', mIcon: 'info' },
];

const pill = (active: boolean) =>
  `flex items-center gap-1.5 rounded-full px-1.5 py-1 text-[0.8rem] font-semibold xl:px-2 xl:text-[0.84rem] 2xl:px-2.5 2xl:text-[0.87rem] whitespace-nowrap transition ${active ? 'bg-ut-red text-white shadow-md shadow-ut-red/25' : 'text-[#4a4f55] hover:bg-ut-red-50 hover:text-ut-red'}`;

function StatsMenu({ onNavigate }: { onNavigate?: () => void }) {
  const site = useSite();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);
  const active = pathname.startsWith('/estadisticas');
  return (
    <li ref={ref} className="relative" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)} className={pill(active)}>
        Estadísticas <Icon name="chevronDown" className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="fade-in z-40 mt-1 w-full rounded-xl border border-line bg-white p-2 shadow-xl lg:absolute lg:left-1/2 lg:w-[34rem] lg:-translate-x-1/2">
          <Link to="/estadisticas" onClick={onNavigate} className="mb-1 block rounded-lg px-3 py-2 font-semibold text-ut-red hover:bg-ut-red-50">Todos los indicadores →</Link>
          <ul className="grid gap-0.5 sm:grid-cols-2">
            {site?.modules.map((m) => (
              <li key={m.slug}>
                <Link to={`/estadisticas/${m.slug}`} onClick={onNavigate} className="flex gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface">
                  <span className="w-5 shrink-0 text-right font-bold text-ut-red">{m.number}</span><span>{m.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

function SearchBox({ className = '' }: { className?: string }) {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (q.trim().length >= 2) nav(`/buscar?q=${encodeURIComponent(q.trim())}`);
  };
  return (
    <form role="search" onSubmit={submit} className={`flex items-center rounded-full border border-line bg-white pr-2 pl-4 shadow-sm focus-within:ring-2 focus-within:ring-ut-red/30 ${className}`}>
      <label htmlFor="site-search" className="sr-only">Buscar en el portal</label>
      <input id="site-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar..." minLength={2}
        className="w-full bg-transparent py-2 text-[0.95rem] text-ink placeholder:text-gray-400 focus:outline-none" />
      <button type="submit" aria-label="Buscar" className="p-1 text-xl text-muted hover:text-ut-red"><Icon name="search" /></button>
    </form>
  );
}

/** Buscador compacto: un botón con lupa que despliega el campo de búsqueda debajo. */
function SearchToggle() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);
  return (
    <div ref={ref} className="relative" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button type="button" aria-label="Buscar en el portal" aria-expanded={open} onClick={() => setOpen(!open)}
        className={`grid h-9 w-9 place-items-center rounded-full text-xl transition ${open ? 'bg-ut-red text-white' : 'text-ink hover:bg-ut-red-50 hover:text-ut-red'}`}><Icon name="search" /></button>
      {open && <div className="fade-in absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-line bg-white p-2 shadow-xl"><SearchBox className="flex" /></div>}
    </div>
  );
}

/** Encabezado en una sola fila: logo, menú, buscador desplegable e ingreso al panel. En pantallas pequeñas, menú lateral. */
export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open]);
  const navLink = ({ isActive }: { isActive: boolean }) => pill(isActive);
  const drawerLink = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[0.95rem] font-semibold transition ${isActive ? 'bg-ut-red text-white shadow-md shadow-ut-red/30' : 'text-ink hover:bg-ut-red-50 hover:text-ut-red'}`;
  const drawerIcon = (icon: string) => <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ut-red-50 text-lg text-ut-red group-[.active]:bg-white/20 group-[.active]:text-white"><Icon name={icon} /></span>;
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-white/90 shadow-[0_6px_20px_-14px_rgba(120,20,20,0.35)] backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] items-center gap-2 px-4 py-1.5 lg:px-5">
        <Logo />
        <nav aria-label="Menú principal" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map((n) => (
              <li key={n.to}><NavLink to={n.to} end={n.end} className={navLink} title={n.label}>{n.icon && <Icon name={n.icon} />}<span className={n.icon ? 'hidden xl:inline' : ''}>{n.label}</span></NavLink></li>
            ))}
            <StatsMenu />
            {NAV_END.map((n) => <li key={n.to}><NavLink to={n.to} className={navLink}>{n.label}</NavLink></li>)}
          </ul>
        </nav>
        <div className="ml-auto hidden items-center gap-1.5 lg:ml-1 lg:flex">
          <SearchToggle />
          <a href="/admin/" className="flex shrink-0 items-center gap-1.5 rounded-full bg-ut-red px-2.5 py-1.5 text-sm font-bold text-white shadow-md shadow-ut-red/25 hover:bg-ut-red-dark xl:px-3" title="Iniciar sesión — acceso para funcionarios autorizados">
            <Icon name="user" className="text-base" /><span className="hidden xl:inline">Iniciar Sesión</span><span className="sr-only xl:hidden">Iniciar sesión</span>
          </a>
        </div>
        <button className="ml-auto grid h-10 w-10 place-items-center rounded-full bg-ut-red-50 text-2xl text-ut-red lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label="Abrir menú" onClick={() => setOpen(true)}>
          <Icon name="menu" />
        </button>
      </div>
      {open && createPortal(
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
          <div className="fade-in absolute inset-0 bg-[#2b1416]/45 backdrop-blur-[2px]" onClick={() => setOpen(false)} aria-hidden />
          <aside id="mobile-menu" className="absolute inset-y-0 right-0 flex w-[min(22rem,88vw)] flex-col overflow-y-auto rounded-l-[1.75rem] bg-white shadow-2xl">
            <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-ut-red to-ut-red-dark px-5 pt-5 pb-5 text-white">
              <span className="absolute -top-12 -right-10 h-36 w-36 rounded-full border-[18px] border-white/10" aria-hidden />
              <div className="relative flex items-start justify-between gap-3">
                <img src="/img/logo-ut-idead-blanco.svg" alt="Universidad del Tolima · Instituto de Educación a Distancia" className="h-10 w-auto" />
                <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar menú" autoFocus className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 text-xl hover:bg-white/25"><Icon name="close" /></button>
              </div>
              <div className="relative mt-4 rounded-full bg-white p-0.5 text-ink"><SearchBox className="flex border-0 shadow-none" /></div>
            </div>
            <nav aria-label="Menú principal móvil" className="flex-1 px-3 py-3">
              <ul className="space-y-1">
                {[...NAV, { to: '/estadisticas', label: 'Estadísticas', mIcon: 'chart' }, ...NAV_END].map((n) => (
                  <li key={n.to}>
                    <NavLink to={n.to} end={n.to === '/'} className={(st) => `group ${st.isActive ? 'active' : ''} ${drawerLink(st)}`}>
                      {drawerIcon(n.mIcon)}{n.label}<Icon name="chevronRight" className="ml-auto text-base opacity-50" />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="shrink-0 border-t border-line p-4">
              <a href="/admin/" className="flex items-center justify-center gap-2 rounded-2xl bg-ut-red px-4 py-3 text-sm font-bold text-white shadow-md shadow-ut-red/30 hover:bg-ut-red-dark"><Icon name="user" /> Iniciar Sesión</a>
            </div>
          </aside>
        </div>,
        document.body,
      )}
    </header>
  );
}

/** El aviso de entorno de demostración ya no se muestra (decisión del IDEAD). */
export function DemoBanner() {
  return null;
}

const SOCIAL: { match: RegExp; name: string; d: string }[] = [
  { match: /facebook/i, name: 'Facebook', d: 'M14 8h2.5V4.5H14c-2.5 0-4 1.6-4 4V11H7.5v3.5H10V21h3.5v-6.5H16l.5-3.5h-3V8.6c0-.4.2-.6.5-.6z' },
  { match: /instagram/i, name: 'Instagram', d: 'M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3zm4.5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm5-3.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z' },
  { match: /youtube/i, name: 'YouTube', d: 'M21.6 7.2c-.2-.9-.9-1.6-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4c-.9.2-1.6.9-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8c.2.9.9 1.6 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3L10 15z' },
  { match: /twitter|x\.com|\bX\b/i, name: 'X', d: 'M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z' },
];

function SocialIcon({ label, url }: { label: string; url: string }) {
  const s = SOCIAL.find((x) => x.match.test(label) || x.match.test(url));
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label={s?.name ?? label} title={s?.name ?? label}
      className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white hover:text-ut-red">
      {s ? <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden><path d={s.d} /></svg> : <Icon name="globe" />}
    </a>
  );
}

/** Pie del boceto: franja roja con identidad UT/IDEAD, accesos y redes sociales oficiales. */
export function Footer() {
  const site = useSite();
  const s = site?.settings;
  const hasPage = (slug: string) => site?.pages.some((p) => p.slug === slug);
  const sep = <span aria-hidden className="hidden h-5 w-px bg-white/40 md:block" />;
  return (
    <footer className="mt-16 text-white">
      <div className="bg-gradient-to-r from-ut-red-dark via-ut-red to-ut-red-dark">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-6 gap-y-4 px-4 py-5 lg:px-8">
          <img src="/img/logo-ut-idead-blanco.svg" alt={`${s?.university_name ?? 'Universidad del Tolima'} · ${s?.site_name ?? 'Instituto de Educación a Distancia'}`} className="h-11 w-auto" />
          <nav aria-label="Enlaces del pie de página" className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-semibold lg:ml-auto">
            <Link to={hasPage('contacto') ? '/pagina/contacto' : '/sobre-idead'} className="hover:underline">Contáctanos</Link>
            {hasPage('preguntas-frecuentes') && <>{sep}<Link to="/pagina/preguntas-frecuentes" className="hover:underline">Preguntas Frecuentes</Link></>}
            {!!s?.social_links?.length && (
              <>
                {sep}
                <span className="flex items-center gap-2"><span className="mr-1">Redes Sociales</span>{s.social_links.map((l) => <SocialIcon key={l.url} {...l} />)}</span>
              </>
            )}
            {sep}
            <a href="https://www.ut.edu.co" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:underline"><Icon name="globe" /> www.ut.edu.co</a>
          </nav>
        </div>
      </div>
      <div className="bg-ut-red-900 text-white/80">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-5 gap-y-1 px-4 py-3 text-xs lg:px-8">
          <span>© {new Date().getFullYear()} {s?.university_name ?? 'Universidad del Tolima'} · IDEAD. La información publicada es agregada y autorizada.</span>
          <span className="flex flex-wrap gap-x-4 gap-y-1 lg:ml-auto">
            <Link className="hover:underline" to="/pagina/privacidad">Privacidad</Link>
            <Link className="hover:underline" to="/pagina/accesibilidad">Accesibilidad</Link>
            <Link className="hover:underline" to="/mapa-del-sitio">Mapa del sitio</Link>
            <a className="hover:underline" href="/admin/">Acceso funcionarios</a>
          </span>
        </div>
      </div>
    </footer>
  );
}

/** Página interna: banda roja compacta (ruta, título e introducción, igual que PageHero) y el contenido debajo. */
export function PageShell({ title, intro, children, crumbs }: { title: string; intro?: ReactNode; children: ReactNode; crumbs?: { to: string; label: string }[] }) {
  return (
    <div>
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-ut-red via-[#b3161f] to-ut-red-dark text-white">
        <span className="absolute -top-28 -left-20 -z-10 h-72 w-72 rounded-full bg-white/[0.07]" aria-hidden />
        <span className="absolute -right-16 -bottom-32 -z-10 h-80 w-80 rounded-full border-[36px] border-white/[0.07]" aria-hidden />
        <svg className="absolute inset-x-0 bottom-0 -z-10 h-5 w-full" viewBox="0 0 1200 64" preserveAspectRatio="none" aria-hidden>
          <path d="M0 44 C 220 12, 420 64, 640 36 S 1020 8, 1200 34 V64 H0Z" fill="#20a99c" fillOpacity=".28" />
          <path d="M0 54 C 260 34, 460 70, 700 50 S 1040 28, 1200 46 V64 H0Z" fill="#fff" fillOpacity=".95" />
        </svg>
        <div className="mx-auto max-w-[1500px] px-4 pt-2 pb-6 lg:px-8">
          <nav aria-label="Ruta de navegación" className="text-xs text-white/75">
            <ol className="flex flex-wrap gap-1">
              <li><Link to="/" className="hover:text-white">Inicio</Link></li>
              {crumbs?.map((c) => <li key={c.to} className="before:mx-1 before:content-['/']"><Link to={c.to} className="hover:text-white">{c.label}</Link></li>)}
              <li className="before:mx-1 before:content-['/']" aria-current="page">{title}</li>
            </ol>
          </nav>
          <h1 className="text-xl leading-tight font-extrabold md:text-2xl">{title}</h1>
          {intro && <div className="line-clamp-1 max-w-5xl text-sm text-white/85 [&_*]:text-white/85">{intro}</div>}
        </div>
      </section>
      <div className="mx-auto max-w-[1500px] px-4 py-4 lg:px-8">{children}</div>
    </div>
  );
}
