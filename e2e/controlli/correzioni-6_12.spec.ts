import type { Locator, Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Payload } from 'payload'

import {
  ALLERGENS_SLUG,
  APPELLATIONS_SLUG,
  CLASSIFICATIONS_SLUG,
  COUNTRIES_SLUG,
  DISH_CATEGORIES_SLUG,
  DISHES_SLUG,
  DRINK_TYPES_SLUG,
  DRINKS_SLUG,
  FIXED_MENU_CATEGORIES_SLUG,
  FIXED_MENUS_SLUG,
  MENU_SERVICES_SLUG,
  REGIONS_SLUG,
  SPECIAL_DAYS_SLUG,
  SPIRIT_TYPES_SLUG,
  SPIRITS_SLUG,
  WINE_TYPES_SLUG,
  WINES_SLUG,
} from '@/lib/menu/constants'
import { relationshipId } from '@/lib/menu/relationshipId'
import { formatSpecialDayListDate } from '@/lib/menu/specialDays/formatSpecialDayListDate'
import type { Dish } from '@/payload-types'

import { expect, test, type PayloadFixture } from '../fixtures'
import { createDishAsManager } from '../lib/dishes/payload-helpers'
import { managerUser } from '../lib/menu-list/payload-actions'
import { projectTag } from '../lib/matrix-projects'
import {
  deleteTestUser,
  generateTestPassword,
  provisionTestUser,
} from '../lib/provision-test-user'
import { E2E_ESITI_DIR } from '../lib/paths'

const PHONE = 'telefono-390-chiaro'
const NOTEBOOK = 'notebook-1280-chiaro'
const WEBKIT = 'webkit-390-chiaro'

async function waitForList(page: Page, heading: string) {
  await page.getByRole('heading', { level: 1, name: heading }).waitFor({ timeout: 20_000 })
  await expect(page.locator('main [data-slot=skeleton]')).toHaveCount(0)
}

async function openSheet(page: Page, path: string, heading: string, buttonName: string) {
  await page.goto(path, { waitUntil: 'domcontentloaded' })
  await waitForList(page, heading)
  await page.getByRole('button', { name: buttonName, exact: true }).click()
  const sheet = page.locator('[data-slot=sheet-content]')
  await expect(sheet).toBeVisible()
  await expect(sheet.locator('[data-slot=skeleton]')).toHaveCount(0)
  return sheet
}

async function closeSheet(page: Page) {
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-slot=sheet-content]')).toHaveCount(0)
}

async function createLocalizedDoc(
  payload: Payload,
  fixture: PayloadFixture,
  collection: Parameters<PayloadFixture['registerCreated']>[0],
  dataIt: Record<string, unknown>,
  dataEn?: Record<string, unknown>,
) {
  const user = await managerUser(payload, fixture.managerEmail)
  const doc = await payload.create({
    collection,
    data: dataIt as never,
    depth: 0,
    locale: 'it',
    overrideAccess: false,
    user,
  })
  fixture.registerCreated(collection, doc.id)
  if (dataEn) {
    await payload.update({
      collection,
      id: doc.id,
      data: dataEn as never,
      depth: 0,
      fallbackLocale: false,
      locale: 'en',
      overrideAccess: false,
      user,
    })
  }
  return doc.id
}

async function createFullFixtures(payload: Payload, fixture: PayloadFixture) {
  const countryName = fixture.nome('paese')
  const regionName = fixture.nome('regione')
  const appellationName = fixture.nome('denominazione')
  const classificationName = fixture.nome('classificazione')
  const wineTypeName = fixture.nome('tipo-vino')
  const spiritTypeName = fixture.nome('tipo-distillato')
  const drinkTypeName = fixture.nome('tipo-bevanda')
  const allergenName = fixture.nome('allergene')
  const dishCategoryName = fixture.nome('categoria-piatto')
  const fixedCategoryName = fixture.nome('categoria-menu')

  const country = await fixture.crea(COUNTRIES_SLUG, { name: countryName, enabled: true })
  const region = await fixture.crea(REGIONS_SLUG, {
    name: regionName,
    country: country.id,
    enabled: true,
  })
  const appellation = await fixture.crea(APPELLATIONS_SLUG, {
    name: appellationName,
    region: region.id,
  })
  const classification = await fixture.crea(CLASSIFICATIONS_SLUG, {
    name: classificationName,
    country: country.id,
  })
  const wineType = await fixture.crea(WINE_TYPES_SLUG, { name: wineTypeName })
  const spiritType = await fixture.crea(SPIRIT_TYPES_SLUG, { name: spiritTypeName })
  const drinkType = await fixture.crea(DRINK_TYPES_SLUG, { name: drinkTypeName })
  const allergen = await fixture.crea(ALLERGENS_SLUG, { name: allergenName })
  const dishCategory = await fixture.crea(DISH_CATEGORIES_SLUG, { name: dishCategoryName })
  const fixedCategory = await fixture.crea(FIXED_MENU_CATEGORIES_SLUG, {
    name: fixedCategoryName,
    visibility: 'dinner_only',
    disabled: false,
  })

  const dish = {
    nameIt: fixture.nome('piatto-valori'),
    nameEn: fixture.nome('dish-values-en'),
    descriptionIt: 'Descrizione italiana completa 6.12',
    descriptionEn: 'Complete English description 6.12',
    price: 11.5,
  }
  const dishId = await createLocalizedDoc(
    payload,
    fixture,
    DISHES_SLUG,
    {
      name: dish.nameIt,
      description: dish.descriptionIt,
      price: dish.price,
      category: dishCategory.id,
      allergens: [allergen.id],
      glutenFree: true,
      dairyFree: true,
      vegan: true,
      eggFree: true,
      soldOut: true,
      disabled: false,
    },
    { name: dish.nameEn, description: dish.descriptionEn },
  )

  const wine = {
    name: fixture.nome('vino-valori'),
    descriptionIt: 'Descrizione vino italiana 6.12',
    descriptionEn: 'Wine English description 6.12',
    winery: 'Cantina verifica 6.12',
  }
  const wineId = await createLocalizedDoc(
    payload,
    fixture,
    WINES_SLUG,
    {
      name: wine.name,
      description: wine.descriptionIt,
      winery: wine.winery,
      year: '2020',
      volume: '75 cl',
      abv: '13,5%',
      price: 24.5,
      glassPrice: 7.5,
      classification: classification.id,
      country: country.id,
      region: region.id,
      appellation: appellation.id,
      type: wineType.id,
      disabled: false,
    },
    { description: wine.descriptionEn },
  )

  const spirit = {
    name: fixture.nome('distillato-valori'),
    descriptionIt: 'Descrizione distillato italiana 6.12',
    descriptionEn: 'Spirit English description 6.12',
  }
  const spiritId = await createLocalizedDoc(
    payload,
    fixture,
    SPIRITS_SLUG,
    {
      name: spirit.name,
      description: spirit.descriptionIt,
      abv: '40%',
      aging: '12 anni',
      volume: '75 cl',
      price: 9.5,
      country: country.id,
      type: spiritType.id,
      disabled: false,
    },
    { description: spirit.descriptionEn },
  )

  const drink = {
    nameIt: fixture.nome('bevanda-valori'),
    nameEn: fixture.nome('drink-values-en'),
    descriptionIt: 'Descrizione bevanda italiana 6.12',
    descriptionEn: 'Drink English description 6.12',
  }
  const drinkId = await createLocalizedDoc(
    payload,
    fixture,
    DRINKS_SLUG,
    {
      name: drink.nameIt,
      description: drink.descriptionIt,
      price: 6.5,
      type: drinkType.id,
      country: country.id,
      abv: '5,5%',
      volume: '33 cl',
      allergens: [allergen.id],
      disabled: false,
    },
    { name: drink.nameEn, description: drink.descriptionEn },
  )

  const service = {
    nameIt: fixture.nome('servizio-valori'),
    nameEn: fixture.nome('service-values-en'),
  }
  const serviceId = await createLocalizedDoc(
    payload,
    fixture,
    MENU_SERVICES_SLUG,
    { name: service.nameIt, price: 4.5, disabled: false },
    { name: service.nameEn },
  )

  const fixedMenu = {
    nameIt: fixture.nome('menu-valori'),
    nameEn: fixture.nome('menu-values-en'),
    descriptionIt: 'Descrizione menù italiano 6.12',
    descriptionEn: 'Fixed menu English description 6.12',
    portionIt: 'Porzione italiana 6.12',
    portionEn: 'English portion 6.12',
  }
  const fixedMenuId = await createLocalizedDoc(
    payload,
    fixture,
    FIXED_MENUS_SLUG,
    {
      name: fixedMenu.nameIt,
      description: fixedMenu.descriptionIt,
      price: 45.5,
      category: fixedCategory.id,
      visibility: 'dinner_only',
      specialOnly: true,
      dishes: [{ dish: dishId, portion: fixedMenu.portionIt }],
      services: [serviceId],
      disabled: false,
    },
    {
      name: fixedMenu.nameEn,
      description: fixedMenu.descriptionEn,
      dishes: [{ dish: dishId, portion: fixedMenu.portionEn }],
    },
  )

  const specialDay = {
    date: '2098-12-20',
    messageIt: 'Messaggio italiano 6.12',
    messageEn: 'English message 6.12',
  }
  const specialDayId = await createLocalizedDoc(
    payload,
    fixture,
    SPECIAL_DAYS_SLUG,
    {
      date: specialDay.date,
      scope: 'dinner',
      disabled: false,
      content: { fixedMenus: [fixedMenuId], message: specialDay.messageIt },
    },
    { content: { message: specialDay.messageEn } },
  )

  return {
    ids: { dishId, wineId, spiritId, drinkId, serviceId, fixedMenuId, specialDayId },
    names: {
      countryName,
      regionName,
      appellationName,
      classificationName,
      wineTypeName,
      spiritTypeName,
      drinkTypeName,
      allergenName,
      dishCategoryName,
      fixedCategoryName,
    },
    dish,
    wine,
    spirit,
    drink,
    service,
    fixedMenu,
    specialDay,
  }
}

async function dishSnapshot(payload: Payload, id: number | string) {
  const it = await payload.findByID({
    collection: DISHES_SLUG,
    id,
    depth: 0,
    locale: 'it',
    overrideAccess: true,
  }) as Dish
  const en = await payload.findByID({
    collection: DISHES_SLUG,
    id,
    depth: 0,
    fallbackLocale: false,
    locale: 'en',
    overrideAccess: true,
  }) as Dish
  return {
    nameIt: it.name,
    descriptionIt: it.description,
    nameEn: en.name,
    descriptionEn: en.description,
    category: relationshipId(it.category),
    allergens: (it.allergens ?? []).map(relationshipId),
    glutenFree: it.glutenFree,
    dairyFree: it.dairyFree,
    vegan: it.vegan,
    eggFree: it.eggFree,
    soldOut: it.soldOut,
    disabled: it.disabled,
  }
}

async function expectValue(sheet: Locator, selector: string, value: string) {
  await expect(sheet.locator(selector)).toHaveValue(value)
}

test(`6.12 C1: i sette fogli mostrano tutti i valori e Piatti salva solo il prezzo ${projectTag(PHONE)}`, async ({
  page,
  payload,
  payloadWorker,
}) => {
  test.skip(test.info().project.name !== PHONE, 'prova C1 richiesta solo a 390 px chiaro')
  const fixtures = await createFullFixtures(payloadWorker, payload)
  mkdirSync(join(E2E_ESITI_DIR, 'img'), { recursive: true })

  let sheet = await openSheet(page, '/app/menu', 'Piatti', `Modifica ${fixtures.dish.nameIt}`)
  await expectValue(sheet, '#dish-field-name', fixtures.dish.nameIt)
  await expectValue(sheet, '#dish-field-description', fixtures.dish.descriptionIt)
  await expectValue(sheet, '#dish-field-name-en', fixtures.dish.nameEn)
  await expectValue(sheet, '#dish-field-description-en', fixtures.dish.descriptionEn)
  await expectValue(sheet, '#dish-field-price', '11,5')
  await expect(sheet.locator('#dish-field-category')).toContainText(fixtures.names.dishCategoryName)
  await expect(sheet.getByRole('button', { name: fixtures.names.allergenName })).toHaveAttribute('aria-pressed', 'true')
  for (const label of ['Senza glutine', 'Senza latticini', 'Vegano', 'Senza uovo']) {
    await expect(sheet.getByRole('checkbox', { name: label })).toBeChecked()
  }
  await expect(sheet.getByRole('switch').first()).toBeChecked()
  await page.screenshot({
    path: join(E2E_ESITI_DIR, 'img', 'piatto-valori-390.png'),
    fullPage: false,
  })

  const before = await dishSnapshot(payloadWorker, fixtures.ids.dishId)
  await sheet.locator('#dish-field-price').fill('12,5')
  await sheet.getByRole('button', { name: 'Salva', exact: true }).click()
  await expect(sheet).not.toBeVisible()
  const after = await dishSnapshot(payloadWorker, fixtures.ids.dishId)
  expect(after).toEqual(before)
  const savedDish = await payloadWorker.findByID({
    collection: DISHES_SLUG,
    id: fixtures.ids.dishId,
    depth: 0,
    overrideAccess: true,
  }) as Dish
  expect(savedDish.price).toBe(12.5)

  sheet = await openSheet(page, '/app/menu/wines', 'Vini', `Modifica ${fixtures.wine.name}`)
  await expectValue(sheet, '#wine-field-name', fixtures.wine.name)
  await expectValue(sheet, '#wine-field-winery', fixtures.wine.winery)
  await expectValue(sheet, '#wine-field-year', '2020')
  await expectValue(sheet, '#wine-field-volume', '75 cl')
  await expectValue(sheet, '#wine-field-abv', '13,5%')
  await expectValue(sheet, '#wine-field-description', fixtures.wine.descriptionIt)
  await expectValue(sheet, '#wine-field-description-en', fixtures.wine.descriptionEn)
  await expectValue(sheet, '#wine-field-price', '24,5')
  await expectValue(sheet, '#wine-field-glass-price', '7,5')
  for (const [selector, value] of [
    ['#wine-field-type', fixtures.names.wineTypeName],
    ['#wine-field-country', fixtures.names.countryName],
    ['#wine-field-region', fixtures.names.regionName],
    ['#wine-field-appellation', fixtures.names.appellationName],
    ['#wine-field-classification', fixtures.names.classificationName],
  ] as const) {
    await expect(sheet.locator(selector)).toContainText(value)
  }
  await closeSheet(page)

  sheet = await openSheet(page, '/app/menu/spirits', 'Distillati', `Modifica ${fixtures.spirit.name}`)
  await expectValue(sheet, '#spirit-field-name', fixtures.spirit.name)
  await expectValue(sheet, '#spirit-field-description', fixtures.spirit.descriptionIt)
  await expectValue(sheet, '#spirit-field-description-en', fixtures.spirit.descriptionEn)
  await expect(sheet.locator('#spirit-field-aging')).toContainText('12 anni')
  await expect(sheet.locator('#spirit-field-abv')).toContainText('40%')
  await expect(sheet.locator('#spirit-field-type')).toContainText(fixtures.names.spiritTypeName)
  await expect(sheet.locator('#spirit-field-country')).toContainText(fixtures.names.countryName)
  await expectValue(sheet, '#spirit-field-price', '9,5')
  await closeSheet(page)

  sheet = await openSheet(page, '/app/menu/drinks', 'Bevande', `Modifica ${fixtures.drink.nameIt}`)
  await expectValue(sheet, '#drink-field-name', fixtures.drink.nameIt)
  await expectValue(sheet, '#drink-field-name-en', fixtures.drink.nameEn)
  await expectValue(sheet, '#drink-field-description', fixtures.drink.descriptionIt)
  await expectValue(sheet, '#drink-field-description-en', fixtures.drink.descriptionEn)
  await expect(sheet.locator('#drink-field-volume')).toContainText('33 cl')
  await expect(sheet.locator('#drink-field-abv')).toContainText('5,5%')
  await expect(sheet.locator('#drink-field-type')).toContainText(fixtures.names.drinkTypeName)
  await expect(sheet.locator('#drink-field-country')).toContainText(fixtures.names.countryName)
  await expectValue(sheet, '#drink-field-price', '6,5')
  await closeSheet(page)

  sheet = await openSheet(page, '/app/menu/services', 'Servizi', `Modifica ${fixtures.service.nameIt}`)
  await expectValue(sheet, '#service-field-name', fixtures.service.nameIt)
  await expectValue(sheet, '#service-field-name-en', fixtures.service.nameEn)
  await expectValue(sheet, '#service-field-price', '4,5')
  await closeSheet(page)

  sheet = await openSheet(page, '/app/menu/fixed', 'Menù fissi', `Modifica ${fixtures.fixedMenu.nameIt}`)
  await expectValue(sheet, '#fixed-menu-field-name', fixtures.fixedMenu.nameIt)
  await expectValue(sheet, '#fixed-menu-field-description', fixtures.fixedMenu.descriptionIt)
  await expectValue(sheet, '#fixed-menu-field-price', '45,5')
  await expect(sheet.locator('#fixed-menu-field-category')).toContainText(fixtures.names.fixedCategoryName)
  await expect(sheet.locator('#fixed-menu-field-visibility')).toContainText('Solo cena')
  await expect(sheet.getByText(fixtures.dish.nameIt, { exact: false })).toBeVisible()
  expect(await sheet.locator('input').evaluateAll(
    (inputs, value) => inputs.some((input) => (input as HTMLInputElement).value === value),
    fixtures.fixedMenu.portionIt,
  )).toBe(true)
  await expect(sheet.getByText(fixtures.service.nameIt, { exact: false })).toBeVisible()
  await expectValue(sheet, '#fixed-menu-field-name-en', fixtures.fixedMenu.nameEn)
  await expectValue(sheet, '#fixed-menu-field-description-en', fixtures.fixedMenu.descriptionEn)
  expect(await sheet.locator('input').evaluateAll(
    (inputs, value) => inputs.some((input) => (input as HTMLInputElement).value === value),
    fixtures.fixedMenu.portionEn,
  )).toBe(true)
  await closeSheet(page)

  sheet = await openSheet(
    page,
    '/app/menu/special-days',
    'Giorni speciali',
    `Modifica il giorno speciale di ${formatSpecialDayListDate(fixtures.specialDay.date)}`,
  )
  await expectValue(sheet, '#special-day-field-date', fixtures.specialDay.date)
  await expect(sheet.locator('#special-day-field-scope')).toContainText('Solo cena')
  await expect(sheet.getByText(fixtures.fixedMenu.nameIt, { exact: true })).toBeVisible()
  await expectValue(sheet, '#special-day-message-it', fixtures.specialDay.messageIt)
  await expectValue(sheet, '#special-day-message-en', fixtures.specialDay.messageEn)
})

test(`6.12 C2: Salva resta disattivato durante la lettura del piatto ${projectTag(PHONE)}`, async ({
  page,
  payload,
  payloadWorker,
}) => {
  test.skip(test.info().project.name !== PHONE, 'prova C2 richiesta solo a 390 px chiaro')
  const name = payload.nome('salva-caricamento')
  const id = await createDishAsManager(
    payloadWorker,
    payload.managerEmail,
    name,
    payload.defaultDishCategoryId,
  )
  payload.registerCreated(DISHES_SLUG, id)
  await page.goto('/app/menu', { waitUntil: 'domcontentloaded' })
  await waitForList(page, 'Piatti')
  await page.getByRole('button', { name: `Modifica ${name}`, exact: true }).click()
  const sheet = page.locator('[data-slot=sheet-content]')
  await expect(sheet.locator('[data-slot=skeleton]').first()).toBeVisible()
  await expect(sheet.getByRole('button', { name: 'Salva', exact: true })).toBeDisabled()
  await expect(sheet.locator('[data-slot=skeleton]')).toHaveCount(0)
  await expect(sheet.getByRole('button', { name: 'Salva', exact: true })).toBeEnabled()
})

async function createLongNameFixtures(payloadWorker: Payload, payload: PayloadFixture) {
  const prefix = payload.nome('nome-lungo-')
  const dishName = `${prefix} piatto dal nome lungo con ingredienti stagionali e preparazione della casa `.repeat(3).slice(0, 120)
  const wineName = `${prefix} vino dal nome lungo con denominazione completa e indicazione della cantina `.repeat(3).slice(0, 120)
  const dishId = await createDishAsManager(
    payloadWorker,
    payload.managerEmail,
    dishName,
    payload.defaultDishCategoryId,
  )
  payload.registerCreated(DISHES_SLUG, dishId)

  const wineType = await payloadWorker.find({
    collection: WINE_TYPES_SLUG,
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const countries = await payloadWorker.find({
    collection: COUNTRIES_SLUG,
    where: { enabled: { equals: true } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const typeId = wineType.docs[0]?.id
  const countryId = countries.docs[0]?.id
  if (typeId == null || countryId == null) throw new Error('tassonomie vino mancanti')
  const user = await managerUser(payloadWorker, payload.managerEmail)
  const wine = await payloadWorker.create({
    collection: WINES_SLUG,
    data: { name: wineName, price: 18, type: typeId, country: countryId },
    depth: 0,
    overrideAccess: false,
    user,
  })
  payload.registerCreated(WINES_SLUG, wine.id)
  return { dishId, dishName, wineId: wine.id, wineName }
}

async function expectNameTextareaFits(locator: Locator) {
  await expect(locator).toBeVisible()
  const metrics = await locator.evaluate((element) => {
    const textarea = element as HTMLTextAreaElement
    return {
      clientHeight: textarea.clientHeight,
      scrollHeight: textarea.scrollHeight,
      rows: textarea.rows,
    }
  })
  expect(metrics.rows).toBeLessThanOrEqual(3)
  expect(metrics.clientHeight).toBeGreaterThanOrEqual(44)
  expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.clientHeight + 1)
}

async function verifyLongNameFlow(
  page: Page,
  payloadWorker: Payload,
  collection: typeof DISHES_SLUG | typeof WINES_SLUG,
  id: number | string,
  path: string,
  heading: string,
  name: string,
  selector: string,
  screenshot?: string,
) {
  const sheet = await openSheet(page, path, heading, `Modifica ${name}`)
  const field = sheet.locator(selector)
  await expect(field).toHaveValue(name)
  await expectNameTextareaFits(field)
  const box = await field.boundingBox()
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
  await field.press('End')
  await field.press('Enter')
  await expect(field).toHaveValue(name)
  const pasted = `${name.slice(0, 55)}\n${name.slice(55)}`
  await field.fill(pasted)
  const normalized = pasted.replace(/\n/g, ' ')
  await expect(field).toHaveValue(normalized)
  await expectNameTextareaFits(field)
  if (screenshot) {
    mkdirSync(join(E2E_ESITI_DIR, 'img'), { recursive: true })
    await page.screenshot({ path: join(E2E_ESITI_DIR, 'img', screenshot), fullPage: false })
  }
  await sheet.getByRole('button', { name: 'Salva', exact: true }).click()
  await expect(sheet).not.toBeVisible()
  const saved = await payloadWorker.findByID({ collection, id, depth: 0, overrideAccess: true })
  expect(saved.name).toBe(normalized)
}

for (const project of [PHONE, NOTEBOOK] as const) {
  test(`6.12 C3: nomi lunghi Piatti e Vini, Invio e incolla ${projectTag(project)}`, async ({
    page,
    payload,
    payloadWorker,
  }) => {
    test.skip(test.info().project.name !== project, `prova C3 richiesta solo su ${project}`)
    const fixtures = await createLongNameFixtures(payloadWorker, payload)
    await verifyLongNameFlow(
      page,
      payloadWorker,
      DISHES_SLUG,
      fixtures.dishId,
      '/app/menu',
      'Piatti',
      fixtures.dishName,
      '#dish-field-name',
      project === PHONE ? 'nome-lungo-tre-righe-390.png' : undefined,
    )
    await verifyLongNameFlow(
      page,
      payloadWorker,
      WINES_SLUG,
      fixtures.wineId,
      '/app/menu/wines',
      'Vini',
      fixtures.wineName,
      '#wine-field-name',
      project === NOTEBOOK ? 'foglio-vino-1280.png' : undefined,
    )
  })
}

test(`6.12 C3: il nome cresce in WebKit ${projectTag(WEBKIT)}`, async ({
  page,
  payload,
  payloadWorker,
}) => {
  test.skip(test.info().project.name !== WEBKIT, 'prova richiesta solo nel progetto WebKit')
  const password = generateTestPassword()
  const user = await provisionTestUser(payloadWorker, password)
  try {
    const login = await page.request.post('/api/users/login/app', {
      form: { email: user.email, password },
      maxRedirects: 0,
    })
    expect(login.status()).toBe(302)
    const cookieHeader = login.headers()['set-cookie'] ?? ''
    const token = /(?:^|;\s*)payload-token=([^;]+)/.exec(cookieHeader)?.[1]
    expect(token).toBeTruthy()
    await page.context().addCookies([
      {
        name: 'payload-token',
        value: token!,
        domain: 'localhost',
        path: '/',
        httpOnly: true,
        secure: false,
        sameSite: 'Lax',
      },
    ])

    const prefix = payload.nome('webkit-')
    const name = `${prefix} piatto dal nome lungo con ingredienti stagionali e preparazione della casa `.repeat(3).slice(0, 120)
    const id = await createDishAsManager(
      payloadWorker,
      user.email,
      name,
      payload.defaultDishCategoryId,
    )
    payload.registerCreated(DISHES_SLUG, id)
    const sheet = await openSheet(page, '/app/menu', 'Piatti', `Modifica ${name}`)
    await expectNameTextareaFits(sheet.locator('#dish-field-name'))
  } finally {
    await deleteTestUser(payloadWorker, user.email)
  }
})
