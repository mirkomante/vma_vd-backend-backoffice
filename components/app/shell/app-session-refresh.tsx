'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

import { shouldRefreshAppSession, type SessionRefreshState } from '@/lib/app/sessionRefresh'

type RefreshResponse = {
  user?: { active?: boolean } | null
}

export function AppSessionRefresh() {
  const router = useRouter()

  useEffect(() => {
    const state: SessionRefreshState = { lastRefreshAt: null, refreshing: false }
    let stopped = false
    let controller: AbortController | null = null

    const refresh = async () => {
      const now = Date.now()
      if (!shouldRefreshAppSession({
        now,
        visible: document.visibilityState === 'visible',
        state,
      })) return

      state.refreshing = true
      controller = new AbortController()
      try {
        const response = await fetch('/api/users/refresh-token', {
          method: 'POST',
          credentials: 'same-origin',
          signal: controller.signal,
        })
        if (stopped) return
        if (response.status === 401 || response.status === 403) {
          router.replace('/app/login')
          return
        }
        if (!response.ok) return
        const body = (await response.json()) as RefreshResponse
        if (body.user?.active === false) {
          router.replace('/app/login')
          return
        }
        state.lastRefreshAt = now
      } catch (error) {
        if (!stopped && error instanceof DOMException && error.name === 'AbortError') return
      } finally {
        state.refreshing = false
      }
    }

    const onActivity = () => void refresh()
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void refresh()
    }

    window.addEventListener('pointerdown', onActivity, { passive: true })
    window.addEventListener('keydown', onActivity)
    window.addEventListener('touchstart', onActivity, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    void refresh()

    return () => {
      stopped = true
      controller?.abort()
      window.removeEventListener('pointerdown', onActivity)
      window.removeEventListener('keydown', onActivity)
      window.removeEventListener('touchstart', onActivity)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [router])

  return null
}
