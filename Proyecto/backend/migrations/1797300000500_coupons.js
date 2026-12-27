export const up = (pgm) =>
  pgm.sql(`
 CREATE TABLE coupons (
   id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
   provider_id uuid NOT NULL REFERENCES provider_profiles(user_id),
   code varchar(24) NOT NULL UNIQUE CHECK (code ~ '^[A-Z0-9][A-Z0-9_-]{2,23}$'),
   discount_percent smallint NOT NULL CHECK (discount_percent BETWEEN 1 AND 100),
   starts_on date NOT NULL,
   ends_on date NOT NULL CHECK (ends_on >= starts_on),
   enabled boolean NOT NULL DEFAULT true,
   created_at timestamptz NOT NULL DEFAULT now(),
   updated_at timestamptz NOT NULL DEFAULT now()
 );
 CREATE INDEX coupons_provider_idx ON coupons(provider_id, created_at DESC);
`);
export const down = (pgm) => pgm.sql("DROP TABLE coupons;");
