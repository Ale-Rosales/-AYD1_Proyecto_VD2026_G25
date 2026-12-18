export const up = (pgm) =>
  pgm.sql(`
    CREATE TABLE catalog_items (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      provider_id uuid NOT NULL REFERENCES provider_profiles(user_id),
      name varchar(160) NOT NULL,
      description text NOT NULL DEFAULT '',
      kind text NOT NULL CHECK(kind IN ('SERVICE', 'KIT')),
      specialty_id integer NOT NULL REFERENCES specialties(id),
      zone_id integer NOT NULL REFERENCES zones(id),
      duration_minutes integer NOT NULL,
      price_cents integer NOT NULL CHECK(price_cents BETWEEN 1 AND 100000000),
      stock integer CHECK(stock BETWEEN 0 AND 1000000),
      photo_file_id uuid NOT NULL REFERENCES files(id),
      status text NOT NULL DEFAULT 'ACTIVE'
        CHECK(status IN ('ACTIVE', 'SUSPENDED', 'DELETED')),
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      CHECK(
        (kind = 'SERVICE' AND duration_minutes BETWEEN 1 AND 1440)
        OR
        (kind = 'KIT' AND duration_minutes = 0 AND stock IS NOT NULL)
      )
    );

    CREATE INDEX catalog_provider_status_idx
      ON catalog_items(provider_id, status);

    CREATE INDEX catalog_reference_idx
      ON catalog_items(zone_id, specialty_id, status);
  `);

export const down = (pgm) => pgm.sql('DROP TABLE catalog_items;');
