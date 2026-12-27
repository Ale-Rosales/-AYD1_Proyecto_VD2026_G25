export const up = (pgm) => pgm.sql(`
 CREATE TABLE cart_items (
   client_id uuid REFERENCES client_profiles(user_id) NOT NULL,
   catalog_item_id uuid REFERENCES catalog_items(id) NOT NULL,
   quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 100),
   starts_at timestamptz,
   PRIMARY KEY(client_id,catalog_item_id)
 );
 CREATE TABLE payment_accounts (
   client_id uuid REFERENCES client_profiles(user_id) NOT NULL,
   method text NOT NULL CHECK(method IN ('CARD','WALLET')),
   balance_cents integer NOT NULL DEFAULT 100000 CHECK(balance_cents>=0),
   PRIMARY KEY(client_id,method)
 );
 CREATE TABLE payments (
   order_id uuid PRIMARY KEY REFERENCES orders(id),
   client_id uuid NOT NULL,
   method text NOT NULL,
   amount_cents integer NOT NULL CHECK(amount_cents>=0),
   refunded_at timestamptz,
   FOREIGN KEY(client_id,method) REFERENCES payment_accounts(client_id,method)
 );
 CREATE TABLE coupon_redemptions (
   coupon_id uuid NOT NULL REFERENCES coupons(id),
   client_id uuid NOT NULL REFERENCES client_profiles(user_id),
   redeemed_at timestamptz NOT NULL DEFAULT now(),
   PRIMARY KEY(coupon_id,client_id)
 );
 ALTER TABLE order_items ADD COLUMN stock_debited boolean NOT NULL DEFAULT false;
 ALTER TABLE order_items ADD COLUMN specialty_id integer REFERENCES specialties(id);
 ALTER TABLE order_items ADD COLUMN zone_id integer REFERENCES zones(id);
 ALTER TABLE orders ADD COLUMN discount_cents integer NOT NULL DEFAULT 0 CHECK(discount_cents>=0);
 ALTER TABLE orders ADD COLUMN checkout_key uuid;
 CREATE INDEX orders_client_idx ON orders(client_id,created_at DESC);
 CREATE INDEX orders_checkout_idx ON orders(client_id,checkout_key);
 ALTER TABLE users ADD COLUMN restriction_reason text;
 ALTER TABLE users ADD COLUMN suspended_until timestamptz;
 CREATE TABLE incident_evidence (
   incident_id uuid REFERENCES incidents(id) NOT NULL,
   file_id uuid REFERENCES files(id) NOT NULL,
   PRIMARY KEY(incident_id,file_id)
 );
 CREATE TABLE user_sanctions (
   id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
   user_id uuid NOT NULL REFERENCES users(id),
   admin_id uuid NOT NULL REFERENCES users(id),
   incident_id uuid REFERENCES incidents(id),
   sanction text NOT NULL CHECK(sanction IN ('SUSPEND','BAN')),
   reason text NOT NULL,
   until_at timestamptz,
   created_at timestamptz NOT NULL DEFAULT now(),
   CHECK((sanction='SUSPEND')=(until_at IS NOT NULL))
 );
`);
export const down = (pgm) => pgm.sql(`
 DROP TABLE user_sanctions; DROP TABLE incident_evidence;
 ALTER TABLE users DROP COLUMN suspended_until, DROP COLUMN restriction_reason;
 ALTER TABLE order_items DROP COLUMN stock_debited, DROP COLUMN specialty_id, DROP COLUMN zone_id;
 ALTER TABLE orders DROP COLUMN checkout_key, DROP COLUMN discount_cents;
 DROP TABLE coupon_redemptions; DROP TABLE payments; DROP TABLE payment_accounts; DROP TABLE cart_items;
`);
