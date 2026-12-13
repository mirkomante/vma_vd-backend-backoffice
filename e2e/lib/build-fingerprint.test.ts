import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { computeBuildFingerprint } from './build-fingerprint'

function write(root: string, path: string, value: string): void {
  mkdirSync(join(root, path, '..'), { recursive: true })
  writeFileSync(join(root, path), value)
}

test('impronta: ignora docs e cambia con sorgenti o configurazione di build', async () => {
  const root = mkdtempSync(join(tmpdir(), 'vma-build-fingerprint-'))
  execFileSync('git', ['init', '-q'], { cwd: root })
  write(root, 'components/card.tsx', 'export const card = 1\n')
  write(root, 'next.config.ts', 'export default {}\n')
  write(root, 'docs/nota.md', 'prima\n')
  execFileSync('git', ['add', '.'], { cwd: root })

  const initial = await computeBuildFingerprint(root, ['components/', 'next.config.ts'])
  write(root, 'docs/nota.md', 'seconda\n')
  assert.equal((await computeBuildFingerprint(root, ['components/', 'next.config.ts'])).hash, initial.hash)

  write(root, 'components/card.tsx', 'export const card = 2\n')
  assert.notEqual((await computeBuildFingerprint(root, ['components/', 'next.config.ts'])).hash, initial.hash)

  write(root, 'components/card.tsx', 'export const card = 1\n')
  write(root, 'next.config.ts', 'export default { reactStrictMode: true }\n')
  assert.notEqual((await computeBuildFingerprint(root, ['components/', 'next.config.ts'])).hash, initial.hash)
})
