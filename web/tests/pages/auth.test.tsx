import { afterEach, describe, expect, it, vi } from 'vitest'
import SignInPage from '@/app/sign-in/page'
import ForgotPasswordPage from '@/app/forgot-password/page'
import { asRole } from '../helpers/session'
import { params, render } from '../helpers/render'

afterEach(() => vi.restoreAllMocks())

describe('/sign-in', () => {
  it('lists demo accounts that exist in the seeded data', async () => {
    await asRole('none')
    const { text } = render(await SignInPage({ searchParams: params({}) }))
    for (const email of ['maria.villanueva@ahrms.test', 'ricardo.santos@ahrms.test', 'bea.lopez@ahrms.test', 'leticia.granado@ahrms.test']) {
      expect(text).toContain(email)
    }
    expect(text).not.toContain('admin@ahrms.test')
  })

  it('points to the password chosen at setup instead of a fixed one', async () => {
    await asRole('none')
    const { text } = render(await SignInPage({ searchParams: params({}) }))
    expect(text).not.toContain('AhrmsDemo!2026')
    expect(text).toContain('LOGIN_PASSWORD')
  })

  it('sends a signed-in person to the dashboard', async () => {
    await asRole('ADMIN')
    await expect(SignInPage({ searchParams: params({}) })).rejects.toThrow('REDIRECT:/dashboard')
  })
})

describe('/forgot-password', () => {
  it('shares the sign-in visual shell', () => {
    const { html } = render(ForgotPasswordPage())
    expect(html).toContain('data-auth-shell')
  })
})
