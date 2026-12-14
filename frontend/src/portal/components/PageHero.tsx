import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../shared/icons';

/**
 * Encabezado de sección del portal (Noticias, Actividades, Programas, Proyectos…): banda roja institucional
 * con círculos translúcidos, ondas turquesa y blancas, ruta de navegación, icono, título, texto y contenido extra.
 */
export function PageHero({ title, intro, icon, crumb, children, stats }: {
  title: string; intro?: ReactNode; icon: string; crumb: string; children?: ReactNode;
  /** Cifras cortas a la derecha, p. ej. [['23', 'programas']]. */
  stats?: [string, string][];
}) {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-ut-red via-[#b3161f] to-ut-red-dark text-white">
      <span className="absolute -top-28 -left-20 -z-10 h-72 w-72 rounded-full bg-white/[0.07]" aria-hidden />
      <span className="absolute -right-16 -bottom-32 -z-10 h-80 w-80 rounded-full border-[36px] border-white/[0.07]" aria-hidden />
      <svg className="absolute inset-x-0 bottom-0 -z-10 h-10 w-full" viewBox="0 0 1200 64" preserveAspectRatio="none" aria-hidden>
        <path d="M0 44 C 220 12, 420 64, 640 36 S 1020 8, 1200 34 V64 H0Z" fill="#20a99c" fillOpacity=".28" />
        <path d="M0 54 C 260 34, 460 70, 700 50 S 1040 28, 1200 46 V64 H0Z" fill="#fff" fillOpacity=".95" />
      </svg>
      <div className="mx-auto max-w-[1500px] px-4 pt-3 pb-11 lg:px-8">
        <nav aria-label="Ruta de navegación" className="text-sm text-white/75">
          <ol className="flex gap-1"><li><Link to="/" className="hover:text-white">Inicio</Link></li><li className="before:mx-1 before:content-['/']" aria-current="page">{crumb}</li></ol>
        </nav>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15 text-2xl shadow-lg ring-1 ring-white/25 backdrop-blur"><Icon name={icon} /></span>
            <div className="min-w-0">
              <h1 className="text-2xl leading-tight font-extrabold md:text-[1.75rem]">{title}</h1>
              {intro && <p className="max-w-2xl text-sm text-white/90">{intro}</p>}
            </div>
          </div>
          {stats && stats.length > 0 && (
            <ul className="flex gap-3">
              {stats.map(([v, l]) => (
                <li key={l} className="rounded-xl bg-white/12 px-3 py-1.5 text-center ring-1 ring-white/25 backdrop-blur">
                  <span className="block text-lg leading-none font-extrabold">{v}</span>
                  <span className="text-xs text-white/85">{l}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {children && <div className="mt-3">{children}</div>}
      </div>
    </section>
  );
}
