import type { PoolClient } from 'pg';
import { fail } from '../auth/auth.validation.js';
import { canClientCancel } from '../sprint2/rules.js';
import { canCancel } from '../agenda/agenda.rules.js';

export async function cancelOrder(
  c: PoolClient,
  orderId: string,
  userId: string,
  actor: 'CLIENT' | 'PROVIDER',
  reason: string,
) {
  const owner = actor === 'CLIENT' ? 'client_id' : 'provider_id';
  const {
    rows: [o],
  } = await c.query(
    `SELECT o.status,o.created_at,u.email,(SELECT min(starts_at) FROM appointments WHERE order_id=o.id) AS starts_at FROM orders o JOIN users u ON u.id=o.client_id WHERE o.id=$1 AND o.${owner}=$2 FOR UPDATE OF o`,
    [orderId, userId],
  );

  if (!o) fail(404, 'Orden no encontrada');

  if (
    actor === 'CLIENT'
      ? !canClientCancel(
        o.status,
        o.starts_at ? new Date(o.starts_at) : null,
        new Date(o.created_at),
      )
      : !canCancel(o.status)
  ) {
    fail(409, 'Ya no es posible cancelar esta orden');
  }

  const {
    rows: [payment],
  } = await c.query(
    'SELECT * FROM payments WHERE order_id=$1 FOR UPDATE',
    [orderId],
  );

  if (payment && !payment.refunded_at) {
    const { rows: items } = await c.query(
      'SELECT catalog_item_id,sum(quantity)::int AS quantity FROM order_items WHERE order_id=$1 AND stock_debited GROUP BY catalog_item_id ORDER BY catalog_item_id',
      [orderId],
    );

    for (const item of items) {
      await c.query(
        'UPDATE catalog_items SET stock=stock+$2,updated_at=now() WHERE id=$1 AND stock IS NOT NULL',
        [item.catalog_item_id, item.quantity],
      );
    }

    await c.query(
      'UPDATE payment_accounts SET balance_cents=balance_cents+$3 WHERE client_id=$1 AND method=$2',
      [payment.client_id, payment.method, payment.amount_cents],
    );
    await c.query(
      'UPDATE payments SET refunded_at=now() WHERE order_id=$1',
      [orderId],
    );
  }

  await c.query(
    "UPDATE orders SET status='CANCELLED',cancellation_reason=$2,updated_at=now() WHERE id=$1",
    [orderId, reason],
  );
  await c.query(
    "UPDATE appointments SET status='CANCELLED' WHERE order_id=$1",
    [orderId],
  );
  await c.query(
    'UPDATE commissions SET reversed_at=now() WHERE order_id=$1 AND reversed_at IS NULL',
    [orderId],
  );

  return {
    email: o.email as string,
    refunded: !!payment,
    amount: payment?.amount_cents ?? 0,
  };
}
