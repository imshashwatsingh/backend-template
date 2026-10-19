/*
    Users Table Schema

    CREATE TABLE users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        email text UNIQUE NOT NULL,
        full_name text NOT NULL,
        password_hash text NOT NULL,
        role text NOT NULL DEFAULT 'user',
        refresh_token text,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
    );
*/
