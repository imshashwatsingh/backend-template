import pg from "pg";

const { Pool } = pg;

/**
 * pg-connection-string currently treats the sslmode values `prefer`, `require`
 * and `verify-ca` as aliases of `verify-full` and emits a deprecation warning
 * for them. Make the intent explicit so the warning is not printed while
 * keeping the exact same TLS behavior.
 */
const normalizeSslMode = (connectionString) => {
  if (!connectionString) return connectionString;

  return connectionString.replace(
    /([?&]sslmode=)(prefer|require|verify-ca)(?=&|$)/,
    "$1verify-full"
  );
};

const postgres = new Pool({
  connectionString: normalizeSslMode(process.env.DATABASE_URL),
  ssl:
    process.env.NODE_ENV === "production"
      ? {
          rejectUnauthorized: false,
        }
      : false,
});

// Log that the pool has been initialized. Connections are established lazily,
// so the first successful connection is reported by the "connect" handler below.
console.log(`[${new Date().toISOString()}] Database pool initialized`);

// Handle pool errors gracefully so a broken idle client never crashes the app.
postgres.on("error", (err) => {
  console.error("Unexpected error on idle client", err);
});

// Log when a new client successfully connects to PostgreSQL.
postgres.on("connect", () => {
  console.log(`[${new Date().toISOString()}] Database connected`);
});

export default postgres;
