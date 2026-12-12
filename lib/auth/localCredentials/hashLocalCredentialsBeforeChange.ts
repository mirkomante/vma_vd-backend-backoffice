import type { CollectionBeforeChangeHook } from 'payload'

import type { UserWriteData } from '@/lib/auth/roles'

import { hashLocalPassword } from './hash'

/**
 * Con `disableLocalStrategy`, Payload non hash in create/update sulla collection: l’hook
 * scrive sempre hash e salt nel formato attuale di Payload (`pbkdf2-sha256-v1:`) in creazione
 * e in aggiornamento quando è presente `password`. `verifyLocalPassword` accetta anche hash legacy.
 * I guardrail su chi può avere password restano in `assertLocalPasswordAllowed` (beforeValidate).
 */
export const hashLocalCredentialsBeforeChange: CollectionBeforeChangeHook = async ({ data }) => {
  if (!data || typeof data !== 'object') {
    return data
  }

  const writeData = data as UserWriteData & { hash?: string; salt?: string }
  const password = writeData.password

  if (!password || typeof password !== 'string') {
    return data
  }

  const { hash, salt } = await hashLocalPassword(password)
  writeData.hash = hash
  writeData.salt = salt
  delete writeData.password
  delete writeData.passwordConfirm

  return data
}
