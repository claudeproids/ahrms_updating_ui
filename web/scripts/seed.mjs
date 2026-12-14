// Loads the synthetic AHRMS CSVs (github.com/ybargs/ahrms_updating_ui, data/csv) into Postgres
// and creates a Better Auth credential login for every seeded staff account.
// Usage: SEED_DIR=path/to/data/csv DEMO_PASSWORD=... node scripts/seed.mjs
import fs from 'node:fs'
import crypto from 'node:crypto'
import pg from 'pg'
import { hashPassword } from 'better-auth/crypto'

const DIR = process.env.SEED_DIR ?? '/tmp/repo/data/csv'
const DEMO_PASSWORD = process.env.DEMO_PASSWORD
if (!DEMO_PASSWORD || DEMO_PASSWORD.length < 8) throw new Error('Set DEMO_PASSWORD (8+ chars)')

function parseCSV(text) {
  text = text.replace(/^\uFEFF/, '')
  const rows = []
  let row = [], field = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++ } else quoted = false }
      else field += c
    } else if (c === '"') quoted = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = '' }
    else field += c
  }
  if (field || row.length) { row.push(field); rows.push(row) }
  const [head, ...body] = rows.filter((r) => r.length > 1)
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] === '' ? null : r[i]])))
}

const tables = [
  ['users', 'user_id'], ['offenders', 'offender_id'], ['offense_types', 'offense_type_id'],
  ['incidents', 'incident_id'], ['incident_offenders', 'incident_offender_id'],
  ['incident_animals', 'incident_animal_id'], ['evidence', 'evidence_id'],
  ['disputes', 'dispute_id'], ['audit_logs', 'log_id'],
]

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const client = await pool.connect()
try {
  await client.query('BEGIN')
  for (const [table, pk] of tables) {
    const rows = parseCSV(fs.readFileSync(`${DIR}/${table}.csv`, 'utf8'))
    for (const r of rows) {
      if (table === 'users') r.is_active = r.is_active === '1'
      const cols = Object.keys(r)
      await client.query(
        `INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(',')}) ON CONFLICT (${pk}) DO NOTHING`,
        cols.map((c) => r[c]),
      )
    }
    await client.query(`SELECT setval(pg_get_serial_sequence('${table}','${pk}'), (SELECT MAX(${pk}) FROM ${table}))`)
    console.log(`${table}: ${rows.length}`)
  }
  const staff = (await client.query('SELECT full_name, email FROM users')).rows
  const hash = await hashPassword(DEMO_PASSWORD)
  let created = 0
  for (const u of staff) {
    const exists = await client.query('SELECT 1 FROM "user" WHERE email = $1', [u.email])
    if (exists.rowCount) continue
    const id = crypto.randomUUID()
    await client.query('INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") VALUES ($1, $2, $3, true, now(), now())', [id, u.full_name, u.email])
    await client.query(
      'INSERT INTO account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, now(), now())',
      [crypto.randomUUID(), id, 'credential', id, hash],
    )
    created++
  }
  console.log(`auth logins created: ${created}`)
  await client.query('COMMIT')
} catch (e) {
  await client.query('ROLLBACK')
  throw e
} finally {
  client.release()
  await pool.end()
}
