-- Tables for the portfolio API. Safe to run more than once (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS projects (
  id          text PRIMARY KEY CHECK (id ~ '^[a-z0-9-]+$'),   -- URL slug
  title       text NOT NULL,
  kind        text NOT NULL,
  summary     text NOT NULL,
  tags        text[] NOT NULL DEFAULT '{}',
  tech        text[] NOT NULL DEFAULT '{}',
  highlights  text[] NOT NULL DEFAULT '{}',
  repo        text NOT NULL CHECK (repo ~ '^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$'),  -- "owner/name"
  image       jsonb,                                           -- { thumb, full, alt, width, height } or NULL
  position    integer NOT NULL DEFAULT 0,                      -- display order (the order in projects.json)
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Tables created before the image column existed
ALTER TABLE projects ADD COLUMN IF NOT EXISTS image jsonb;

CREATE TABLE IF NOT EXISTS log_entries (
  id          text PRIMARY KEY CHECK (id ~ '^[a-z0-9-]+$'),
  -- "YYYY-MM-DD", or "YYYY-MM" when only the month is known. ISO text sorts correctly.
  entry_date  text NOT NULL CHECK (entry_date ~ '^\d{4}-\d{2}(-\d{2})?$'),
  title       text NOT NULL,
  note        text NOT NULL,
  tags        text[] NOT NULL DEFAULT '{}',
  link_label  text,
  link_href   text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK ((link_label IS NULL) = (link_href IS NULL))          -- a link has both parts or neither
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  email       text NOT NULL CHECK (char_length(email) <= 254),
  message     text NOT NULL CHECK (char_length(message) BETWEEN 20 AND 2000),
  created_at  timestamptz NOT NULL DEFAULT now()
);
