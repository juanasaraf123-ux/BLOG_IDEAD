import { useEffect, useState } from 'react';
import { admin, errorText } from '../../shared/api';
import { Icon } from '../../shared/icons';
import { Spinner } from '../../shared/ui';
import { Button, FieldInput, Notice } from '../components/Form';
import { PageHeader } from '../components/PageHeader';

type Img = { id: number | null; url: string | null };
const CARDS: [string, string, string][] = [
  ['home_card_news_file_id', 'Cuadro «Noticias Destacadas»', 'Se usa cuando las noticias no tienen foto. Si las noticias tienen foto, el cuadro muestra un carrusel con ellas.'],
  ['home_card_events_file_id', 'Cuadro «Próximas Actividades»', 'Imagen fija del cuadro de actividades.'],
  ['home_card_team_file_id', 'Cuadro «Equipo IDEAD»', 'Imagen fija del cuadro del equipo. Si no elige una, se usa la foto de la primera dependencia del Equipo IDEAD que tenga foto.'],
];

/** Comunicaciones elige las imágenes de los cuadros principales del inicio del portal. */
export function HomeImages() {
  const [data, setData] = useState<Record<string, Img> | null>(null);
  const [form, setForm] = useState<Record<string, number | null>>({});
  const [msg, setMsg] = useState<{ k: 'ok' | 'error'; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    admin.get<Record<string, Img>>('home-images').then((d) => { setData(d); setForm(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.id]))); }).catch((e) => setMsg({ k: 'error', t: errorText(e) }));
  }, []);
  const save = async () => {
    setBusy(true); setMsg(null);
    try { const d = await admin.put<Record<string, Img>>('home-images', form); setData(d); setMsg({ k: 'ok', t: 'Imágenes guardadas. Ya se ven en el inicio del portal.' }); } catch (e) { setMsg({ k: 'error', t: errorText(e) }); } finally { setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-[1200px]">
      <PageHeader title="Imágenes de los cuadros del inicio" eyebrow="Portal público" icon="image" photo={false}
        description="Elija la foto de cada cuadro principal del inicio del portal. Use fotos horizontales con autorización de uso de imagen." />
      {msg && <div className="mb-3"><Notice kind={msg.k}>{msg.t}</Notice></div>}
      {!data ? <Spinner /> : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {CARDS.map(([k, title, help]) => (
              <section key={k} className="admin-card p-4">
                <h2 className="font-extrabold text-ink">{title}</h2>
                <p className="mb-2 text-xs text-muted">{help}</p>
                <FieldInput def={{ name: k, label: 'Imagen', type: 'image' }} value={form[k] ?? null} onChange={(v) => setForm({ ...form, [k]: (v as number | null) ?? null })} imageUrl={data[k]?.url} />
              </section>
            ))}
          </div>
          <Button className="mt-4" onClick={save} disabled={busy}><Icon name="check" /> {busy ? 'Guardando…' : 'Guardar'}</Button>
        </>
      )}
    </div>
  );
}
