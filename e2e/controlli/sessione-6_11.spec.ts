import { expect } from '@playwright/test'

import { test } from '../fixtures'
import { withPayloadForSetup } from '../lib/provision-test-user'

test.describe.configure({ mode: 'serial' })

test('6.11 sessione: rinnovo durante l’uso, inattivo e uscita definitiva', async ({ page }) => {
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

  const refresh = page.waitForResponse((response) =>
    response.url().endsWith('/api/users/refresh-token'),
  )
  await page.goto('/app', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect((await refresh).status()).toBe(200)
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

  const email = await page.getByText(/@test\.local$/).first().textContent()
  expect(email).toBeTruthy()
  await withPayloadForSetup(async (payload) => {
    const user = await payload.find({
      collection: 'users',
      overrideAccess: true,
      depth: 0,
      limit: 1,
      where: { email: { equals: email! } },
    })
    expect(user.docs).toHaveLength(1)
    await payload.update({
      collection: 'users',
      id: user.docs[0]!.id,
      overrideAccess: true,
      depth: 0,
      data: { active: false },
    })
  })
  try {
    const inactiveRefresh = await page.request.post('/api/users/refresh-token')
    expect(inactiveRefresh.status()).toBe(200)
    await page.goto('/app', { waitUntil: 'domcontentloaded' })
    await expect(page).toHaveURL(/\/app\/login/)
  } finally {
    await withPayloadForSetup(async (payload) => {
      const user = await payload.find({
        collection: 'users',
        overrideAccess: true,
        depth: 0,
        limit: 1,
        where: { email: { equals: email! } },
      })
      if (user.docs[0]) {
        await payload.update({
          collection: 'users',
          id: user.docs[0].id,
          overrideAccess: true,
          depth: 0,
          data: { active: true },
        })
      }
    })
  }

  await page.goto('/app', { waitUntil: 'domcontentloaded' })
  await page.getByText(email!, { exact: true }).click()
  await page.getByText('Esci', { exact: true }).click()
  await expect(page).toHaveURL(/\/app\/login/)
  const afterLogout = await page.request.post('/api/users/refresh-token')
  expect(afterLogout.status()).toBe(401)
})
