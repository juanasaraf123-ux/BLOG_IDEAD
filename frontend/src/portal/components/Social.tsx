import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../shared/icons';
import type { NewsCard } from '../../shared/types';

/** Carrusel de fotos deslizable (como una publicación de Instagram): flechas, puntos, contador y teclado. */
export function PhotoCarousel({ images, alt, aspect = 'aspect-[4/3]' }: { images: string[]; alt: string; aspect?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const go = (n: number) => {
    const el = ref.current;
    if (!el) return;
    const k = Math.max(0, Math.min(images.length - 1, n));
    el.scrollTo({ left: k * el.clientWidth, behavior: 'smooth' });
  };
  if (!images.length) {
    return (
      <div className={`relative grid w-full place-items-center overflow-hidden bg-gradient-to-br from-ut-red to-ut-red-dark text-white ${aspect}`} aria-hidden>
        <span className="absolute -top-10 -right-10 h-40 w-40 rounded-full border-[18px] border-white/10" />
        <span className="text-3xl font-extrabold tracking-[0.3em]">IDEAD</span>
      </div>
    );
  }
  return (
    <div className={`group/car relative ${aspect.includes('h-full') ? 'h-full' : ''}`} role="region" aria-roledescription="carrusel" aria-label={`Fotos: ${alt}`}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); }}>
      <div ref={ref} tabIndex={0} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className={`flex w-full snap-x snap-mandatory overflow-x-auto bg-ink [scrollbar-width:none] focus:outline-none [&::-webkit-scrollbar]:hidden ${aspect}`}>
        {images.map((src, k) => (
          <img key={src} src={src} alt={`${alt} — foto ${k + 1} de ${images.length}`} loading="lazy" className="h-full w-full shrink-0 snap-center object-cover" />
        ))}
      </div>
      {images.length > 1 && (
        <>
          <span className="absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-0.5 text-xs font-semibold text-white">{i + 1}/{images.length}</span>
          {i > 0 && <button type="button" onClick={() => go(i - 1)} aria-label="Foto anterior" className="absolute top-1/2 left-3 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg transition hover:bg-white sm:opacity-0 sm:group-hover/car:opacity-100"><Icon name="chevronLeft" /></button>}
          {i < images.length - 1 && <button type="button" onClick={() => go(i + 1)} aria-label="Foto siguiente" className="absolute top-1/2 right-3 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg transition hover:bg-white sm:opacity-0 sm:group-hover/car:opacity-100"><Icon name="chevronRight" /></button>}
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {images.map((_, k) => <button key={k} type="button" onClick={() => go(k)} aria-label={`Ver foto ${k + 1}`} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-5 bg-white' : 'w-1.5 bg-white/60'}`} />)}
          </div>
        </>
      )}
    </div>
  );
}

function timeAgo(iso: string | null) {
  if (!iso) return '';
  const d = Math.round((Date.now() - new Date(iso).getTime()) / 86400000);
  if (d <= 0) return 'Hoy';
  if (d === 1) return 'Ayer';
  if (d < 7) return `Hace ${d} días`;
  if (d < 30) return `Hace ${Math.round(d / 7)} sem.`;
  return new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Avatar institucional con anillo degradado (estilo historia). */
export function IdeadAvatar({ size = 'h-10 w-10' }: { size?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-tr from-[#f5a623] via-ut-red to-[#8e1fb0] p-[2px] ${size}`}>
      <span className="grid h-full w-full place-items-center overflow-hidden rounded-full bg-white p-1">
        <img src="/img/logo-ut-simbolo.svg" alt="" className="h-full w-full object-contain" />
      </span>
    </span>
  );
}

/** Publicación de noticia estilo red social: cabecera, carrusel de fotos, acciones y descripción. */
export function NewsPost({ n }: { n: NewsCard }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    try { await navigator.clipboard.writeText(`${window.location.origin}/noticias/${n.slug}`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* sin portapapeles */ }
  };
  const images = n.images?.length ? n.images : n.image_url ? [n.image_url] : [];
  return (
    <article className="fade-in overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-[0_10px_30px_-18px_rgb(120_20_30/0.45)]">
      <header className="flex items-center gap-3 px-4 py-3">
        <IdeadAvatar />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-sm font-bold text-ink">idead.ut <span className="ml-0.5 inline-grid h-3.5 w-3.5 translate-y-[1px] place-items-center rounded-full bg-idead-blue text-[0.55rem] text-white" aria-label="cuenta oficial">✓</span></p>
          <p className="truncate text-xs text-muted">{[n.category, n.cat].filter(Boolean).join(' · ') || 'Institucional'}</p>
        </div>
        <span className="text-xs text-muted">{timeAgo(n.date)}</span>
      </header>
      <PhotoCarousel images={images} alt={n.title} />
      <div className="flex items-center gap-1 px-3 pt-2 text-2xl text-ink">
        <Link to={`/noticias/${n.slug}`} aria-label="Leer la noticia completa" className="rounded-full p-1.5 hover:text-ut-red"><Icon name="book" /></Link>
        <button type="button" onClick={share} aria-label="Copiar enlace de la noticia" className="rounded-full p-1.5 hover:text-ut-red"><Icon name="external" /></button>
        {copied && <span className="text-xs font-semibold text-idead-teal-dark">Enlace copiado</span>}
        <span className="ml-auto pr-1.5 text-xs font-semibold text-muted">{images.length > 1 ? `${images.length} fotos` : ''}</span>
      </div>
      <div className="px-4 pt-1 pb-4">
        <h2 className="text-[1.05rem] leading-snug font-extrabold text-ink"><Link to={`/noticias/${n.slug}`} className="hover:text-ut-red">{n.title}</Link></h2>
        {n.summary && <p className="mt-1 line-clamp-3 text-sm text-ink/85"><span className="font-bold">idead.ut</span> {n.summary}</p>}
        <Link to={`/noticias/${n.slug}`} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ut-red">Ver noticia completa <Icon name="arrowRight" /></Link>
      </div>
    </article>
  );
}

/** Carrusel de la tarjeta «Noticias Destacadas» del inicio: una diapositiva por noticia (su portada y título). */
export function NewsSlider({ news }: { news: NewsCard[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const slides = news.filter((n) => n.images?.[0] ?? n.image_url).slice(0, 5);
  if (!slides.length) return null;
  const go = (k: number) => { const el = ref.current; if (el) el.scrollTo({ left: Math.max(0, Math.min(slides.length - 1, k)) * el.clientWidth, behavior: 'smooth' }); };
  return (
    <div className="group/ns relative h-full" role="region" aria-roledescription="carrusel" aria-label="Noticias destacadas">
      <div ref={ref} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {slides.map((n) => (
          <Link key={n.slug} to={`/noticias/${n.slug}`} className="relative h-full w-full shrink-0 snap-center" title={n.title}>
            <img src={n.images?.[0] ?? n.image_url!} alt="" loading="lazy" className="h-full w-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-2 pt-6 pb-5 text-[0.68rem] leading-tight font-semibold text-white"><span className="line-clamp-2">{n.title}</span></span>
          </Link>
        ))}
      </div>
      {slides.length > 1 && (
        <>
          {i > 0 && <button type="button" onClick={() => go(i - 1)} aria-label="Noticia anterior" className="absolute top-1/2 left-1 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xs text-ink shadow"><Icon name="chevronLeft" /></button>}
          {i < slides.length - 1 && <button type="button" onClick={() => go(i + 1)} aria-label="Noticia siguiente" className="absolute top-1/2 right-1 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xs text-ink shadow"><Icon name="chevronRight" /></button>}
          <div className="absolute inset-x-0 bottom-1.5 flex justify-center gap-1">
            {slides.map((_, k) => <button key={k} type="button" onClick={() => go(k)} aria-label={`Noticia ${k + 1}`} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-4 bg-white' : 'w-1.5 bg-white/60'}`} />)}
          </div>
        </>
      )}
    </div>
  );
}
