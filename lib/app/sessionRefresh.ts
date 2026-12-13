export const APP_SESSION_REFRESH_INTERVAL_MS = 10 * 60 * 1000

export type SessionRefreshState = {
  lastRefreshAt: number | null
  refreshing: boolean
}

export function shouldRefreshAppSession({
  now,
  visible,
  state,
}: {
  now: number
  visible: boolean
  state: SessionRefreshState
}): boolean {
  if (!visible || state.refreshing) return false
  return state.lastRefreshAt === null || now - state.lastRefreshAt >= APP_SESSION_REFRESH_INTERVAL_MS
}
