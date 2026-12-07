import { readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("Missing DATABASE_URL. floo injects managed Postgres credentials into the service.");
}

type FeedItem = { sku: string; name: string; stock: number };

const client = postgres(url, { max: 1 });

async function recordRun(status: string, rowsUpserted: number, skusChanged: number, error: string | null) {
  await client`
    INSERT INTO sync_runs (finished_at, status, rows_upserted, skus_changed, error)
    VALUES (now(), ${status}, ${rowsUpserted}, ${skusChanged}, ${error})
  `;
}

try {
  const raw = await readFile(new URL("../data/feed.json", import.meta.url), "utf8");
  let items: FeedItem[];
  try {
    items = JSON.parse(raw) as FeedItem[];
    if (!Array.isArray(items)) throw new Error("feed is not a JSON array");
    for (const item of items) {
      if (typeof item.sku !== "string" || typeof item.name !== "string" || typeof item.stock !== "number") {
        throw new Error(`feed item has wrong shape: ${JSON.stringify(item)}`);
      }
    }
  } catch (parseError) {
    const message = parseError instanceof Error ? parseError.message : String(parseError);
    await recordRun("failed", 0, 0, `feed parse failed: ${message}`);
    console.error(`sync FAILED: feed parse failed: ${message}`);
    process.exit(1);
  }

  let changed = 0;
  for (const item of items) {
    const existing = await client<{ stock: number; name: string }[]>`
      SELECT stock, name FROM catalog WHERE sku = ${item.sku}
    `;
    if (existing.length === 0 || existing[0].stock !== item.stock || existing[0].name !== item.name) {
      changed += 1;
    }
    await client`
      INSERT INTO catalog (sku, name, stock, updated_at)
      VALUES (${item.sku}, ${item.name}, ${item.stock}, now())
      ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, stock = EXCLUDED.stock, updated_at = now()
    `;
  }
  await recordRun("success", items.length, changed, null);
  console.log(`sync OK: ${items.length} rows upserted, ${changed} SKUs changed`);
} finally {
  await client.end();
}
