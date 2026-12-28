export const up=(pgm)=>pgm.sql(`
 CREATE EXTENSION IF NOT EXISTS btree_gist;
 CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES provider_profiles(user_id),
  client_id uuid NOT NULL REFERENCES client_profiles(user_id),
  status text NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE','IN_PROGRESS','COMPLETED','CANCELLED')),
  total_cents integer NOT NULL CHECK(total_cents>=0),
  cancellation_reason text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(id,provider_id)
 );
 CREATE INDEX orders_provider_status_idx ON orders(provider_id,status);
 CREATE TABLE order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id),
  catalog_item_id uuid NOT NULL REFERENCES catalog_items(id),
  item_name varchar(160) NOT NULL,
  kind text NOT NULL CHECK(kind IN ('SERVICE','KIT')),
  quantity integer NOT NULL CHECK(quantity>0),
  unit_price_cents integer NOT NULL CHECK(unit_price_cents>=0)
 );
 CREATE TABLE appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL, provider_id uuid NOT NULL,
  starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
  status text NOT NULL CHECK(status IN ('ACTIVE','IN_PROGRESS','COMPLETED','CANCELLED')),
  FOREIGN KEY(order_id,provider_id) REFERENCES orders(id,provider_id),
  CHECK(ends_at>starts_at),
  EXCLUDE USING gist(provider_id WITH =,tstzrange(starts_at,ends_at,'[)') WITH &&) WHERE(status IN ('ACTIVE','IN_PROGRESS'))
 );
 CREATE INDEX appointments_provider_start_idx ON appointments(provider_id,starts_at);
 CREATE TABLE commissions (
  order_id uuid PRIMARY KEY REFERENCES orders(id),
  provider_cents integer NOT NULL CHECK(provider_cents>=0),
  platform_cents integer NOT NULL CHECK(platform_cents>=0),
  reversed_at timestamptz
 );
 CREATE TABLE reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES orders(id),
  rating smallint NOT NULL CHECK(rating BETWEEN 1 AND 5),
  comment text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
 );
 CREATE TABLE review_replies (
  review_id uuid PRIMARY KEY REFERENCES reviews(id),
  reply text NOT NULL CHECK(length(reply) BETWEEN 1 AND 2000),
  updated_at timestamptz NOT NULL DEFAULT now()
 );
 CREATE TABLE incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id),
  description text NOT NULL,
  status text NOT NULL DEFAULT 'SUBMITTED' CHECK(status IN ('SUBMITTED','IN_REVIEW','ACCEPTED','REJECTED')),
  created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now()
 );
`);
export const down=(pgm)=>pgm.sql('DROP TABLE incidents; DROP TABLE review_replies; DROP TABLE reviews; DROP TABLE commissions; DROP TABLE appointments; DROP TABLE order_items; DROP TABLE orders;');
