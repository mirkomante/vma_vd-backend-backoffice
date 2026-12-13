import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

import { test, expect } from '../fixtures'
import { CATALOG_SCREENS } from '../lib/catalog/config'
import { createCatalogItems } from '../lib/catalog/payload-catalog'
import { createDishAsManager } from '../lib/dishes/payload-helpers'
import { ensureWorkerMenuSeeds, type SeedSlug } from '../lib/menu-list/ensure-fixtures'
import { createFixedMenuFixtureLocal } from '../lib/menu-list/payload-actions'
import { projectTag } from '../lib/matrix-projects'
import { E2E_ESITI_DIR } from '../lib/paths'
import { createSpecialDayAsManager } from '../lib/special-days/payload-helpers'
import { DISHES_SLUG, FIXED_MENUS_SLUG, SPECIAL_DAYS_SLUG } from '@/lib/menu/constants'

function shot(page: import('@playwright/test').Page, name: string) {
  mkdirSync(join(E2E_ESITI_DIR, 'img'), { recursive: true })
  return page.screenshot({ path: join(E2E_ESITI_DIR, 'img', name), fullPage: true })
}

async function gotoReady(page: import('@playwright/test').Page, path: string, title: string) {
  await page.goto(path, { waitUntil: 'domcontentloaded' })
  await page.getByRole('heading', { level: 1, name: title }).waitFor()
  await expect(page.locator('[data-slot=skeleton]')).toHaveCount(0)
}

test(`screenshot 6.10 telefono chiaro ${projectTag('telefono-390-chiaro')}`, async ({
  page,
  payload,
  payloadWorker,
}) => {
  const freeDish = payload.nome('shot-piatto-libero')
  const usedDish = payload.nome('shot-piatto-usato')
  for (const name of [freeDish, usedDish]) {
    const id = await createDishAsManager(payloadWorker, payload.managerEmail, name, payload.defaultDishCategoryId)
    payload.registerCreated(DISHES_SLUG, id)
  }
  const register = (c: SeedSlug, id: number | string) => payload.registerCreated(c, id)
  await ensureWorkerMenuSeeds(payloadWorker, payload.managerEmail, payload.nome, register)
  const menuName = payload.nome('shot-menu')
  const menuIds = await createFixedMenuFixtureLocal(payloadWorker, payload.managerEmail, {
    dishName: usedDish,
    categoryName: payload.nome('cat'),
    menuNames: [menuName],
  })
  payload.registerCreated(FIXED_MENUS_SLUG, menuIds[0])
  const dayId = await createSpecialDayAsManager(payloadWorker, payload.managerEmail, {
    date: '2098-12-24',
    scope: 'dinner',
    fixedMenuIds: [menuIds[0]],
    messageIt: payload.nome('shot-giorno'),
  })
  payload.registerCreated(SPECIAL_DAYS_SLUG, dayId)
  const wineName = payload.nome('shot-vino')
  await createCatalogItems(CATALOG_SCREENS.vini, payload, [{ name: wineName }])

  await gotoReady(page, '/app/menu', 'Piatti')
  await shot(page, 'piatti-elenco-telefono-390-chiaro.png')
  await page.getByRole('button', { name: `Modifica ${freeDish}` }).click()
  const freeDelete = page.getByRole('button', { name: `Elimina ${freeDish}` })
  await freeDelete.scrollIntoViewIfNeeded()
  await shot(page, 'piatti-foglio-elimina-telefono-390-chiaro.png')
  await freeDelete.click()
  await expect(page.locator('[role=alertdialog]')).toBeVisible()
  await shot(page, 'piatti-conferma-elimina-telefono-390-chiaro.png')
  await page.getByRole('button', { name: 'Indietro' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: `Modifica ${usedDish}` }).click()
  await page.getByRole('button', { name: `Elimina ${usedDish}` }).click()
  await expect(page.getByRole('heading', { name: `Non si può eliminare ${usedDish}` })).toBeVisible()
  await shot(page, 'piatti-bloccato-telefono-390-chiaro.png')
  await page.getByRole('button', { name: 'Chiudi' }).click()
  await page.keyboard.press('Escape')

  await gotoReady(page, '/app/menu/wines', 'Vini')
  await shot(page, 'vini-elenco-telefono-390-chiaro.png')
  await page.getByRole('button', { name: 'Filtri', exact: true }).click()
  await expect(page.locator('[data-slot=sheet-content]')).toBeVisible()
  await shot(page, 'vini-filtri-tutti-telefono-390-chiaro.png')
  await page.keyboard.press('Escape')

  await gotoReady(page, '/app/menu/fixed', 'Menù fissi')
  await shot(page, 'menu-fissi-elenco-telefono-390-chiaro.png')
  await page.getByRole('tab', { name: 'Categorie' }).click()
  await expect(page.getByRole('button', { name: `Modifica ${payload.nome('cat')}` })).toBeVisible()
  await shot(page, 'menu-fissi-categorie-telefono-390-chiaro.png')

  await gotoReady(page, '/app/menu/special-days', 'Giorni speciali')
  await shot(page, 'giorni-speciali-elenco-telefono-390-chiaro.png')
})

test(`screenshot 6.10 telefono scuro ${projectTag('telefono-390-scuro')}`, async ({ page }) => {
  await gotoReady(page, '/app/menu', 'Piatti')
  await shot(page, 'piatti-elenco-telefono-390-scuro.png')
})

test(`screenshot 6.10 notebook chiaro ${projectTag('notebook-1280-chiaro')}`, async ({
  page,
  payload,
}) => {
  const wineName = payload.nome('shot-vino-notebook')
  await createCatalogItems(CATALOG_SCREENS.vini, payload, [{ name: wineName }])
  await gotoReady(page, '/app/menu', 'Piatti')
  await shot(page, 'piatti-elenco-notebook-1280-chiaro.png')
  await gotoReady(page, '/app/menu/wines', 'Vini')
  await page.getByRole('button', { name: `Modifica ${wineName}` }).click()
  const deleteButton = page.getByRole('button', { name: `Elimina ${wineName}` })
  await deleteButton.scrollIntoViewIfNeeded()
  await shot(page, 'vini-foglio-elimina-notebook-1280-chiaro.png')
})
