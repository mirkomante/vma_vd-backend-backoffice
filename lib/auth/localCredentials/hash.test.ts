import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { describe, it } from 'node:test'

import { hashLocalPassword, verifyLocalPassword } from './hash.ts'

const V1_HASH_RE = /^pbkdf2-sha256-v1:[0-9a-f]{64}$/
const SALT_RE = /^[0-9a-f]{64}$/

describe('hashLocalPassword', () => {
  it('produce hash v1 e salt conformi; salt distinti a parità di password', async () => {
    const password = 'TestPassword8!Aa'
    const first = await hashLocalPassword(password)
    const second = await hashLocalPassword(password)

    assert.match(first.hash, V1_HASH_RE)
    assert.match(first.salt, SALT_RE)
    assert.match(second.hash, V1_HASH_RE)
    assert.match(second.salt, SALT_RE)
    assert.notEqual(first.salt, second.salt)
    assert.notEqual(first.hash, second.hash)
  })
})

describe('verifyLocalPassword', () => {
  it('accetta la password giusta sull’hash appena prodotto e rifiuta una sbagliata', async () => {
    const password = 'VerifyLocal8!Bb'
    const { hash, salt } = await hashLocalPassword(password)

    assert.equal(await verifyLocalPassword(password, { hash, salt }), true)
    assert.equal(await verifyLocalPassword('wrong-password', { hash, salt }), false)
  })

  it('accetta hash legacy PBKDF2 25k / 512 byte senza prefisso', async () => {
    const password = 'Legacy8!Cc'
    const saltBuffer = crypto.randomBytes(32)
    const salt = saltBuffer.toString('hex')
    const hashRaw = crypto.pbkdf2Sync(password, salt, 25_000, 512, 'sha256')
    const hash = hashRaw.toString('hex')

    assert.equal(await verifyLocalPassword(password, { hash, salt }), true)
    assert.equal(await verifyLocalPassword('other', { hash, salt }), false)
  })

  it('accetta hash stile Payload v1 costruito manualmente', async () => {
    const password = 'PayloadV1_8!Dd'
    const saltBuffer = crypto.randomBytes(32)
    const salt = saltBuffer.toString('hex')
    const hashRaw = crypto.pbkdf2Sync(password, salt, 600_000, 32, 'sha256')
    const hash = `pbkdf2-sha256-v1:${hashRaw.toString('hex')}`

    assert.equal(await verifyLocalPassword(password, { hash, salt }), true)
  })

  it('ritorna false senza eccezioni per hash/salt mancanti o hash non hex', async () => {
    const password = 'Any8!Ee'

    assert.equal(await verifyLocalPassword(password, {}), false)
    assert.equal(await verifyLocalPassword(password, { hash: null, salt: 'aa' }), false)
    assert.equal(await verifyLocalPassword(password, { hash: 'aa', salt: null }), false)
    assert.equal(
      await verifyLocalPassword(password, {
        hash: 'pbkdf2-sha256-v1:not-hex',
        salt: '0'.repeat(64),
      }),
      false,
    )
    assert.equal(
      await verifyLocalPassword(password, {
        hash: 'not-hex-at-all',
        salt: '0'.repeat(64),
      }),
      false,
    )
  })
})