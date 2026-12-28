import { useRef, useState, type FormEvent } from "react";
import { api } from "../../services/api";
import { json } from "../auth/AuthPages";
import { Feedback, Screen, money, date, message, useData } from "../sprint2/ui";
type Line = {
  id: string;
  name: string;
  provider_name: string;
  kind: string;
  quantity: number;
  starts_at: string | null;
  price_cents: number;
  gross: number;
  discount: number;
  net: number;
  status: string;
  available: boolean;
  approval_status: string;
  stock: number | null;
};
type Cart = {
  items: Line[];
  total: number;
  balances: { method: string; balance_cents: number }[];
};
function CartContent() {
  const [coupon, setCoupon] = useState(""),
    [applied, setApplied] = useState(""),
    [method, setMethod] = useState("CARD"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const cart = useData<Cart>(
      "/client/cart?coupon=" + encodeURIComponent(applied),
    ),
    key = useRef<string | null>(null);
  async function mutate(l: Line, quantity: number, startsAt?: string) {
    setBusy(true);
    setError("");
    try {
      await api(
        "/client/cart/" + l.id,
        quantity === 0
          ? { method: "DELETE" }
          : json({ quantity, startsAt: startsAt ?? l.starts_at }, "PUT"),
      );
      key.current = null;
      cart.reload();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function checkout(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !cart.data || !cart.data.items.length) return;
    const form = e.currentTarget,
      data = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError("");
    setNotice("");
    key.current ??= crypto.randomUUID();
    try {
      const result = await api<{ orders: string[]; total: number }>(
        "/client/checkout",
        json({
          method,
          coupon: applied,
          expectedTotal: cart.data.total,
          checkoutKey: key.current,
          ...(method === "CARD"
            ? {
                card: {
                  name: data.name,
                  number: data.number,
                  expiry: data.expiry,
                  cvv: data.cvv,
                },
              }
            : {}),
        }),
      );
      setNotice(
        "Pago aprobado. " +
          result.orders.length +
          " órdenes confirmadas por " +
          money(result.total),
      );
      key.current = null;
      form.reset();
      setApplied("");
      setCoupon("");
      cart.reload();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  const disabled =
    busy || cart.loading || !!cart.error || !cart.data?.items.length;
  return (
    <>
      <Feedback
        loading={cart.loading}
        error={error || cart.error}
        notice={notice}
      />
      <form
        className="s2-fields"
        onSubmit={(e) => {
          e.preventDefault();
          key.current = null;
          setApplied(coupon.trim());
          cart.reload();
        }}
      >
        <label>
          Cupón
          <input
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
            maxLength={24}
          />
        </label>
        <button disabled={busy}>Aplicar cupón</button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setApplied("");
            setCoupon("");
            key.current = null;
            cart.reload();
          }}
        >
          Quitar cupón
        </button>
      </form>
      {cart.data?.items.map((l) => (
        <article className="s2-card" key={l.id}>
          <h3>{l.name}</h3>
          <p>
            {l.provider_name} · {money(l.price_cents)} · cantidad {l.quantity}
          </p>
          <p>
            Subtotal {money(l.gross)} · descuento {money(l.discount)} · total{" "}
            {money(l.net)}
          </p>
          {l.starts_at && <p>Cita: {date(l.starts_at)}</p>}
          {(l.status !== "ACTIVE" ||
            !l.available ||
            l.approval_status !== "APPROVED") && (
            <p role="alert">No disponible</p>
          )}
          <div className="s2-actions">
            {l.kind === "KIT" && (
              <>
                <button
                  disabled={busy || l.quantity <= 1}
                  onClick={() => void mutate(l, l.quantity - 1)}
                >
                  Reducir cantidad
                </button>
                <button
                  disabled={busy || l.quantity >= Math.min(100, l.stock ?? 100)}
                  onClick={() => void mutate(l, l.quantity + 1)}
                >
                  Aumentar cantidad
                </button>
              </>
            )}
            <button disabled={busy} onClick={() => void mutate(l, 0)}>
              Quitar {l.name}
            </button>
          </div>
          {l.kind === "SERVICE" && (
            <form
              className="s2-fields"
              onSubmit={(e) => {
                e.preventDefault();
                const d = new FormData(e.currentTarget).get("newDate");
                if (d) void mutate(l, 1, new Date(String(d)).toISOString());
              }}
            >
              <label>
                Nueva fecha (hora local)
                <input type="datetime-local" name="newDate" required />
              </label>
              <button disabled={busy}>Cambiar fecha</button>
            </form>
          )}
        </article>
      ))}
      {cart.data?.items.length === 0 && <p>El carrito está vacío.</p>}
      <h2>Total: {money(cart.data?.total ?? 0)}</h2>
      <p>
        {cart.data?.balances
          .map(
            (b) =>
              (b.method === "CARD" ? "Tarjeta" : "Billetera") +
              ": " +
              money(b.balance_cents),
          )
          .join(" | ")}
      </p>
      <form className="s2-card" onSubmit={checkout}>
        <h2>Pago</h2>
        <p>Datos de pago.</p>
        <label>
          Método
          <select
            value={method}
            onChange={(e) => {
              setMethod(e.target.value);
              key.current = null;
            }}
          >
            <option value="CARD">Tarjeta</option>
            <option value="WALLET">Billetera</option>
          </select>
        </label>
        {method === "CARD" && (
          <div className="s2-fields">
            <label>
              Titular
              <input name="name" required autoComplete="off" />
            </label>
            <label>
              Número de tarjeta
              <input
                name="number"
                required
                inputMode="numeric"
                autoComplete="off"
                maxLength={30}
              />
            </label>
            <label>
              Vencimiento (MM/AAAA)
              <input
                name="expiry"
                required
                placeholder="12/2099"
                maxLength={7}
              />
            </label>
            <label>
              CVV
              <input
                name="cvv"
                required
                inputMode="numeric"
                maxLength={4}
                type="password"
                autoComplete="off"
              />
            </label>
          </div>
        )}
        <button disabled={disabled}>Confirmar pago</button>
      </form>
    </>
  );
}
export function CartPage() {
  return (
    <Screen role="CLIENT" title="Carrito de compras">
      <CartContent />
    </Screen>
  );
}
