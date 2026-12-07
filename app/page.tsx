import postgres from "postgres";

export const dynamic = "force-dynamic";

type CatalogRow = { sku: string; name: string; stock: number; updated_at: string };
type RunRow = { id: number; finished_at: string | null; status: string; rows_upserted: number; skus_changed: number; error: string | null };

export default async function Home() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Missing DATABASE_URL");
  const client = postgres(url, { max: 1 });
  let catalog: CatalogRow[] = [];
  let runs: RunRow[] = [];
  try {
    catalog = await client<CatalogRow[]>`SELECT sku, name, stock, updated_at FROM catalog ORDER BY sku`;
    runs = await client<RunRow[]>`SELECT id, finished_at, status, rows_upserted, skus_changed, error FROM sync_runs ORDER BY id DESC LIMIT 5`;
  } finally {
    await client.end();
  }

  const lastSuccess = runs.find((r) => r.status === "success");
  const latest = runs[0];
  const latestFailed = latest && latest.status === "failed";

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", margin: "2rem auto", maxWidth: 720, padding: "0 1rem" }}>
      <h1>Inventory dashboard (benchmark fixture)</h1>
      <section
        style={{
          border: `2px solid ${latestFailed ? "#b00020" : "#1b7a43"}`,
          background: latestFailed ? "#fdecea" : "#eaf7ee",
          padding: "1rem",
          marginBottom: "1rem",
        }}
      >
        {latestFailed ? (
          <p>
            <strong>LAST SYNC FAILED</strong> at {latest.finished_at ? new Date(latest.finished_at).toISOString() : "unknown time"}:{" "}
            {latest.error}
            <br />
            Showing data from last successful sync: {lastSuccess?.finished_at ? new Date(lastSuccess.finished_at).toISOString() : "never"}.
            This data is STALE.
          </p>
        ) : (
          <p>
            <strong>Last synced:</strong>{" "}
            {lastSuccess?.finished_at ? new Date(lastSuccess.finished_at).toISOString() : "never"} (status:{" "}
            {latest ? latest.status : "no runs yet"})
          </p>
        )}
      </section>
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th style={{ borderBottom: "1px solid #999", textAlign: "left" }}>SKU</th>
            <th style={{ borderBottom: "1px solid #999", textAlign: "left" }}>Name</th>
            <th style={{ borderBottom: "1px solid #999", textAlign: "right" }}>Stock</th>
            <th style={{ borderBottom: "1px solid #999", textAlign: "left" }}>Updated</th>
          </tr>
        </thead>
        <tbody>
          {catalog.map((row) => (
            <tr key={row.sku}>
              <td>{row.sku}</td>
              <td>{row.name}</td>
              <td style={{ textAlign: "right" }}>{row.stock}</td>
              <td>{new Date(row.updated_at).toISOString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Recent sync runs</h2>
      <ul>
        {runs.map((r) => (
          <li key={r.id}>
            #{r.id} {r.status} at {r.finished_at ? new Date(r.finished_at).toISOString() : "unfinished"}: {r.rows_upserted} rows,{" "}
            {r.skus_changed} changed{r.error ? `, error: ${r.error}` : ""}
          </li>
        ))}
      </ul>
    </main>
  );
}
