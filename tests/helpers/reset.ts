import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { pool } from '@/lib/db'

/** Restores the seeded records after a test file that writes, so later files see the repo's data again. */
export async function resetDb() {
  await pool.query(
    `TRUNCATE audit_logs, disputes, evidence, incident_animals, incident_offenders, incidents, offense_types, offenders, users,
      session, account, verification, "user" RESTART IDENTITY CASCADE`,
  )
  const root = path.resolve(__dirname, '../..')
  execFileSync('node', [path.join(root, 'scripts/seed.mjs')], {
    env: { ...process.env, SEED_DIR: process.env.SEED_DIR ?? '/tmp/ahrms-src/data/csv', DEMO_PASSWORD: 'AhrmsDemo!2026' },
    stdio: 'ignore',
  })
}
