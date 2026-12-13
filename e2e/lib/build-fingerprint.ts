import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { runProcess } from './exec'
import { E2E_BUILD_CACHE, NEXT_DIR, REPO_ROOT } from './paths'

export const BUILD_INPUT_PATHS = [
  'app/',
  'collections/',
  'components/',
  'globals/',
  'hooks/',
  'lib/',
  'public/',
  'types/',
  'next-env.d.ts',
  'next.config.ts',
  'payload-types.ts',
  'payload.config.ts',
  'postcss.config.mjs',
  'tsconfig.json',
  'package.json',
  'pnpm-lock.yaml',
] as const

export type BuildFingerprint = {
  hash: string
  fileCount: number
  untrackedCount: number
}

async function gitPaths(root: string, inputPaths: readonly string[], untrackedOnly = false): Promise<string[]> {
  const r = await runProcess(
    'git',
    [
      'ls-files',
      ...(untrackedOnly ? [] : ['--cached']),
      '--others',
      '--exclude-standard',
      '--',
      ...inputPaths,
    ],
    { cwd: root, timeoutMs: 60_000 },
  )
  if (r.code !== 0) throw new Error(`impossibile elencare gli input della build: ${r.stderr}`)
  return [...new Set(r.stdout.split('\n').map((path) => path.trim()).filter(Boolean))].sort()
}

/** Impronta del contenuto corrente degli input; commit, documenti e valori d'ambiente sono esclusi. */
export async function computeBuildFingerprint(
  root = REPO_ROOT,
  inputPaths: readonly string[] = BUILD_INPUT_PATHS,
): Promise<BuildFingerprint> {
  const [files, untracked] = await Promise.all([
    gitPaths(root, inputPaths),
    gitPaths(root, inputPaths, true),
  ])
  const hash = createHash('sha256')
  for (const relativePath of files) {
    hash.update(relativePath)
    hash.update('\0')
    const absolutePath = join(root, relativePath)
    if (existsSync(absolutePath)) hash.update(readFileSync(absolutePath))
    else hash.update('<mancante>')
    hash.update('\0')
  }
  return { hash: hash.digest('hex'), fileCount: files.length, untrackedCount: untracked.length }
}

export type BuildReuseDecision = {
  reuse: boolean
  fingerprint: BuildFingerprint
  reason: string
}

export async function resolveBuildReuse(): Promise<BuildReuseDecision> {
  const fingerprint = await computeBuildFingerprint()
  if (!existsSync(join(NEXT_DIR, 'BUILD_ID'))) {
    return { reuse: false, fingerprint, reason: 'manca .next (build assente)' }
  }
  if (!existsSync(E2E_BUILD_CACHE)) {
    return { reuse: false, fingerprint, reason: 'nessuna build e2e precedente' }
  }
  try {
    const prev = JSON.parse(readFileSync(E2E_BUILD_CACHE, 'utf8')) as {
      hash?: string
      success?: boolean
    }
    if (prev.hash === fingerprint.hash && prev.success === true) {
      return { reuse: true, fingerprint, reason: 'impronta degli input coincidente' }
    }
    return { reuse: false, fingerprint, reason: 'impronta diversa o ultima build fallita' }
  } catch {
    return { reuse: false, fingerprint, reason: 'cache build illeggibile' }
  }
}

export function markBuildSuccess(fingerprint: BuildFingerprint): void {
  mkdirSync(NEXT_DIR, { recursive: true })
  writeFileSync(
    E2E_BUILD_CACHE,
    JSON.stringify({
      ...fingerprint,
      success: true,
      at: new Date().toISOString(),
    }),
    'utf8',
  )
}
