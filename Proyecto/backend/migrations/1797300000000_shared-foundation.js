export const up = (pgm) => {
  pgm.sql(`
    CREATE TABLE zones (
      id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name varchar(120) NOT NULL UNIQUE
    );
    CREATE TABLE specialties (
      id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name varchar(120) NOT NULL UNIQUE
    );
    CREATE TABLE users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email varchar(254) NOT NULL UNIQUE CHECK (email = lower(trim(email))),
      password_hash text NOT NULL,
      role varchar(16) NOT NULL CHECK (role IN ('ADMIN','PROVIDER','CLIENT')),
      account_status varchar(16) NOT NULL DEFAULT 'ACTIVE'
        CHECK (account_status IN ('ACTIVE','SUSPENDED','BANNED')),
      email_verified_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE files (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      owner_user_id uuid NOT NULL REFERENCES users(id),
      original_name varchar(255) NOT NULL,
      mime_type varchar(100) NOT NULL,
      content bytea NOT NULL CHECK (octet_length(content) BETWEEN 1 AND 5242880),
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE client_profiles (
      user_id uuid PRIMARY KEY REFERENCES users(id),
      first_name varchar(100) NOT NULL,
      last_name varchar(100) NOT NULL,
      phone varchar(30) NOT NULL,
      default_address text
    );
    CREATE TABLE provider_profiles (
      user_id uuid PRIMARY KEY REFERENCES users(id),
      display_name varchar(160) NOT NULL,
      identification_type varchar(3) NOT NULL CHECK (identification_type IN ('DPI','NIT')),
      identification_number varchar(30) NOT NULL,
      phone varchar(30) NOT NULL,
      photo_file_id uuid NOT NULL REFERENCES files(id),
      zone_id integer NOT NULL REFERENCES zones(id),
      specialty_id integer NOT NULL REFERENCES specialties(id),
      approval_status varchar(16) NOT NULL DEFAULT 'PENDING'
        CHECK (approval_status IN ('PENDING','APPROVED','REJECTED')),
      approval_reason text,
      UNIQUE (identification_type, identification_number)
    );
    CREATE TABLE admin_profiles (
      user_id uuid PRIMARY KEY REFERENCES users(id),
      full_name varchar(160) NOT NULL
    );
    CREATE INDEX users_role_idx ON users(role);
    CREATE INDEX provider_profiles_approval_idx ON provider_profiles(approval_status);
    CREATE INDEX provider_profiles_zone_specialty_idx ON provider_profiles(zone_id, specialty_id);
    INSERT INTO zones (name) VALUES
      ('Chimaltenango'), ('Guatemala'), ('Sacatepéquez'), ('El Tejar'), ('Zaragoza'), ('Tecpán Guatemala');
    INSERT INTO specialties (name) VALUES
      ('Electricidad'), ('Plomería'), ('Climatización'), ('Carpintería'), ('Remodelación');
  `);
};

export const down = (pgm) => {
  pgm.sql(`
    DROP TABLE admin_profiles;
    DROP TABLE provider_profiles;
    DROP TABLE client_profiles;
    DROP TABLE files;
    DROP TABLE users;
    DROP TABLE specialties;
    DROP TABLE zones;
  `);
};
