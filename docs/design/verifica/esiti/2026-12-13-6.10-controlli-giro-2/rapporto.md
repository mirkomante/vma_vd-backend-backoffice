# Esito verifica — locale-prod e2e — 2026-12-13
Commit: 2ab42f3180f8 · Lanciatore: e2e/T1c-playwright · Browser: chromium (Playwright) · Controlli: smoke T0

## Riepilogo
OK: 7 · FALLITO: 0 · AVVISO: 0 · NON PROVATO: 0

## ERRORE-STRUMENTO (1)
- bevande-filtri-tutti [telefono-390-chiaro] (telefono-390-chiaro): TimeoutError: locator.waitFor: Timeout 15000ms exceeded.

## Esiti
| Id | Schermata/stato | Profilo/tema | Esito | Misurato | Atteso | Evidenza |
|---|---|---|---|---|---|---|
| distillati-filtri-tutti [telefono-390-chiaro] | controlli/rifiniture-6_10.spec.ts | telefono-390-chiaro | OK | conforme | come da JSON | passed |
| vini-filtri-tutti [telefono-390-chiaro] | controlli/rifiniture-6_10.spec.ts | telefono-390-chiaro | OK | conforme | come da JSON | passed |
| piatti-filtri-tutti [telefono-390-chiaro] | controlli/rifiniture-6_10.spec.ts | telefono-390-chiaro | OK | conforme | come da JSON | passed |
| vini-filtri-tutti [notebook-1280-chiaro] | controlli/rifiniture-6_10.spec.ts | notebook-1280-chiaro | OK | conforme | come da JSON | passed |
| piatti-filtri-tutti [notebook-1280-chiaro] | controlli/rifiniture-6_10.spec.ts | notebook-1280-chiaro | OK | conforme | come da JSON | passed |
| distillati-filtri-tutti [notebook-1280-chiaro] | controlli/rifiniture-6_10.spec.ts | notebook-1280-chiaro | OK | conforme | come da JSON | passed |
| bevande-filtri-tutti [notebook-1280-chiaro] | controlli/rifiniture-6_10.spec.ts | notebook-1280-chiaro | OK | conforme | come da JSON | passed |
| bevande-filtri-tutti [telefono-390-chiaro] | controlli/rifiniture-6_10.spec.ts | telefono-390-chiaro | ERRORE-STRUMENTO | TimeoutError: locator.waitFor: Timeout 15000ms exceeded. | nessuna eccezione fuori asserzione | failed |
