import assert from 'node:assert/strict'
import test from 'node:test'

import { normalizeMenuName } from './menuName.ts'

test('normalizeMenuName sostituisce gli a capo con uno spazio', () => {
  assert.equal(normalizeMenuName('Ravioli\ncon verdure'), 'Ravioli con verdure')
  assert.equal(normalizeMenuName('Ravioli\r\n\r\ncon verdure'), 'Ravioli con verdure')
})

test('normalizeMenuName conserva il testo già su una riga', () => {
  assert.equal(normalizeMenuName('  Ravioli  con verdure  '), '  Ravioli  con verdure  ')
})
