/**
 * Prove debito codice 8.6 — hash password locale formato Payload v1.
 * DB: vma_vd_dev (stesso DATABASE_URL di `pnpm dev`).
 *
 *   pnpm payload run scripts/verify-local-hash-8_6.ts
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { setSkipAccountCreatedEmail } from '@/lib/auth/accountEmail/context'
import { verifyLocalPassword } from '@/lib/auth/localCredentials/hash'
import { createAppLocalLoginEndpoint } from '@/lib/auth/localLogin/appEndpoint'
import { loginFailureRedirectPath } from '@/lib/auth/loginMessages'
import type { PayloadRequest } from 'payload'
import type { User } from '@/payload-types'

const TEST_RUN_ID = Date.now().toString(36)
const TEST_EMAIL = `verify-8_6-${TEST_RUN_ID}@example.invalid`
const INITIAL_PASSWORD = 'Verify8_6!AaInitial'
const UPDATED_PASSWORD = 'Verify8_6!BbUpdated'

const V1_HASH_RE = /^pbkdf2-sha256-v1:[0-9a-f]{64}$/
const appLoginHandler = createAppLocalLoginEndpoint().handler
const FAILURE_LOGIN_PATH = '/app/login'

function assertV1Credentials(user: User, label: string): void {
  if (!user.hash || !user.salt) {
    throw new Error(`${label}: hash/salt mancanti`)
  }
  if (!V1_HASH_RE.test(user.hash)) {
    throw new Error(`${label}: hash non conforme v1 (${user.hash.slice(0, 24)}…)`)
  }
}

async function callAppLogin(
  req: PayloadRequest,
  email: string,
  password: string,
): Promise<Response> {
  const loginReq = {
    ...req,
    data: { email, password },
    headers: new Headers({ 'Content-Type': 'application/json' }),
  } as PayloadRequest
  return appLoginHandler(loginReq)
}

async function main(): Promise<void> {
  const payload = await getPayload({ config })
  const skipEmailReq = { context: {} } as PayloadRequest
  setSkipAccountCreatedEmail(skipEmailReq)
  skipEmailReq.payload = payload

  const originalSendEmail = payload.sendEmail.bind(payload)
  payload.sendEmail = async () => undefined

  let userId: number | string | null = null

  try {
    const created = (await payload.create({
      collection: 'users',
      data: {
        email: TEST_EMAIL,
        adminRole: 'none',
        appRole: 'manager',
        loginMethod: 'local',
        active: true,
        password: INITIAL_PASSWORD,
        passwordConfirm: INITIAL_PASSWORD,
      },
      depth: 0,
      overrideAccess: true,
      req: skipEmailReq,
    })) as User
    userId = created.id

    let user = (await payload.findByID({
      id: userId,
      collection: 'users',
      depth: 0,
      overrideAccess: true,
      showHiddenFields: true,
    })) as User

    assertV1Credentials(user, 'create')
    if (!(await verifyLocalPassword(INITIAL_PASSWORD, user))) {
      throw new Error('create: verifyLocalPassword fallita sulla password iniziale')
    }
    console.log('OK: create — hash pbkdf2-sha256-v1 e verify password iniziale')

    await payload.update({
      id: userId,
      collection: 'users',
      data: { emailVerified: true },
      depth: 0,
      overrideAccess: true,
      req: skipEmailReq,
    })

    await payload.update({
      id: userId,
      collection: 'users',
      data: {
        password: UPDATED_PASSWORD,
        passwordConfirm: UPDATED_PASSWORD,
      },
      depth: 0,
      overrideAccess: true,
      req: skipEmailReq,
    })

    user = (await payload.findByID({
      id: userId,
      collection: 'users',
      depth: 0,
      overrideAccess: true,
      showHiddenFields: true,
    })) as User

    assertV1Credentials(user, 'update password')
    if (!(await verifyLocalPassword(UPDATED_PASSWORD, user))) {
      throw new Error('update: verify sulla nuova password fallita')
    }
    if (await verifyLocalPassword(INITIAL_PASSWORD, user)) {
      throw new Error('update: la password precedente non deve essere più valida')
    }
    console.log('OK: update password — nuovo hash v1, vecchia password invalida')

    const successLogin = await callAppLogin(skipEmailReq, TEST_EMAIL, UPDATED_PASSWORD)
    const successLocation = successLogin.headers.get('Location')
    if (successLogin.status !== 302 || successLocation !== '/app') {
      throw new Error(
        `login corretto: atteso 302 /app, ottenuto ${successLogin.status} ${successLocation}`,
      )
    }
    console.log('OK: POST login/app con password nuova → 302 /app')

    const failLogin = await callAppLogin(skipEmailReq, TEST_EMAIL, 'WrongPassword9!Xx')
    const failLocation = failLogin.headers.get('Location')
    const expectedFail = loginFailureRedirectPath(FAILURE_LOGIN_PATH)
    if (failLogin.status !== 302 || failLocation !== expectedFail) {
      throw new Error(
        `login errato: atteso 302 ${expectedFail}, ottenuto ${failLogin.status} ${failLocation}`,
      )
    }
    console.log('OK: POST login/app con password errata → rifiuto generico')
  } finally {
    payload.sendEmail = originalSendEmail
    if (userId !== null) {
      try {
        await payload.delete({
          id: userId,
          collection: 'users',
          depth: 0,
          overrideAccess: true,
        })
      } catch (error) {
        payload.logger.warn({ err: error, msg: `Pulizia utente ${userId} non riuscita` })
      }
    }
    await payload.destroy()
  }

  console.log('--- verify-local-hash-8_6 completato ---')
}

try {
  await main()
} catch (error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`verify-local-hash-8_6 fallito: ${message}`)
  process.exit(1)
}