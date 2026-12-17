import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import styles from './HealthPage.module.css';

type Health = { status: 'ok'; service: string; database: string };

export function HealthPage() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api<Health>('/health', { signal: controller.signal })
      .then((result) => { if (!controller.signal.aborted) setStatus(result.status === 'ok' && result.database === 'connected' ? 'ready' : 'error'); })
      .catch(() => { if (!controller.signal.aborted) setStatus('error'); });
    return () => controller.abort();
  }, [attempt]);

  return (
    <section className={styles.panel}>
      <p className={styles.eyebrow}>ENTORNO DE DESARROLLO</p>
      <h1>Bienvenido a FIXHUB</h1>
      <p>Plataforma de servicios técnicos, mantenimiento y suministros.</p>
      <div className={styles.status} role="status" aria-live="polite">
        <strong>{status === 'loading' ? 'Comprobando conexión' : status === 'ready' ? 'Sistema base disponible' : 'Conexión no disponible'}</strong>
        <span>{status === 'ready' ? 'Frontend, API y base de datos conectados.' : status === 'error' ? 'Verifica los servicios e inténtalo nuevamente.' : 'Consultando la API de FIXHUB.'}</span>
      </div>
      <button type="button" disabled={status === 'loading'} onClick={() => { setStatus('loading'); setAttempt((value) => value + 1); }}>Verificar conexión</button>
      <p className={styles.note}>Versión de arranque. Los módulos de usuario se integrarán durante el Sprint 1.</p>
    </section>
  );
}
