import { afterEach, describe, expect, it, vi } from 'vitest'
import { pool } from '@/lib/db'
import { asRole } from '../helpers/session'
import { createStaff, updateOwnName } from '@/app/actions/users'

afterEach(() => vi.restoreAllMocks())

describe('createStaff', () => {
  it('creates a staff record with a credential login when an admin asks', async () => {
    await asRole('ADMIN')
    const result = await createStaff({
      fullName: 'Test Officer',
      email: 'test.officer@ahrms.test',
      role: 'POLICE_OFFICER',
      organizationName: 'Test Station',
      temporaryPassword: 'Temporary!2026',
    })
    expect(result).toEqual({ ok: true, message: expect.stringContaining('Test Officer') })
    const { rows } = await pool.query(
      `select a."providerId" from "user" u join account a on a."userId" = u.id where u.email = 'test.officer@ahrms.test'`,
    )
    expect(rows).toEqual([{ providerId: 'credential' }])
  })

  it('refuses non-administrators', async () => {
    await asRole('REVIEWER')
    const result = await createStaff({
      fullName: 'Nope',
      email: 'nope@ahrms.test',
      role: 'ADMIN',
      organizationName: '',
      temporaryPassword: 'Temporary!2026',
    })
    expect(result.ok).toBe(false)
  })
})

describe('updateOwnName', () => {
  it('rejects a name shorter than three characters', async () => {
    await asRole('SHELTER_STAFF')
    expect(await updateOwnName('ab')).toEqual({ ok: false, error: 'Enter your full name.' })
  })
})
