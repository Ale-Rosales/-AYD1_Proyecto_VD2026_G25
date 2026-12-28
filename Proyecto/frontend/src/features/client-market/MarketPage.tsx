import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { json } from '../auth/AuthPages';
import { Screen, ReferenceSelect, Feedback, money, message, useData, labels } from '../sprint2/ui';

type Item = {
  id: string;
  name: string;
  description: string;
  kind: string;
  price_cents: number;
  stock: number | null;
  duration_minutes: number;
  provider_name: string;
  zone: string;
  specialty: string;
  rating: number | null;
  reviews: number;
};

type Result = {
  items: Item[];
  total: number;
  top: {
    provider_id: string;
    provider_name: string;
    rating: number;
    reviews: number;
  }[];
};

function ItemCard({ item }: { item: Item }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState('');

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    setNotice('');

    try {
      const local = String(f.get('startsAt') ?? '');
      await api(
        '/client/cart/' + item.id,
        json({
          quantity: item.kind === 'KIT' ? Number(f.get('quantity')) : 1,
          startsAt: local ? new Date(local).toISOString() : null,
        }, 'PUT'),
      );
      setNotice('Agregado al carrito. El horario se confirma al pagar.');
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="s2-card">
      <img src={'/api/v1/client/catalog/' + item.id + '/photo'} alt={item.name} loading="lazy" />
      <h3>{item.name}</h3>
      <p>{labels[item.kind]} · {item.specialty} · {item.zone}</p>
      <p>{item.description}</p>
      <p>
        {item.provider_name} · {item.rating === null
          ? 'Sin calificaciones'
          : item.rating.toFixed(1) + ' de 5 (' + item.reviews + ')'}
      </p>
      <strong>{money(item.price_cents)}</strong>
      {item.stock !== null && <p>Disponibles: {item.stock}</p>}
      <form onSubmit={add}>
        {item.kind === 'SERVICE'
          ? (
            <>
              <p>Duración: {item.duration_minutes} min. Reserva con al menos 24 horas.</p>
              <label>
                Fecha de cita (hora local)
                <input type="datetime-local" name="startsAt" required />
              </label>
            </>
          )
          : (
            <label>
              Cantidad
              <input
                type="number"
                name="quantity"
                min={1}
                max={Math.min(item.stock ?? 100, 100)}
                defaultValue={1}
                required
              />
            </label>
          )}
        <button disabled={busy}>Agregar {item.name} al carrito</button>
      </form>
      <Feedback error={error} notice={notice} />
    </article>
  );
}

function Content() {
  const [name, setName] = useState(''),
    [provider, setProvider] = useState(''),
    [zone, setZone] = useState(''),
    [specialty, setSpecialty] = useState(''),
    [sort, setSort] = useState('name'),
    [page, setPage] = useState(1),
    [query, setQuery] = useState('');
  const result = useData<Result>('/client/catalog?' + query + '&page=' + page);

  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPage(1);
    setQuery(new URLSearchParams({ name, provider, zone, specialty, sort }).toString());
    result.reload();
  }

  return (
    <>
      <p><Link to="/client/cart">Ver carrito</Link></p>
      <form className="s2-fields" onSubmit={search}>
        <label>
          Nombre
          <input value={name} onChange={e => setName(e.target.value)} />
        </label>
        <label>
          Proveedor
          <input value={provider} onChange={e => setProvider(e.target.value)} />
        </label>
        <ReferenceSelect
          kind="zones"
          name="zone"
          label="Zona"
          value={zone}
          onChange={v => {
            setZone(v);
            setPage(1);
            setQuery(new URLSearchParams({ name, provider, zone: v, specialty, sort }).toString());
          }}
        />
        <ReferenceSelect
          kind="specialties"
          name="specialty"
          label="Especialidad"
          value={specialty}
          onChange={v => {
            setSpecialty(v);
            setPage(1);
            setQuery(new URLSearchParams({ name, provider, zone, specialty: v, sort }).toString());
          }}
        />
        <label>
          Ordenar
          <select value={sort} onChange={e => setSort(e.target.value)}>
            <option value="name">Nombre A-Z</option>
            <option value="name_desc">Nombre Z-A</option>
            <option value="rating">Mejor calificación</option>
            <option value="price_asc">Menor precio</option>
            <option value="price_desc">Mayor precio</option>
          </select>
        </label>
        <button>Buscar</button>
        <button
          type="button"
          onClick={() => {
            setName('');
            setProvider('');
            setZone('');
            setSpecialty('');
            setSort('name');
            setPage(1);
            setQuery('');
          }}
        >
          Ver listado completo
        </button>
      </form>
      <Feedback loading={result.loading} error={result.error} />
      {query && (
        new URLSearchParams(query).get('zone') ||
        new URLSearchParams(query).get('specialty')
      ) && (
        <section>
          <h2>Top 3 proveedores</h2>
          {result.data?.top.length
            ? (
              <ol>
                {result.data.top.map(t => (
                  <li key={t.provider_id}>
                    <button
                      onClick={() => {
                        setProvider(t.provider_name);
                        setPage(1);
                        setQuery(
                          new URLSearchParams({
                            name,
                            provider: t.provider_name,
                            zone,
                            specialty,
                            sort,
                          }).toString(),
                        );
                      }}
                    >
                      {t.provider_name}
                    </button>
                    {' '}· {t.rating.toFixed(1)} de 5 ({t.reviews} reseñas)
                  </li>
                ))}
              </ol>
            )
            : <p>Aún no hay proveedores calificados en esta selección.</p>}
        </section>
      )}
      <h2>Servicios y kits ({result.data?.total ?? 0})</h2>
      <div className="s2-grid">
        {result.data?.items.map(item => <ItemCard key={item.id} item={item} />)}
      </div>
      {!result.loading && !result.data?.items.length && (
        <p>No se encontraron servicios o kits.</p>
      )}
      <div className="s2-actions">
        <button
          disabled={page === 1 || result.loading}
          onClick={() => setPage(p => p - 1)}
        >
          Anterior
        </button>
        <span>Página {page}</span>
        <button
          disabled={result.loading || page * 24 >= (result.data?.total ?? 0)}
          onClick={() => setPage(p => p + 1)}
        >
          Siguiente
        </button>
      </div>
    </>
  );
}

export function MarketPage() {
  return (
    <Screen role="CLIENT" title="Catálogo de servicios y kits">
      <Content />
    </Screen>
  );
}
