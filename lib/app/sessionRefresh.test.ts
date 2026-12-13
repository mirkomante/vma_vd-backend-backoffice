import assert from 'node:assert/strict'
import test from 'node:test'

import {
  APP_SESSION_REFRESH_INTERVAL_MS,
  shouldRefreshAppSession,
} from './sessionRefresh.ts'

test('rinnova alla prima attività visibile', () => {
  assert.equal(
    shouldRefreshAppSession({ now: 0, visible: true, state: { lastRefreshAt: null, refreshing: false } }),
    true,
  )
})

test('non rinnova con scheda nascosta o richiesta già in corso', () => {
  assert.equal(
    shouldRefreshAppSession({ now: 0, visible: false, state: { lastRefreshAt: null, refreshing: false } }),
    false,
  )
  assert.equal(
    shouldRefreshAppSession({ now: 0, visible: true, state: { lastRefreshAt: null, refreshing: true } }),
    false,
  )
})

test('non rinnova più di una volta ogni dieci minuti', () => {
  const state = { lastRefreshAt: 1_000, refreshing: false }
  assert.equal(
    shouldRefreshAppSession({ now: 1_000 + APP_SESSION_REFRESH_INTERVAL_MS - 1, visible: true, state }),
    false,
  )
  assert.equal(
    shouldRefreshAppSession({ now: 1_000 + APP_SESSION_REFRESH_INTERVAL_MS, visible: true, state }),
    true,
  )
})
