import assert from 'node:assert/strict'
import test from 'node:test'

import { grepForProject, projectTestTitles } from './matrix-projects'

test('projectTestTitles dichiara il test solo nei profili richiesti', () => {
  const titles = projectTestTitles('controllo senza suffisso', [
    'telefono-390-chiaro',
    'notebook-1280-scuro',
  ])

  assert.deepEqual(titles, [
    'controllo senza suffisso [telefono-390-chiaro]',
    'controllo senza suffisso [notebook-1280-scuro]',
  ])
  assert.equal(titles.filter((title) => grepForProject('telefono-390-chiaro').test(title)).length, 1)
  assert.equal(titles.filter((title) => grepForProject('notebook-1280-scuro').test(title)).length, 1)
  assert.equal(titles.filter((title) => grepForProject('soglia-768-chiaro').test(title)).length, 0)
})
