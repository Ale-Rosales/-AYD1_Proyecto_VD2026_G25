import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import {
  Protected,
  Panel,
  useSubmit,
  json,
} from '../auth/AuthPages';
import styles from './AgendaPage.module.css';

type Review = {
  id: string;
  rating: number;
  comment: string;
  client_name: string;
  created_at: string;
  reply: string | null;
};

function ReviewCard({
  review,
  reload,
}: {
  review: Review;
  reload: () => Promise<void>;
}) {
  const form = useSubmit(async (f) => {
    await api(
      `/provider/reviews/${review.id}/reply`,
      json({ reply: f.get('reply') }),
    );
    await reload();
  });

  return (
    <article className={styles.order}>
      <h3>{review.client_name}</h3>
      <p aria-label={`Calificación ${review.rating} de 5`}>
        {review.rating}/5 estrellas
      </p>
      <p>{review.comment}</p>
      <p>
        {review.reply
          ? `Respuesta actual: ${review.reply}`
          : 'Sin respuesta'}
      </p>
      <form onSubmit={form.submit}>
        <label>
          Responder
          <textarea
            name="reply"
            maxLength={2000}
            required
            defaultValue={review.reply ?? ''}
          />
        </label>
        <button disabled={form.busy}>Guardar respuesta</button>
        {form.error && <p role="alert">{form.error}</p>}
      </form>
    </article>
  );
}

function ReviewsContent() {
  const [items, setItems] = useState<Review[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api<{ items: Review[]; total: number }>(
        `/provider/reviews?page=${page}&limit=20`,
      );
      setItems(r.items);
      setTotal(r.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return (
    <Panel title="Reseñas recibidas">
      <Link to="/provider">Volver al panel</Link>
      {error && <p role="alert">{error}</p>}
      <p role="status">
        {loading ? 'Cargando...' : `${total} reseñas`}
      </p>
      {items.map((r) => (
        <ReviewCard key={r.id} review={r} reload={reload} />
      ))}
      {!items.length && !loading && (
        <p>No hay reseñas todavía.</p>
      )}
      <button
        disabled={page === 1 || loading}
        onClick={() => setPage((p) => p - 1)}
      >
        Anterior
      </button>{' '}
      <button
        disabled={page * 20 >= total || loading}
        onClick={() => setPage((p) => p + 1)}
      >
        Siguiente
      </button>
    </Panel>
  );
}

export function ReviewsPage() {
  return (
    <Protected role="PROVIDER">
      <ReviewsContent />
    </Protected>
  );
}
