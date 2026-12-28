import { useEffect, useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import {
  Protected,
  Panel,
  Input,
  useSubmit,
  json,
} from '../auth/AuthPages';
import styles from './CatalogPage.module.css';
type Ref = { id: number; name: string };
type Item = {
  id: string;
  name: string;
  description: string;
  kind: 'SERVICE' | 'KIT';
  specialty_id: number;
  zone_id: number;
  duration_minutes: number;
  price_cents: number;
  stock: number | null;
  status: string;
};

function ItemForm({
  item,
  zones,
  specialties,
  done,
}: {
  item?: Item;
  zones: Ref[];
  specialties: Ref[];
  done: () => Promise<void>;
}) {
  const [kind, setKind] = useState(item?.kind ?? 'SERVICE');
  const form = useSubmit(async (f) => {
    if (kind === 'KIT') f.set('durationMinutes', '0');
    if (item) {
      const photo = f.get('photo');
      if (photo instanceof File && !photo.size) f.delete('photo');
    }
    await api(item ? `/provider/catalog/${item.id}` : '/provider/catalog', {
      method: item ? 'PATCH' : 'POST',
      body: f,
    });
    await done();
  });

  return (
    <form onSubmit={form.submit}>
      <Input name="name" label="Nombre" defaultValue={item?.name} />
      <label>
        Descripción
        <textarea name="description" defaultValue={item?.description} />
      </label>
      <label>
        Tipo
        <select
          name="kind"
          value={kind}
          onChange={(e) => setKind(e.target.value as Item['kind'])}
        >
          <option value="SERVICE">Servicio</option>
          <option value="KIT">Kit</option>
        </select>
      </label>
      <label>
        Zona
        <select name="zoneId" required defaultValue={item?.zone_id ?? ''}>
          <option value="">Selecciona</option>
          {zones.map((z) => (
            <option key={z.id} value={z.id}>
              {z.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Especialidad
        <select
          name="specialtyId"
          required
          defaultValue={item?.specialty_id ?? ''}
        >
          <option value="">Selecciona</option>
          {specialties.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      {kind === 'SERVICE' && (
        <Input
          name="durationMinutes"
          type="number"
          label="Duración estimada en minutos"
          defaultValue={String(item?.duration_minutes || 60)}
        />
      )}
      <Input
        name="price"
        label="Tarifa en quetzales (ej. 150.00)"
        defaultValue={
          item ? (item.price_cents / 100).toFixed(2) : undefined
        }
      />
      <Input
        name="stock"
        type="number"
        label="Existencias (obligatorio si es kit)"
        required={kind === 'KIT'}
        defaultValue={
          item?.stock == null ? '' : String(item.stock)
        }
      />
      <label>
        Fotografía{item ? ' (opcional si no cambia)' : ''}
        <input
          name="photo"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          required={!item}
        />
      </label>
      <button disabled={form.busy}>
        {item ? 'Guardar cambios' : 'Registrar'}
      </button>
      {form.error && <p role="alert">{form.error}</p>}
    </form>
  );
}

function ImportForm({ done }: { done: () => Promise<void> }) {
  const [notice, setNotice] = useState('');
  const form = useSubmit(async (f) => {
    const r = await api<{ inserted: number }>(
      '/provider/catalog/import',
      {
        method: 'POST',
        body: f,
      },
    );
    setNotice(`${r.inserted} elementos importados`);
    await done();
  });

  return (
    <section>
      <h2>Importación masiva</h2>
      <a href="/api/v1/provider/catalog/csv-template">
        Descargar plantilla CSV
      </a>
      <p>
        Usa los ID de zona y especialidad indicados. Adjunta las fotos por
        nombre exacto; máximo 10 fotos y 100 filas por lote.
      </p>
      <form onSubmit={form.submit}>
        <label>
          Archivo CSV
          <input type="file" name="csv" accept=".csv" required />
        </label>
        <label>
          Fotografías
          <input
            type="file"
            name="photos"
            multiple
            required
            accept="image/jpeg,image/png,image/webp"
          />
        </label>
        <button disabled={form.busy}>Importar lote</button>
        {form.error && <p role="alert">{form.error}</p>}
        <p role="status">{notice}</p>
      </form>
    </section>
  );
}
function CatalogContent() {
  const [zones, setZones] = useState<Ref[]>([]);
  const [specialties, setSpecialties] = useState<Ref[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Item | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api<{ items: Item[]; total: number }>(
        `/provider/catalog?page=${page}&limit=20&search=${encodeURIComponent(search)}`,
      );
      setItems(r.items);
      setTotal(r.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    Promise.all([
      api<{ items: Ref[] }>('/reference/zones'),
      api<{ items: Ref[] }>('/reference/specialties'),
    ])
      .then(([z, s]) => {
        setZones(z.items);
        setSpecialties(s.items);
      })
      .catch((e) => setError(e.message));
  }, []);

  async function change(item: Item, remove = false) {
    if (remove && !window.confirm('¿Eliminar este elemento del catálogo?')) {
      return;
    }
    setError('');
    try {
      await api(
        `/provider/catalog/${item.id}${remove ? '' : '/status'}`,
        remove
          ? { method: 'DELETE' }
          : json(
              {
                status:
                  item.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
              },
              'PATCH',
            ),
      );
      setNotice(remove ? 'Elemento eliminado' : 'Estado actualizado');
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    }
  }

  return (
    <Panel title="Mi catálogo">
      <nav>
        <Link to="/provider">Panel del proveedor</Link>
      </nav>
      <p role="status">{loading ? 'Cargando...' : notice}</p>
      {error && <p role="alert">{error}</p>}
      <h2>{editing ? 'Editar elemento' : 'Registrar servicio o kit'}</h2>
      <ItemForm
        key={editing?.id ?? 'new'}
        item={editing ?? undefined}
        zones={zones}
        specialties={specialties}
        done={async () => {
          setEditing(null);
          setNotice('Datos guardados');
          await reload();
        }}
      />
      {editing && (
        <button onClick={() => setEditing(null)}>
          Cancelar edición
        </button>
      )}
      <ImportForm done={reload} />
      <details>
        <summary>IDs para CSV</summary>
        <p>
          Zonas:{' '}
          {zones.map((z) => `${z.id}: ${z.name}`).join(' · ')}
        </p>
        <p>
          Especialidades:{' '}
          {specialties.map((s) => `${s.id}: ${s.name}`).join(' · ')}
        </p>
      </details>
      <h2>Elementos registrados</h2>
      <label>
        Buscar
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </label>
      <div className={styles.grid}>
        {items.map((i) => (
          <article key={i.id} className={styles.item}>
            <img
              src={`/api/v1/provider/catalog/${i.id}/photo?v=${encodeURIComponent(i.name)}`}
              alt={i.name}
            />
            <h3>{i.name}</h3>
            <p>
              {i.kind === 'SERVICE'
                ? `Servicio · ${i.duration_minutes} min`
                : 'Kit'}
              {' · '}
              Q{(i.price_cents / 100).toFixed(2)}
            </p>
            <p>
              {i.status === 'ACTIVE' ? 'Activo' : 'Suspendido'}
              {' · Stock: '}
              {i.stock ?? 'No aplica'}
            </p>
            <p>{i.description}</p>
            <div className={styles.actions}>
              <button
                onClick={() => {
                  setEditing(i);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Editar
              </button>
              <button onClick={() => void change(i)}>
                {i.status === 'ACTIVE' ? 'Suspender' : 'Reactivar'}
              </button>
              <button onClick={() => void change(i, true)}>
                Eliminar
              </button>
            </div>
          </article>
        ))}
      </div>
      {!items.length && !loading && <p>No hay elementos.</p>}
      <p>Página {page} · {total} registros</p>
      <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
        Anterior
      </button>{' '}
      <button
        disabled={page * 20 >= total}
        onClick={() => setPage((p) => p + 1)}
      >
        Siguiente
      </button>
    </Panel>
  );
}

export function CatalogPage() {
  return (
    <Protected role="PROVIDER">
      <CatalogContent />
    </Protected>
  );
}
