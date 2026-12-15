// Creates or updates Better Auth's own tables (user, session, account, verification) in the AHRMS
// MySQL database, using Better Auth's migration API with the options that matter to the schema.
// The group's 9 tables are not touched.
// Usage: DATABASE_URL=mysql://root:@localhost:3306/ahrms node scripts/migrate-auth.mjs
import mysql from 'mysql2/promise'
import { betterAuth } from 'better-auth'
import { getMigrations } from 'better-auth/db/migration'

const pool = mysql.createPool({ uri: process.env.DATABASE_URL })
const options = { database: pool, emailAndPassword: { enabled: true } }
betterAuth(options)
const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(options)
console.log('tables to create:', toBeCreated.map((t) => t.table).join(', ') || 'none')
console.log('tables to alter:', toBeAdded.map((t) => t.table).join(', ') || 'none')
await runMigrations()
await pool.end()
