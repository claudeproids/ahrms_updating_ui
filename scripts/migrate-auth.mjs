// Creates or updates Better Auth's own tables (user, session, account, verification)
// using Better Auth's migration API, with the same options that matter to the schema as lib/auth.ts.
// Usage: DATABASE_URL=... node scripts/migrate-auth.mjs
import pg from 'pg'
import { betterAuth } from 'better-auth'
import { getMigrations } from 'better-auth/db/migration'

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const options = { database: pool, emailAndPassword: { enabled: true } }
betterAuth(options)
const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(options)
console.log('tables to create:', toBeCreated.map((t) => t.table).join(', ') || 'none')
console.log('tables to alter:', toBeAdded.map((t) => t.table).join(', ') || 'none')
await runMigrations()
await pool.end()
