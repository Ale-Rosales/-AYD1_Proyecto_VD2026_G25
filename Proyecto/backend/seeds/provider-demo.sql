BEGIN;
CREATE TEMP TABLE fixture_context ON COMMIT DROP AS
 SELECT p.user_id AS provider_id,c.user_id AS client_id,i.id AS item_id,i.name,i.duration_minutes,i.price_cents
 FROM provider_profiles p JOIN users pu ON pu.id=p.user_id
 CROSS JOIN client_profiles c JOIN users cu ON cu.id=c.user_id
 JOIN catalog_items i ON i.provider_id=p.user_id
 WHERE pu.email=:'provider_email' AND cu.email=:'client_email' AND p.approval_status='APPROVED' AND pu.email_verified_at IS NOT NULL AND cu.email_verified_at IS NOT NULL AND i.kind='SERVICE' AND i.status='ACTIVE'
 ORDER BY i.created_at LIMIT 1;
DO $$ BEGIN
 IF (SELECT count(*) FROM fixture_context)<>1 THEN RAISE EXCEPTION 'Se requiere proveedor aprobado, cliente verificado y servicio activo'; END IF;
 IF EXISTS(SELECT 1 FROM orders o JOIN order_items i ON i.order_id=o.id JOIN fixture_context f ON o.provider_id=f.provider_id AND o.client_id=f.client_id WHERE i.item_name LIKE '[FIXTURE]%') THEN RAISE EXCEPTION 'Fixture ya creado para este par';END IF;
END $$;
CREATE TEMP TABLE fixture_orders (id uuid,status text) ON COMMIT DROP;
WITH created AS (INSERT INTO orders(provider_id,client_id,status,total_cents) SELECT provider_id,client_id,status,price_cents FROM fixture_context CROSS JOIN (VALUES ('ACTIVE'),('COMPLETED')) t(status) RETURNING id,status) INSERT INTO fixture_orders SELECT id,status FROM created;
INSERT INTO order_items(order_id,catalog_item_id,item_name,kind,quantity,unit_price_cents) SELECT o.id,f.item_id,left('[FIXTURE] '||f.name,160),'SERVICE',1,f.price_cents FROM fixture_orders o CROSS JOIN fixture_context f;
INSERT INTO appointments(order_id,provider_id,starts_at,ends_at,status)
 SELECT o.id,f.provider_id,s.start_at,s.start_at+f.duration_minutes*interval '1 minute',o.status FROM fixture_orders o CROSS JOIN fixture_context f CROSS JOIN LATERAL (SELECT CASE WHEN o.status='ACTIVE' THEN now()+interval '2 days' ELSE now()-interval '2 days' END AS start_at) s;
INSERT INTO commissions(order_id,provider_cents,platform_cents) SELECT o.id,f.price_cents-round(f.price_cents*0.15)::integer,round(f.price_cents*0.15)::integer FROM fixture_orders o CROSS JOIN fixture_context f;
INSERT INTO reviews(order_id,rating,comment) SELECT id,5,'[FIXTURE] Excelente servicio de prueba' FROM fixture_orders WHERE status='COMPLETED';
INSERT INTO incidents(order_id,description) SELECT id,'[FIXTURE] Incidente de prueba para consulta del proveedor' FROM fixture_orders WHERE status='COMPLETED';
COMMIT;
