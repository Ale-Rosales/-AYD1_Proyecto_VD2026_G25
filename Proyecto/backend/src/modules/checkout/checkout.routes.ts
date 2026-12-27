import type { FastifyInstance } from 'fastify';
import { requireRole } from '../auth/auth.guard.js';
import { fail, object, uuid } from '../auth/auth.validation.js';
import { transaction } from '../auth/auth.db.js';
import { commission, reservationStart } from '../sprint2/rules.js';
import { assertAvailable,cartLines,createAccounts,lockClient,quote } from './cart.routes.js';
import { checkBalance,paymentMethod,validateCard } from './payment.rules.js';
export async function checkoutRoutes(app:FastifyInstance) {
  app.post('/api/v1/client/checkout',{preHandler:requireRole('CLIENT')},async req=>{
    const data=object(req.body),client=req.authUser.id,key=uuid(data.checkoutKey);
    try {
      return await transaction(app.db,async c=>{
        await lockClient(c,client);
        const prior=await c.query('SELECT id,total_cents FROM orders WHERE client_id=$1 AND checkout_key=$2 ORDER BY id',[client,key]);
        if(prior.rowCount)return {orders:prior.rows.map(r=>r.id),total:prior.rows.reduce((n,r)=>n+r.total_cents,0)};
        const method=paymentMethod(data.method);
        if(method==='CARD')validateCard(data.card);
        const lines=await cartLines(c,client,true);
        if(!lines.length)fail(400,'El carrito está vacío');
        lines.forEach(l=>{assertAvailable(l);if(l.kind==='SERVICE')reservationStart(l.starts_at?.toISOString());});
        const result=await quote(c,client,lines,data.coupon,true);
        if(data.expectedTotal!==result.total)fail(409,'Los precios cambiaron. Actualiza el carrito');
        await createAccounts(c,client);
        const {rows:[account]}=await c.query('SELECT balance_cents FROM payment_accounts WHERE client_id=$1 AND method=$2 FOR UPDATE',[client,method]);
        checkBalance(account.balance_cents,result.total);
        await c.query('UPDATE payment_accounts SET balance_cents=balance_cents-$3 WHERE client_id=$1 AND method=$2',[client,method,result.total]);
        const orders:string[]=[];
        for(const l of result.items) {
          const {rows:[order]}=await c.query('INSERT INTO orders(provider_id,client_id,total_cents,discount_cents,checkout_key) VALUES($1,$2,$3,$4,$5) RETURNING id',[l.provider_id,client,l.net,l.discount,key]);
          orders.push(order.id);
          await c.query('INSERT INTO order_items(order_id,catalog_item_id,item_name,kind,quantity,unit_price_cents,stock_debited,specialty_id,zone_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)',[order.id,l.id,l.name,l.kind,l.quantity,l.price_cents,l.stock!==null,l.specialty_id,l.zone_id]);
          if(l.stock!==null)await c.query('UPDATE catalog_items SET stock=stock-$2,updated_at=now() WHERE id=$1',[l.id,l.quantity]);
          if(l.kind==='SERVICE')await c.query("INSERT INTO appointments(order_id,provider_id,starts_at,ends_at,status) VALUES($1,$2,$3,$3::timestamptz+($4::int*interval '1 minute'),'ACTIVE')",[order.id,l.provider_id,l.starts_at,l.duration_minutes]);
          const split=commission(l.net);
          await c.query('INSERT INTO commissions(order_id,provider_cents,platform_cents) VALUES($1,$2,$3)',[order.id,split.provider,split.platform]);
          await c.query('INSERT INTO payments(order_id,client_id,method,amount_cents) VALUES($1,$2,$3,$4)',[order.id,client,method,l.net]);
        }
        if(result.couponId)await c.query('INSERT INTO coupon_redemptions(coupon_id,client_id) VALUES($1,$2)',[result.couponId,client]);
        await c.query('DELETE FROM cart_items WHERE client_id=$1',[client]);
        return {orders,total:result.total};
      });
    } catch(error) {
      if((error as {code?:string}).code==='23P01')fail(409,'La cita se acaba de ocupar. Selecciona otro horario');
      throw error;
    }
  });
}
