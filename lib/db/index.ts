import { drizzle } from 'drizzle-orm/node-postgres'
import { sql } from 'drizzle-orm'
import { Pool } from 'pg'
import * as schema from './schema'

const globalForDb = globalThis as unknown as { ahrmsPool?: Pool }

export const pool = globalForDb.ahrmsPool ?? new Pool({ connectionString: process.env.DATABASE_URL })
if (process.env.NODE_ENV !== 'production') globalForDb.ahrmsPool = pool

export const db = drizzle(pool, { schema })

/** Records are kept in Philippine local time to match the seeded data. */
export const manilaNow = sql`(now() AT TIME ZONE 'Asia/Manila')`
