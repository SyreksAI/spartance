CREATE TABLE IF NOT EXISTS seller_workspace (
    id smallint PRIMARY KEY CHECK (id = 1),
    revision integer NOT NULL DEFAULT 0,
    data jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS buyer_requests (
    id uuid PRIMARY KEY,
    solution_id text NOT NULL,
    solution_name text NOT NULL,
    target_type text NOT NULL DEFAULT 'solution' CHECK (target_type IN ('solution', 'executor')),
    executor_id text,
    executor_name text,
    match_percent smallint,
    name text NOT NULL,
    contact text NOT NULL,
    kind text NOT NULL CHECK (kind IN ('demo', 'connection')),
    message text NOT NULL,
    status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'accepted', 'declined')),
    created_at timestamptz NOT NULL DEFAULT now()
);
