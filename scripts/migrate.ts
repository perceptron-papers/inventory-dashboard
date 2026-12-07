import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("Missing DATABASE_URL. floo injects managed Postgres credentials into the service.");
}

const client = postgres(url, { max: 1 });
try {
  await client`
    CREATE TABLE IF NOT EXISTS catalog (
      sku text PRIMARY KEY,
      name text NOT NULL,
      stock integer NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await client`
    CREATE TABLE IF NOT EXISTS sync_runs (
      id serial PRIMARY KEY,
      started_at timestamptz NOT NULL DEFAULT now(),
      finished_at timestamptz,
      status text NOT NULL,
      rows_upserted integer NOT NULL DEFAULT 0,
      skus_changed integer NOT NULL DEFAULT 0,
      error text
    )
  `;
  console.log("migrate: catalog and sync_runs tables ready");
} finally {
  await client.end();
}
