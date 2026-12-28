import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { json } from '../auth/AuthPages';
import { date, Feedback, labels, message, money, Screen, useData } from '../sprint2/ui';

type Order = {
  id: string;
  status: string;
  created_at: string;
  total_cents: number;
  discount_cents: number;
  cancellation_reason: string | null;
  provider_name: string;
  method: string | null;
  refunded_at: string | null;
  rating: number | null;
  comment: string | null;
  reply: string | null;
  starts_at: string | null;
  items: { name: string; quantity: number }[];
  canCancel: boolean;
};

function OrderCard({ order, reload }: { order: Order; reload: () => void }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>, action: 'cancel' | 'review') {
    e.preventDefault();
    if (busy) return;

    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');

    try {
      if (action === 'cancel') {
        if (!window.confirm('¿Confirmas cancelar la orden?')) return;
        const r = await api<{ refunded: boolean; amount: number }>(
          '/client/orders/' + order.id + '/cancel',
          json({ reason: f.get('reason') }),
        );
        setNotice(
          r.refunded
            ? 'Reembolso: ' + money(r.amount)
            : 'Orden cancelada; sin pago asociado',
        );
      } else {
        await api(
          '/client/orders/' + order.id + '/review',
          json({ rating: Number(f.get('rating')), comment: f.get('comment') }),
        );
        setNotice('Reseña guardada');
      }
      reload();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="s2-card">
      <h3>{order.items.map(i => i.quantity + ' × ' + i.name).join(', ') || order.id}</h3>
      <p>{order.provider_name} · {labels[order.status]} · {date(order.created_at)}</p>
      <p>Total: {money(order.total_cents)} · descuento {money(order.discount_cents)}</p>
      {order.starts_at && <p>Cita: {date(order.starts_at)}</p>}
      {order.refunded_at && <p>Reembolsada el {date(order.refunded_at)}</p>}
      {order.cancellation_reason && <p>Motivo: {order.cancellation_reason}</p>}
      {order.canCancel && (
        <form onSubmit={e => void submit(e, 'cancel')}>
          <label>
            Motivo de cancelación
            <textarea name="reason" maxLength={500} required />
          </label>
          <button disabled={busy}>Cancelar orden</button>
        </form>
      )}
      {order.status === 'COMPLETED' && order.rating === null && (
        <form onSubmit={e => void submit(e, 'review')}>
          <label>
            Calificación
            <select name="rating">
              {[5, 4, 3, 2, 1].map(n => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Reseña
            <textarea name="comment" required maxLength={2000} />
          </label>
          <button disabled={busy}>Publicar reseña</button>
        </form>
      )}
      {order.rating !== null && <p>Tu calificación: {order.rating}/5 · {order.comment}</p>}
      {order.reply && <p>Respuesta del proveedor: {order.reply}</p>}
      <Link to={'/client/incidents?order=' + order.id}>Reportar incidente</Link>
      <Feedback error={error} notice={notice} />
    </article>
  );
}

function Content() {
  const [status, setStatus] = useState(''),
    [page, setPage] = useState(1);
  const result = useData<{ items: Order[]; total: number }>(
    '/client/orders?status=' + status + '&page=' + page,
  );

  return (
    <>
      <label>
        Estado
        <select
          value={status}
          onChange={e => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Todos</option>
          {['ACTIVE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map(s => (
            <option key={s} value={s}>{labels[s]}</option>
          ))}
        </select>
      </label>
      <Feedback loading={result.loading} error={result.error} />
      <div className="s2-grid">
        {result.data?.items.map(o => (
          <OrderCard order={o} key={o.id} reload={result.reload} />
        ))}
      </div>
      {!result.loading && !result.data?.items.length && <p>Sin órdenes.</p>}
      <div className="s2-actions">
        <button
          disabled={page === 1 || result.loading}
          onClick={() => setPage(p => p - 1)}
        >
          Anterior
        </button>
        <span>Página {page}</span>
        <button
          disabled={result.loading || page * 20 >= (result.data?.total ?? 0)}
          onClick={() => setPage(p => p + 1)}
        >
          Siguiente
        </button>
      </div>
    </>
  );
}

export function OrdersPage() {
  return (
    <Screen role="CLIENT" title="Mis órdenes">
      <Content />
    </Screen>
  );
}
