import type { Page } from '@playwright/test'

import { test, expect } from '../fixtures'
import { CATALOG_SCREENS, type CatalogScreenId } from '../lib/catalog/config'
import { createCatalogItems } from '../lib/catalog/payload-catalog'
import { createDishAsManager } from '../lib/dishes/payload-helpers'
import { ensureWorkerMenuSeeds, type SeedSlug } from '../lib/menu-list/ensure-fixtures'
import {
  createFixedMenuFixtureLocal,
  createMenuServiceLocal,
  managerUser,
} from '../lib/menu-list/payload-actions'
import { gotoMenuList } from '../lib/menu-list/ui-helpers'
import { projectTag } from '../lib/matrix-projects'
import {
  createSpecialDayAsManager,
  ensureTwoVerifyFixedMenus,
} from '../lib/special-days/payload-helpers'
import { gotoSpecialDays } from '../lib/special-days/ui-helpers'
import {
  DISHES_SLUG,
  FIXED_MENUS_SLUG,
  MENU_SERVICES_SLUG,
  SPECIAL_DAYS_SLUG,
  WINES_SLUG,
} from '@/lib/menu/constants'
import { ACTIVITY_LOG_SLUG } from '@/lib/activityLog/constants'
import { PIATTI_FILTERS_ALL_CATEGORIES, PIATTI_FILTERS_ALL_STATES, PIATTI_FORM_PRICE } from '@/lib/menu/dishes/copy'
import { formatSpecialDayListDate } from '@/lib/menu/specialDays/formatSpecialDayListDate'

const PHONE = projectTag('telefono-390-chiaro')
const NOTEBOOK = projectTag('notebook-1280-chiaro')
const MOCKUP_CARD_HEIGHT_PX = 72
const MOCKUP_CARD_HEIGHT_TOLERANCE_PX = 4

async function assertMockupCardHeight(
  edit: ReturnType<Page['locator']>,
  label: string,
  expectedHeight = MOCKUP_CARD_HEIGHT_PX,
) {
  const height = await edit.evaluate((element) =>
    element.closest('[data-slot=card]')?.getBoundingClientRect().height ?? 0,
  )
  expect(height, `altezza scheda ${label}`).toBeGreaterThanOrEqual(
    expectedHeight - MOCKUP_CARD_HEIGHT_TOLERANCE_PX,
  )
  expect(height, `altezza scheda ${label}`).toBeLessThanOrEqual(
    expectedHeight + MOCKUP_CARD_HEIGHT_TOLERANCE_PX,
  )
}

async function assertMobileNameButton(
  page: Page,
  name: string,
  hasDelete = true,
  expectedCardHeight = MOCKUP_CARD_HEIGHT_PX,
) {
  const edit = page.locator('main').getByRole('button', { name: `Modifica ${name}`, exact: true })
  await expect(edit).toBeVisible()
  const box = await edit.boundingBox()
  expect(box?.height ?? 0, `altezza area nome ${name}`).toBeGreaterThanOrEqual(44)
  await assertMockupCardHeight(edit, name, expectedCardHeight)
  await expect(edit.locator('button, a, input, [role=switch]')).toHaveCount(0)
  await expect(page.locator('main').getByRole('button', { name: `Elimina ${name}`, exact: true })).toHaveCount(0)
  if (!hasDelete) {
    await edit.click()
    await expect(page.getByRole('button', { name: `Elimina ${name}`, exact: true })).toHaveCount(0)
  }
}

async function assertDesktopActions(page: Page, name: string, hasDelete = true) {
  await expect(page.locator('main').getByRole('button', { name: `Modifica ${name}`, exact: true })).toBeVisible()
  if (hasDelete) {
    await expect(page.locator('main').getByRole('button', { name: `Elimina ${name}`, exact: true })).toBeVisible()
  } else {
    await expect(page.locator('main').getByRole('button', { name: `Elimina ${name}`, exact: true })).toHaveCount(0)
  }
}

async function openFilters(page: Page) {
  await page.getByRole('button', { name: 'Filtri', exact: true }).click()
  await page.locator('[data-slot=sheet-content]').waitFor()
}

async function chooseSpecificThenAll(page: Page, label: string, allText: string) {
  const combo = page.locator('[data-slot=field]').filter({ hasText: label }).getByRole('combobox')
  await expect(combo).toContainText(allText)
  await combo.click()
  const options = page.getByRole('option')
  await options.nth(1).waitFor()
  const count = await options.count()
  expect(count, `${label}: voce specifica disponibile`).toBeGreaterThan(1)
  await options.nth(1).click()
  await combo.click()
  await page.getByRole('option', { name: allText, exact: true }).click()
  await expect(combo).toContainText(allText)
  await expect(combo).not.toContainText('__all__')
}

async function expectDeleteLog(
  payloadWorker: Parameters<typeof managerUser>[0],
  managerEmail: string,
  collection: string,
  documentId: number | string,
) {
  const user = await managerUser(payloadWorker, managerEmail)
  const logs = await payloadWorker.find({
    collection: ACTIVITY_LOG_SLUG,
    depth: 0,
    overrideAccess: true,
    limit: 1,
    sort: '-createdAt',
    where: {
      and: [
        { user: { equals: user.id } },
        { eventType: { equals: 'delete' } },
        { area: { equals: 'app' } },
        { collection: { equals: collection } },
        { documentId: { equals: String(documentId) } },
      ],
    },
  })
  expect(logs.docs.length, `registro delete ${collection}/${documentId}`).toBe(1)
}

// control:piatti-righe-azioni
for (const profile of [PHONE, NOTEBOOK]) {
  test(`piatti-righe-azioni ${profile}`, async ({ page, payload, payloadWorker }) => {
    const name = payload.nome('riga-piatto')
    const id = await createDishAsManager(payloadWorker, payload.managerEmail, name, payload.defaultDishCategoryId)
    payload.registerCreated(DISHES_SLUG, id)
    await page.goto('/app/menu', { waitUntil: 'domcontentloaded' })
    await page.getByRole('heading', { level: 1, name: 'Piatti' }).waitFor()
    if (profile === PHONE) {
      await assertMobileNameButton(page, name)
      await expect(page.getByRole('switch', { name: `Terminato: ${name}` })).toBeVisible()
      await expect(page.getByRole('button', { name: `Disabilita ${name}` })).toBeVisible()
    } else {
      await assertDesktopActions(page, name)
    }
  })
}

const catalogRows: Array<{ id: CatalogScreenId; control: string }> = [
  { id: 'vini', control: 'vini-righe-azioni' },
  { id: 'distillati', control: 'distillati-righe-azioni' },
  { id: 'bevande', control: 'bevande-righe-azioni' },
]

// control:vini-righe-azioni
// control:distillati-righe-azioni
// control:bevande-righe-azioni
for (const screen of catalogRows) {
  for (const profile of [PHONE, NOTEBOOK]) {
    test(`${screen.control} ${profile}`, async ({ page, payload }) => {
      const config = CATALOG_SCREENS[screen.id]
      const name = payload.nome(`riga-${screen.id}`)
      await createCatalogItems(config, payload, [{ name }])
      await page.goto(config.path, { waitUntil: 'domcontentloaded' })
      await page.getByRole('heading', { level: 1, name: config.h1 }).waitFor()
      if (profile === PHONE) {
        await assertMobileNameButton(page, name, true, screen.id === 'bevande' ? 92 : 72)
        await expect(page.getByRole('switch', { name: `Disponibile: ${name}` })).toBeVisible()
      } else {
        await assertDesktopActions(page, name)
      }
    })
  }
}

// control:servizi-righe-azioni
for (const profile of [PHONE, NOTEBOOK]) {
  test(`servizi-righe-azioni ${profile}`, async ({ page, payload, payloadWorker }) => {
    const name = payload.nome('riga-servizio')
    const id = await createMenuServiceLocal(payloadWorker, payload.managerEmail, { name })
    payload.registerCreated(MENU_SERVICES_SLUG, id)
    await page.goto('/app/menu/services', { waitUntil: 'domcontentloaded' })
    await page.getByRole('heading', { level: 1, name: 'Servizi' }).waitFor()
    if (profile === PHONE) await assertMobileNameButton(page, name)
    else await assertDesktopActions(page, name)
  })
}

// control:menu-fissi-righe-azioni
for (const profile of [PHONE, NOTEBOOK]) {
  test(`menu-fissi-righe-azioni ${profile}`, async ({ page, payload, payloadWorker }) => {
    const register = (c: SeedSlug, id: number | string) => payload.registerCreated(c, id)
    await ensureWorkerMenuSeeds(payloadWorker, payload.managerEmail, payload.nome, register)
    const menuName = payload.nome('riga-menu')
    const ids = await createFixedMenuFixtureLocal(payloadWorker, payload.managerEmail, {
      dishName: payload.nome('p1'),
      categoryName: payload.nome('cat'),
      menuNames: [menuName],
    })
    payload.registerCreated(FIXED_MENUS_SLUG, ids[0])
    await gotoMenuList(page, { id: 'menu-fissi', path: '/app/menu/fixed', h1: 'Menù fissi', newButton: 'Nuovo menù fisso' })
    if (profile === PHONE) await assertMobileNameButton(page, menuName)
    else await assertDesktopActions(page, menuName)

    await page.getByRole('tab', { name: 'Categorie' }).click()
    const categoryName = payload.nome('cat')
    if (profile === PHONE) await assertMobileNameButton(page, categoryName, false)
    else await assertDesktopActions(page, categoryName, false)
  })
}

// control:giorni-speciali-righe-azioni
for (const profile of [PHONE, NOTEBOOK]) {
  test(`giorni-speciali-righe-azioni ${profile}`, async ({ page, payload, payloadWorker }) => {
    const register = (c: SeedSlug, id: number | string) => payload.registerCreated(c, id)
    const registerMenu = (id: number | string) => payload.registerCreated(FIXED_MENUS_SLUG, id)
    const { menuAId } = await ensureTwoVerifyFixedMenus(
      payloadWorker,
      payload.managerEmail,
      payload.nome,
      register,
      registerMenu,
    )
    const date = '2098-12-13'
    const id = await createSpecialDayAsManager(payloadWorker, payload.managerEmail, {
      date,
      scope: 'dinner',
      fixedMenuIds: [menuAId],
      messageIt: payload.nome('riga-giorno'),
    })
    payload.registerCreated(SPECIAL_DAYS_SLUG, id)
    await gotoSpecialDays(page)
    const label = formatSpecialDayListDate(date)
    if (profile === PHONE) {
      const edit = page.getByRole('button', { name: `Modifica il giorno speciale di ${label}` })
      await expect(edit).toBeVisible()
      expect((await edit.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44)
      await assertMockupCardHeight(edit, label)
      await expect(page.getByRole('button', { name: `Elimina il giorno speciale di ${label}` })).toHaveCount(0)
    } else {
      await expect(page.getByRole('button', { name: `Modifica il giorno speciale di ${label}` })).toBeVisible()
      await expect(page.getByRole('button', { name: `Elimina il giorno speciale di ${label}` })).toBeVisible()
    }
  })
}

// control:piatti-filtri-tutti
for (const profile of [PHONE, NOTEBOOK]) {
  test(`piatti-filtri-tutti ${profile}`, async ({ page }) => {
    await page.goto('/app/menu', { waitUntil: 'domcontentloaded' })
    await page.getByRole('heading', { level: 1, name: 'Piatti' }).waitFor()
    await openFilters(page)
    await chooseSpecificThenAll(page, 'Categoria', PIATTI_FILTERS_ALL_CATEGORIES)
    await chooseSpecificThenAll(page, 'Stato', PIATTI_FILTERS_ALL_STATES)
    await page.getByRole('button', { name: 'Applica' }).click()
    await page.locator('[data-slot=sheet-content]').waitFor({ state: 'hidden' })
    await expect(page.getByRole('button', { name: 'Filtri', exact: true })).not.toContainText('1')
    await openFilters(page)
    await expect(page.locator('[data-slot=field]').filter({ hasText: 'Categoria' }).getByRole('combobox')).toContainText(PIATTI_FILTERS_ALL_CATEGORIES)
    await page.getByRole('button', { name: 'Azzera' }).click()
  })
}

const catalogFilterCases = [
  { id: 'vini' as const, typeAll: 'Tutte le tipologie', countryAll: 'Tutti i paesi' },
  { id: 'distillati' as const, typeAll: 'Tutte le tipologie', countryAll: 'Tutti i paesi' },
  { id: 'bevande' as const, typeAll: 'Tutte le tipologie', countryAll: 'Tutti i paesi' },
]

// control:vini-filtri-tutti
// control:distillati-filtri-tutti
// control:bevande-filtri-tutti
for (const item of catalogFilterCases) {
  for (const profile of [PHONE, NOTEBOOK]) {
    test(`${item.id}-filtri-tutti ${profile}`, async ({ page }) => {
      const config = CATALOG_SCREENS[item.id]
      await page.goto(config.path, { waitUntil: 'domcontentloaded' })
      await page.getByRole('heading', { level: 1, name: config.h1 }).waitFor()
      await openFilters(page)
      await chooseSpecificThenAll(page, 'Tipologia', item.typeAll)
      await chooseSpecificThenAll(page, 'Paese', item.countryAll)
      for (const combo of await page.getByRole('combobox').all()) {
        await expect(combo).not.toContainText('__all__')
      }
      await page.getByRole('button', { name: 'Applica' }).click()
      await page.locator('[data-slot=sheet-content]').waitFor({ state: 'hidden' })
      await expect(page.getByRole('button', { name: 'Filtri', exact: true })).not.toContainText('1')
      await openFilters(page)
      await expect(page.locator('[data-slot=field]').filter({ hasText: 'Paese' }).getByRole('combobox')).toContainText(item.countryAll)
      await page.getByRole('button', { name: 'Azzera' }).click()
    })
  }
}

// control:piatti-elimina-dal-foglio
for (const profile of [PHONE, NOTEBOOK]) {
  test(`piatti-elimina-dal-foglio ${profile}`, async ({ page, payload, payloadWorker }) => {
    const freeName = payload.nome('foglio-libero')
    const usedName = payload.nome('foglio-in-uso')
    const freeId = await createDishAsManager(payloadWorker, payload.managerEmail, freeName, payload.defaultDishCategoryId)
    const usedId = await createDishAsManager(payloadWorker, payload.managerEmail, usedName, payload.defaultDishCategoryId)
    payload.registerCreated(DISHES_SLUG, freeId)
    payload.registerCreated(DISHES_SLUG, usedId)
    const register = (c: SeedSlug, id: number | string) => payload.registerCreated(c, id)
    await ensureWorkerMenuSeeds(payloadWorker, payload.managerEmail, payload.nome, register)
    const menuIds = await createFixedMenuFixtureLocal(payloadWorker, payload.managerEmail, {
      dishName: usedName,
      categoryName: payload.nome('cat'),
      menuNames: [payload.nome('menu-blocco')],
    })
    payload.registerCreated(FIXED_MENUS_SLUG, menuIds[0])

    await page.goto('/app/menu', { waitUntil: 'domcontentloaded' })
    await page.getByRole('button', { name: `Modifica ${freeName}` }).click()
    const price = page.getByLabel(PIATTI_FORM_PRICE)
    await price.fill('12,50')
    await page.getByRole('button', { name: `Elimina ${freeName}` }).click()
    await page.getByRole('button', { name: 'Indietro' }).click()
    await expect(price).toHaveValue('12,50')
    await page.getByRole('button', { name: `Elimina ${freeName}` }).click()
    await page.locator('[role=alertdialog]').getByRole('button', { name: 'Elimina' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Piatto eliminato' })).toBeVisible()
    await expect(payloadWorker.findByID({ collection: DISHES_SLUG, id: freeId, depth: 0, overrideAccess: true })).rejects.toThrow()
    await expectDeleteLog(payloadWorker, payload.managerEmail, DISHES_SLUG, freeId)

    await page.getByRole('button', { name: `Modifica ${usedName}` }).click()
    await page.getByRole('button', { name: `Elimina ${usedName}` }).click()
    await expect(page.getByRole('heading', { name: `Non si può eliminare ${usedName}` })).toBeVisible()
    await page.getByRole('button', { name: 'Chiudi' }).click()
    await expect(page.getByRole('button', { name: `Elimina ${usedName}` })).toBeVisible()
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Nuovo piatto' }).click()
    await expect(page.getByRole('button', { name: /^Elimina / })).toHaveCount(0)
  })
}

// control:vini-elimina-dal-foglio
for (const profile of [PHONE, NOTEBOOK]) {
  test(`vini-elimina-dal-foglio ${profile}`, async ({ page, payload, payloadWorker }) => {
    const name = payload.nome('foglio-vino')
    await createCatalogItems(CATALOG_SCREENS.vini, payload, [{ name }])
    const found = await payloadWorker.find({ collection: WINES_SLUG, where: { name: { equals: name } }, limit: 1, depth: 0, overrideAccess: true })
    const id = found.docs[0]?.id
    expect(id).toBeTruthy()
    await page.goto(CATALOG_SCREENS.vini.path, { waitUntil: 'domcontentloaded' })
    await page.getByRole('button', { name: `Modifica ${name}` }).click()
    await page.getByRole('button', { name: `Elimina ${name}` }).click()
    await expect(page.getByRole('heading', { name: `Eliminare ${name}?` })).toBeVisible()
    await page.locator('[role=alertdialog]').getByRole('button', { name: 'Elimina' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Vino eliminato' })).toBeVisible()
    await expectDeleteLog(payloadWorker, payload.managerEmail, WINES_SLUG, id!)
  })
}

