import { computeBuildFingerprint, markBuildSuccess } from '../lib/build-fingerprint'

const fingerprint = await computeBuildFingerprint()
markBuildSuccess(fingerprint)
process.stdout.write(`Impronta build registrata (${fingerprint.fileCount} input).\n`)
