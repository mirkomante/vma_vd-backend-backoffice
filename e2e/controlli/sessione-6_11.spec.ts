import { expect } from '@playwright/test'

import { test } from '../fixtures'
import { projectTag } from '../lib/matrix-projects'
import {
  deleteTestUser,
  generateTestPassword,
  provisionTestUser,
} from '../lib/provision-test-user'

test.describe.configure({ mode: 'serial' })

test(`6.11 sessione: rinnovo durante l’uso, inattivo e uscita definitiva ${projectTag('notebook-1280-chiaro')}`, async ({ page, payloadWorker }) => {
  test.skip(
    test.info().project.name !== 'notebook-1280-chiaro',
    'prova sessione singola sul profilo notebook chiaro',
  )

  const refreshResponses: number[] = []
  page.on('response', (response) => {
    if (response.url().endsWith('/api/users/refresh-token')) {
      refreshResponses.push(response.status())
    }
  })

  const password = generateTestPassword()
  const created = await provisionTestUser(payloadWorker, password)
  await page.context().clearCookies()
  await page.goto('/app/login', { waitUntil: 'domcontentloaded' })
  await page.getByLabel('Email').fill(created.email)
  await page.getByLabel('Password').fill(password)

  let temporaryFailure = true
  await page.route('**/api/users/refresh-token', async (route) => {
    if (temporaryFailure) {
      await route.fulfill({ status: 500, contentType: 'application/json', body: '{}' })
      return
    }
    await route.continue()
  })
  const failedRefresh = page.waitForResponse((response) =>
    response.url().endsWith('/api/users/refresh-token'),
  )
  await page.getByRole('button', { name: 'Accedi' }).click()
  await page.waitForURL(/\/app\/?$/)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect((await failedRefresh).status()).toBe(500)
  await expect(page).toHaveURL(/\/app\/?$/)

  temporaryFailure = false
  const refresh = page.waitForResponse((response) =>
    response.url().endsWith('/api/users/refresh-token'),
  )
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointerdown')))
  await expect((await refresh).status()).toBe(200)
  await page.unroute('**/api/users/refresh-token')
  const renewedCookie = (await page.context().cookies()).find((cookie) => cookie.name === 'payload-token')
  expect(renewedCookie?.expires ?? 0).toBeGreaterThan(Date.now() / 1000 + 60 * 60)

  const callsAfterNavigation = refreshResponses.length
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
    window.dispatchEvent(new PointerEvent('pointerdown'))
  })
  await page.waitForTimeout(300)
  expect(refreshResponses).toHaveLength(callsAfterNavigation)

  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' })
    document.dispatchEvent(new Event('visibilitychange'))
    window.dispatchEvent(new PointerEvent('pointerdown'))
  })
  await page.waitForTimeout(300)
  expect(refreshResponses).toHaveLength(callsAfterNavigation)

  await payloadWorker.update({
    collection: 'users',
    id: created.id,
    overrideAccess: true,
    depth: 0,
    data: { active: false },
  })
  try {
    const inactiveRefresh = await page.request.post('/api/users/refresh-token')
    expect(inactiveRefresh.status()).toBe(200)
    await page.goto('/app', { waitUntil: 'domcontentloaded' })
    await expect(page).toHaveURL(/\/app\/login/)
  } finally {
    await payloadWorker.update({
      collection: 'users',
      id: created.id,
      overrideAccess: true,
      depth: 0,
      data: { active: true },
    })
  }

  await page.goto('/app', { waitUntil: 'domcontentloaded' })
  await page.getByText(created.email, { exact: true }).click()
  await page.getByText('Esci', { exact: true }).click()
  await expect(page).toHaveURL(/\/app\/login/)
  const afterLogout = await page.request.post('/api/users/refresh-token')
  expect([401, 403]).toContain(afterLogout.status())
  await deleteTestUser(payloadWorker, created.email)
})
