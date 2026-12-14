'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import type { ActionResult } from '@/lib/session'

/**
 * Runs an existing server action, shows its message or error as a toast, keeps the error for inline display,
 * and refreshes server-rendered data after a success.
 */
export function useAction() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function run(action: () => Promise<ActionResult>, onOk?: () => void) {
    setError(null)
    startTransition(async () => {
      try {
        const result = await action()
        if (result.ok) {
          toast.success(result.message ?? 'Saved.')
          onOk?.()
          router.refresh()
        } else {
          setError(result.error)
          toast.error(result.error)
        }
      } catch {
        const message = 'Something went wrong while saving. Try again.'
        setError(message)
        toast.error(message)
      }
    })
  }

  return { pending, error, setError, run }
}
