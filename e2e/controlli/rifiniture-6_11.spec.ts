import type { Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

import { DISHES_SLUG, FIXED_MENUS_SLUG, MENU_SERVICES_SLUG, SPECIAL_DAYS_SLUG } from '@/lib/menu/constants'
import { formatSpecialDayListDate } from '@/lib/menu/specialDays/formatSpecialDayListDate'

import { test, expect } from '../fixtures'
import { CATALOG_SCREENS } from '../lib/catalog/config'
import { createCatalogItems } from '../lib/catalog/payload-catalog'
import { createDishAsManager } from '../lib/dishes/payload-helpers'
import { ensureWorkerMenuSeeds, type SeedSlug } from '../lib/menu-list/ensure-fixtures'
import { createFixedMenuFixtureLocal, createMenuServiceLocal } from '../lib/menu-list/payload-actions'
import { createSpecialDayAsManager, ensureTwoVerifyFixedMenus } from '../lib/special-days/payload-helpers'
import { E2E_ESITI_DIR } from '../lib/paths'

const PHONE = 'telefono-390-chiaro'
const NOTEBOOK = 'notebook-1280-chiaro'

async function waitForList(page: Page, heading: string) {
  await page.getByRole('heading', { level: 1, name: heading }).waitFor({ timeout: 20_000 })
  await expect(page.locator('main [data-slot=skeleton]')).toHaveCount(0)
}

test('6.11 R1: Piatti e Vini mantengono la posizione senza scheletro', async ({
  page,
  payload,
  payloadWorker,
}) => {
  test.skip(test.info().project.name !== PHONE, 'prova richiesta solo a 390 px chiaro')

  const dishNames: string[] = []
  for (let index = 0; index < 12; index += 1) {
    const name = payload.nome(`posizione-piatto-${index}`)
    const id = await createDishAsManager(
      payloadWorker,
      payload.managerEmail,
      name,
      payload.defaultDishCategoryId,
    )
    payload.registerCreated(DISHES_SLUG, id)
    dishNames.push(name)
  }
  await page.goto('/app/menu', { waitUntil: 'domcontentloaded' })
  await waitForList(page, 'Piatti')
  const dishSwitch = page.getByRole('switch', { name: `Terminato: ${dishNames.at(-1)}` })
  await dishSwitch.scrollIntoViewIfNeeded()
  const dishY = await page.evaluate(() => window.scrollY)
  await dishSwitch.click()
  await expect(page.locator('main [data-slot=skeleton]')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(dishY - 50)
  mkdirSync(join(E2E_ESITI_DIR, 'img'), { recursive: true })
  await page.screenshot({
    path: join(E2E_ESITI_DIR, 'img', 'piatti-390-meta-lista-dopo-terminato.png'),
    fullPage: false,
  })

  const wineNames = Array.from({ length: 12 }, (_, index) => payload.nome(`posizione-vino-${index}`))
  await createCatalogItems(CATALOG_SCREENS.vini, payload, wineNames.map((name) => ({ name })))
  await page.goto('/app/menu/wines', { waitUntil: 'domcontentloaded' })
  await waitForList(page, 'Vini')
  const wineSwitch = page.getByRole('switch', { name: `Disponibile: ${wineNames.at(-1)}` })
  await wineSwitch.scrollIntoViewIfNeeded()
  const wineY = await page.evaluate(() => window.scrollY)
  await wineSwitch.click()
  await expect(page.locator('main [data-slot=skeleton]')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(wineY - 50)
})

test('6.11 R2: i sette fogli si aprono prima della lettura', async ({
  page,
  payload,
  payloadWorker,
}) => {
  test.skip(test.info().project.name !== PHONE, 'prova richiesta solo a 390 px chiaro')

  const dishName = payload.nome('apertura-piatto')
  const dishId = await createDishAsManager(payloadWorker, payload.managerEmail, dishName, payload.defaultDishCategoryId)
  payload.registerCreated(DISHES_SLUG, dishId)

  const catalogEntries = [] as Array<{ path: string; heading: string; name: string }>
  for (const id of ['vini', 'distillati', 'bevande'] as const) {
    const name = payload.nome(`apertura-${id}`)
    await createCatalogItems(CATALOG_SCREENS[id], payload, [{ name }])
    catalogEntries.push({ path: CATALOG_SCREENS[id].path, heading: CATALOG_SCREENS[id].h1, name })
  }

  const serviceName = payload.nome('apertura-servizio')
  const serviceId = await createMenuServiceLocal(payloadWorker, payload.managerEmail, { name: serviceName })
  payload.registerCreated(MENU_SERVICES_SLUG, serviceId)

  const register = (collection: SeedSlug, id: number | string) => payload.registerCreated(collection, id)
  await ensureWorkerMenuSeeds(payloadWorker, payload.managerEmail, payload.nome, register)
  const fixedName = payload.nome('apertura-menu')
  const fixedIds = await createFixedMenuFixtureLocal(payloadWorker, payload.managerEmail, {
    dishName: payload.nome('p1'),
    categoryName: payload.nome('cat'),
    menuNames: [fixedName],
  })
  payload.registerCreated(FIXED_MENUS_SLUG, fixedIds[0]!)

  const { menuAId } = await ensureTwoVerifyFixedMenus(
    payloadWorker,
    payload.managerEmail,
    payload.nome,
    register,
    (id) => payload.registerCreated(FIXED_MENUS_SLUG, id),
  )
  const specialDate = '2098-12-14'
  const specialId = await createSpecialDayAsManager(payloadWorker, payload.managerEmail, {
    date: specialDate,
    scope: 'dinner',
    fixedMenuIds: [menuAId],
  })
  payload.registerCreated(SPECIAL_DAYS_SLUG, specialId)

  const entries = [
    { path: '/app/menu', heading: 'Piatti', button: `Modifica ${dishName}` },
    ...catalogEntries.map((entry) => ({ ...entry, button: `Modifica ${entry.name}` })),
    { path: '/app/menu/services', heading: 'Servizi', button: `Modifica ${serviceName}` },
    { path: '/app/menu/fixed', heading: 'Menù fissi', button: `Modifica ${fixedName}` },
    {
      path: '/app/menu/special-days',
      heading: 'Giorni speciali',
      button: `Modifica il giorno speciale di ${formatSpecialDayListDate(specialDate)}`,
    },
  ]

  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const openingMeasures: Array<{ screen: string; beforeMs: number; afterMs: number }> = []
  await page.goto('/app/menu', { waitUntil: 'domcontentloaded' })
  await waitForList(page, 'Piatti')
  const menuStartedAt = Date.now()
  await page.getByRole('button', { name: 'Apri o chiudi il menu' }).click()
  await expect(page.locator('[data-sidebar="sidebar"][data-mobile="true"]')).toBeVisible()
  openingMeasures.push({ screen: 'Menu laterale', beforeMs: Date.now() - menuStartedAt, afterMs: Date.now() - menuStartedAt })
  await page.keyboard.press('Escape')

  for (const entry of entries) {
    await page.goto(entry.path, { waitUntil: 'domcontentloaded' })
    await waitForList(page, entry.heading)
    let release!: () => void
    const blocked = new Promise<void>((resolve) => { release = resolve })
    const simulatedReadMs = 800
    await page.route('**/*', async (route) => {
      if (route.request().method() === 'POST') await blocked
      await route.continue()
    })
    const startedAt = Date.now()
    await page.getByRole('button', { name: entry.button, exact: true }).click()
    await expect(page.locator('[data-slot=sheet-content]')).toBeVisible()
    const afterMs = Date.now() - startedAt
    await expect(page.locator('[data-slot=sheet-content] [data-slot=skeleton]').first()).toBeVisible()
    openingMeasures.push({ screen: entry.heading, beforeMs: simulatedReadMs, afterMs })
    if (entry.heading === 'Piatti') {
      await page.screenshot({
        path: join(E2E_ESITI_DIR, 'img', 'foglio-piatto-caricamento-390.png'),
        fullPage: false,
      })
    }
    release()
    await page.unroute('**/*')
    await expect(page.locator('[data-slot=sheet-content] [data-slot=skeleton]')).toHaveCount(0)
    await page.keyboard.press('Escape')
  }
  console.log(`MISURE_APERTURA_6_11=${JSON.stringify(openingMeasures)}`)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
})

test('6.11 R4: il nome apre il foglio su Piatti e Vini a 1280 px', async ({ page, payload, payloadWorker }) => {
  test.skip(test.info().project.name !== NOTEBOOK, 'prova richiesta solo a 1280 px chiaro')
  const dishName = payload.nome('nome-piatto')
  const dishId = await createDishAsManager(payloadWorker, payload.managerEmail, dishName, payload.defaultDishCategoryId)
  payload.registerCreated(DISHES_SLUG, dishId)
  await page.goto('/app/menu', { waitUntil: 'domcontentloaded' })
  await waitForList(page, 'Piatti')
  await page.locator('main').getByRole('button', { name: dishName, exact: true }).click()
  await expect(page.locator('[data-slot=sheet-content]')).toBeVisible()
  await page.keyboard.press('Escape')
  mkdirSync(join(E2E_ESITI_DIR, 'img'), { recursive: true })
  await page.screenshot({
    path: join(E2E_ESITI_DIR, 'img', 'piatti-1280-nome-cliccabile.png'),
    fullPage: false,
  })

  const wineName = payload.nome('nome-vino')
  await createCatalogItems(CATALOG_SCREENS.vini, payload, [{ name: wineName }])
  await page.goto('/app/menu/wines', { waitUntil: 'domcontentloaded' })
  await waitForList(page, 'Vini')
  await page.locator('main').getByRole('button', { name: wineName, exact: true }).click()
  await expect(page.locator('[data-slot=sheet-content]')).toBeVisible()
})

// control:vini-filtri-origine
test('vini-filtri-origine telefono-390-chiaro', async ({ page }) => {
  test.skip(test.info().project.name !== PHONE, 'controllo richiesto solo a 390 px chiaro')
  await page.goto('/app/menu/wines', { waitUntil: 'domcontentloaded' })
  await waitForList(page, 'Vini')
  await page.getByRole('button', { name: 'Filtri', exact: true }).click()
  const region = page.locator('[data-slot=field]').filter({ hasText: 'Regione' }).getByRole('combobox')
  const appellation = page.locator('[data-slot=field]').filter({ hasText: 'Denominazione' }).getByRole('combobox')
  await expect(region).toBeDisabled()
  await expect(region).toContainText('Scegli prima il paese')
  await expect(appellation).toBeDisabled()
  await expect(appellation).toContainText('Scegli prima la regione')
  mkdirSync(join(E2E_ESITI_DIR, 'img'), { recursive: true })
  await page.screenshot({
    path: join(E2E_ESITI_DIR, 'img', 'vini-filtri-390-senza-paese.png'),
    fullPage: false,
  })
})
