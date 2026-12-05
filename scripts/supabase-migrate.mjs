import fs from "node:fs";
import path from "node:path";
import pg from "pg";

// The connection string comes from a project secret (SUPABASE_DB_URL) when one
// is configured, otherwise from the local, gitignored supabase.local file.
const env = fs.existsSync("supabase.local")
  ? fs.readFileSync("supabase.local", "utf8")
  : "";
const dbUrl =
  process.env.SUPABASE_DB_URL?.trim() || env.match(/^DB_URL=(.*)$/m)?.[1]?.trim();
if (!dbUrl) {
  console.error(
    "NO DB_URL — set SUPABASE_DB_URL, or add DB_URL=... to supabase.local",
  );
  process.exit(1);
}

const dir = "supabase/migrations";
// Optional file names after the command run only those migrations, e.g.
//   node scripts/supabase-migrate.mjs 0005_portal_academics.sql 0006_portal_accounts.sql
// Useful on a database that already has the earlier tables but no
// schema_migrations ledger (the 0001 files are not idempotent).
const only = process.argv.slice(2).filter((arg) => arg.endsWith(".sql"));
const files = fs
  .existsSync(dir)
  ? fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".sql") && (!only.length || only.includes(f)))
      .sort()
  : [];

const client = new pg.Client({
  connectionString: dbUrl,
  ssl: { rejectUnauthorized: false },
});
await client.connect();

await client.query(`create table if not exists schema_migrations (
  filename text primary key,
  applied_at timestamptz not null default now()
)`);

const { rows } = await client.query("select filename from schema_migrations");
const applied = new Set(rows.map((r) => r.filename));

let did = 0;
for (const f of files) {
  if (applied.has(f)) {
    console.log("skip  ", f, "(already applied)");
    continue;
  }
  const sql = fs.readFileSync(path.join(dir, f), "utf8");
  try {
    await client.query("begin");
    await client.query(sql);
    await client.query("insert into schema_migrations (filename) values ($1)", [f]);
    await client.query("commit");
    console.log("apply ", f);
    did++;
  } catch (e) {
    await client.query("rollback");
    console.error("FAILED", f, "→", e.message);
    process.exit(1);
  }
}
if (!did) console.log("nothing to apply");
await client.end();
