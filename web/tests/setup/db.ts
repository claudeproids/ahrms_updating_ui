// Rebuilds the test database from the repo schema and the synthetic CSVs before the suite runs.
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import pg from 'pg'

export default async function setup() {
  const url = process.env.TEST_DATABASE_URL ?? 'postgres://postgres@localhost:5433/ahrms_test'
  if (process.env.SKIP_DB_SETUP) return
  const seedDir = process.env.SEED_DIR ?? '/tmp/ahrms-src/data/csv'
  const root = path.resolve(__dirname, '../..')
  const client = new pg.Client({ connectionString: url })
  await client.connect()
  await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;')
  const fs = await import('node:fs')
  await client.query(fs.readFileSync(path.join(root, 'scripts/schema.sql'), 'utf8'))
  await client.end()
  const env = { ...process.env, DATABASE_URL: url, SEED_DIR: seedDir, DEMO_PASSWORD: 'AhrmsDemo!2026' }
  execFileSync('node', [path.join(root, 'scripts/migrate-auth.mjs')], { env, stdio: 'ignore' })
  execFileSync('node', [path.join(root, 'scripts/seed.mjs')], { env, stdio: 'ignore' })
}
