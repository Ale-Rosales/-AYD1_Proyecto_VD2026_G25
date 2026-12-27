import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { api } from '../../services/api';
import styles from './AuthPages.module.css';

export type Role = 'CLIENT' | 'PROVIDER' | 'ADMIN';

type Result = {
  state: string;
  role?: Role;
  challengeId?: string;
  message?: string;
  expiresIn?: number;
};

type Reference = { id: number; name: string };

export function Panel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.panel}>
      <h1>{title}</h1>
      {children}
    </section>
  );
}

export function Input({
  name,
  label,
  type = 'text',
  required = true,
  defaultValue,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <label className={styles.field}>
      {label}
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
      />
    </label>
  );
}

export function PasswordFields() {
  return (
    <>
      <Input
        name="password"
        label="Contraseña (mínimo 10 caracteres, letras y números)"
        type="password"
      />
      <Input
        name="confirmPassword"
        label="Confirmar contraseña"
        type="password"
      />
      <Input
        name="confirmPasswordAgain"
        label="Confirmar nuevamente"
        type="password"
      />
    </>
  );
}

export function useSubmit(action: (form: FormData) => Promise<void>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;

    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      await action(form);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo completar');
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, submit };
}

export const json = (
  data: unknown,
  method = 'POST',
): RequestInit => ({
  method,
  body: JSON.stringify(data),
});

function destination(role?: Role) {
  return role === 'ADMIN'
    ? '/admin'
    : role === 'PROVIDER'
      ? '/provider'
      : '/client';
}

function handle(
  result: Result,
  navigate: ReturnType<typeof useNavigate>,
) {
  if (result.challengeId) {
    sessionStorage.setItem('fixhub_challenge', result.challengeId);
  }
  if (result.state === 'NEED_EMAIL') {
    navigate('/verify-email');
  } else if (result.state === 'NEED_2FA') {
    navigate('/verify-2fa');
  } else if (
    result.state === 'PENDING' ||
    result.state === 'REJECTED'
  ) {
    navigate('/pending-approval', { state: result });
  } else {
    navigate(destination(result.role));
  }
}

export function Login() {
  const nav = useNavigate();
  const form = useSubmit(async (f) =>
    handle(
      await api<Result>(
        '/auth/login',
        json(Object.fromEntries(f)),
      ),
      nav,
    ),
  );

  return (
    <Panel title="Iniciar sesión">
      <form onSubmit={form.submit}>
        <Input name="email" label="Correo electrónico" type="email" />
        <Input name="password" label="Contraseña" type="password" />
        {form.error && <p role="alert">{form.error}</p>}
        <button disabled={form.busy}>Ingresar</button>
      </form>
      <p>
        <Link to="/register/client">Crear cuenta de cliente</Link>
        {' · '}
        <Link to="/register/provider">Registrar proveedor</Link>
      </p>
    </Panel>
  );
}

export function Register({ provider = false }: { provider?: boolean }) {
  const nav = useNavigate();
  const [zones, setZones] = useState<Reference[]>([]);
  const [specialties, setSpecialties] = useState<Reference[]>([]);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (provider) {
      Promise.all([
        api<{ items: Reference[] }>('/reference/zones'),
        api<{ items: Reference[] }>('/reference/specialties'),
      ])
        .then(([z, s]) => {
          setZones(z.items);
          setSpecialties(s.items);
        })
        .catch((e) => setLoadError(e.message));
    }
  }, [provider]);

  const form = useSubmit(async (f) =>
    handle(
      await api<Result>(
        provider
          ? '/auth/register/provider'
          : '/auth/register/client',
        provider
          ? { method: 'POST', body: f }
          : json(Object.fromEntries(f)),
      ),
      nav,
    ),
  );

  return (
    <Panel
      title={
        provider ? 'Registro de proveedor' : 'Registro de cliente'
      }
    >
      <form onSubmit={form.submit}>
        {provider ? (
          <>
            <Input
              name="displayName"
              label="Nombre completo o razón social"
            />
            <label className={styles.field}>
              Tipo de identificación
              <select name="identificationType">
                <option>DPI</option>
                <option>NIT</option>
              </select>
            </label>
            <Input
              name="identificationNumber"
              label="DPI/CUI o NIT"
            />
            <label className={styles.field}>
              Zona
              <select name="zoneId" required>
                <option value="">Selecciona</option>
                {zones.map((z) => (
                  <option value={z.id} key={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              Especialidad
              <select name="specialtyId" required>
                <option value="">Selecciona</option>
                {specialties.map((s) => (
                  <option value={s.id} key={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              Fotografía o logotipo
              <input
                type="file"
                name="photo"
                required
                accept="image/jpeg,image/png,image/webp"
              />
            </label>
          </>
        ) : (
          <>
            <Input name="firstName" label="Nombre" />
            <Input name="lastName" label="Apellido" />
            <Input
              name="address"
              label="Dirección predeterminada"
              required={false}
            />
          </>
        )}
        <Input name="phone" label="Teléfono" type="tel" />
        <Input name="email" label="Correo" type="email" />
        <PasswordFields />
        {(form.error || loadError) && (
          <p role="alert">{form.error || loadError}</p>
        )}
        <button disabled={form.busy || !!loadError}>Registrar</button>
      </form>
      <p>
        <Link to="/login">Volver a iniciar sesión</Link>
      </p>
    </Panel>
  );
}

export function Verify({ admin = false }: { admin?: boolean }) {
  const nav = useNavigate();
  const [notice, setNotice] = useState('');
  const [sending, setSending] = useState(false);
  const challenge = () =>
    sessionStorage.getItem('fixhub_challenge');

  const form = useSubmit(async (f) => {
    const result = await api<Result>(
      admin ? '/auth/verify-2fa' : '/auth/verify-email',
      json({
        challengeId: challenge(),
        code: f.get('code'),
      }),
    );
    sessionStorage.removeItem('fixhub_challenge');
    if (admin) {
      handle(result, nav);
    } else {
      nav('/login');
    }
  });

  async function resend() {
    setSending(true);
    setNotice('');
    try {
      const r = await api<Result>(
        '/auth/resend-verification',
        json({ challengeId: challenge() }),
      );
      if (r.challengeId) {
        sessionStorage.setItem(
          'fixhub_challenge',
          r.challengeId,
        );
      }
      setNotice('Nuevo código enviado');
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Error');
    } finally {
      setSending(false);
    }
  }

  return (
    <Panel
      title={
        admin
          ? 'Segundo factor de autenticación'
          : 'Verifica tu correo'
      }
    >
      <p>
        Introduce el código de seis caracteres enviado a tu correo.
        Vigencia: {admin ? '2' : '10'} minutos.
      </p>
      <form onSubmit={form.submit}>
        <Input name="code" label="Código" />
        {form.error && <p role="alert">{form.error}</p>}
        <button
          disabled={form.busy || !challenge() || sending}
        >
          Verificar
        </button>
      </form>
      {!admin && (
        <button
          type="button"
          disabled={sending || !challenge() || form.busy}
          onClick={() => void resend()}
        >
          Reenviar código
        </button>
      )}
      <p role="status">{notice}</p>
      <Link to="/login">Volver al inicio de sesión</Link>
    </Panel>
  );
}

export function Pending() {
  const state = useLocation().state as Result | null;

  return (
    <Panel
      title={
        state?.state === 'REJECTED'
          ? 'Solicitud rechazada'
          : 'Cuenta en proceso de aprobación'
      }
    >
      <p>
        {state?.message ??
          'Consulta el correo que registraste para conocer la resolución.'}
      </p>
      <Link to="/login">Volver a intentar</Link>
    </Panel>
  );
}

export function Protected({
  role,
  children,
}: {
  role: Role;
  children: ReactNode;
}) {
  const [state, setState] = useState<
    'loading' | 'allowed' | 'denied'
  >('loading');
  const nav = useNavigate();

  useEffect(() => {
    let active = true;
    api<{ role: Role }>('/auth/me')
      .then((u) => {
        if (active) {
          setState(u.role === role ? 'allowed' : 'denied');
        }
      })
      .catch(() => {
        if (active) setState('denied');
      });
    return () => {
      active = false;
    };
  }, [role]);

  if (state === 'loading') {
    return <p role="status">Verificando sesión...</p>;
  }
  if (state === 'denied') {
    return (
      <Panel title="Acceso restringido">
        <Link to="/login">Iniciar sesión</Link>
      </Panel>
    );
  }

  return (
    <>
      <div className={styles.toolbar}>
        <button
          onClick={() =>
            void api('/auth/logout', json({}))
              .then(() => nav('/login'))
              .catch(() => nav('/login'))
          }
        >
          Cerrar sesión
        </button>
      </div>
      {children}
    </>
  );
}

export function RoleHome({ role }: { role: Role }) {
  return (
    <Protected role={role}>
      <Panel
        title={
          role === 'PROVIDER'
            ? 'Panel del proveedor'
            : role === 'ADMIN'
              ? 'Panel administrativo'
              : 'Cuenta de cliente'
        }
      >
        <p>Sesión verificada.</p>

        {role === 'PROVIDER' && (
          <p>
            <Link to="/provider/catalog">Gestionar catálogo</Link>
            {' · '}
            <Link to="/provider/agenda">Agenda y órdenes</Link>
            {' · '}
            <Link to="/provider/reviews">Reseñas</Link>
            {' · '}
            <Link to="/provider/coupons">Cupones</Link>
            {' · '}
            <Link to="/provider/reports">Consultas y reportes</Link>
          </p>
        )}
      </Panel>
    </Protected>
  );
}
