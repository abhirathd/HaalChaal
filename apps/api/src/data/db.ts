import postgres from "postgres";

export type Row = Record<string, unknown>;
type Param = string | number | boolean | null;

/**
 * The only door to the database: plain SQL in, rows out. Keeping it this small lets the same
 * SQL run against Supabase in production and against an in-process Postgres in the tests.
 */
export interface Db {
  /**
   * Runs one statement; `$1`, `$2`... in the text are filled from `params`.
   * Pass JSON and timestamps as strings and cast them through text (`$1::text::jsonb`): given a
   * string for a plain `::jsonb` parameter, the postgres client encodes it as JSON a second time
   * and stores a JSON string instead of an object.
   */
  query(text: string, params?: readonly Param[]): Promise<Row[]>;
  close(): Promise<void>;
}

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

/** Connects to Postgres. For Supabase, use the Session pooler string from Project > Connect. */
export function connectPostgres(databaseUrl: string): Db {
  if (!URL.canParse(databaseUrl)) {
    throw new Error("DATABASE_URL is not a valid connection string");
  }
  const url = new URL(databaseUrl);
  // `?sslmode=disable` is for a Postgres container next to the API, as in docker-compose.yml.
  const isLocal =
    LOCAL_HOSTS.includes(url.hostname) || url.searchParams.get("sslmode") === "disable";

  const sql = postgres(databaseUrl, {
    ssl: isLocal ? false : "require",
    // Supabase's transaction pooler (port 6543) does not support prepared statements.
    prepare: false,
    // `create table if not exists` sends a NOTICE for each table that is already there.
    onnotice: () => undefined,
    max: 3,
    idle_timeout: 20,
    connect_timeout: 10,
  });

  return {
    async query(text, params = []) {
      return [...(await sql.unsafe(text, [...params]))];
    },
    close: () => sql.end({ timeout: 5 }),
  };
}
