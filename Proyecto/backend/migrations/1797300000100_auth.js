export const up = (pgm) => pgm.sql(`
 CREATE TABLE verification_tokens (
   id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
   user_id uuid NOT NULL REFERENCES users(id),
   purpose text NOT NULL CHECK (purpose IN ('EMAIL','ADMIN_2FA')),
   digest text NOT NULL, expires_at timestamptz NOT NULL,
   attempts integer NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
   used_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
 );
 CREATE INDEX verification_user_idx ON verification_tokens(user_id,purpose);
 CREATE TABLE sessions (
   id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
   user_id uuid NOT NULL REFERENCES users(id),
   expires_at timestamptz NOT NULL, revoked_at timestamptz,
   created_at timestamptz NOT NULL DEFAULT now()
 );
 CREATE INDEX sessions_user_idx ON sessions(user_id);
`);
export const down = (pgm) => pgm.sql('DROP TABLE sessions; DROP TABLE verification_tokens;');
