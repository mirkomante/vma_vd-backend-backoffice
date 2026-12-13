# Esito verifica — locale-prod e2e — 2026-12-13
Commit: 022c14caf759 · Lanciatore: e2e/T1c-playwright · Browser: chromium (Playwright) · Controlli: smoke T0

## Riepilogo
OK: 4 · FALLITO: 1 · AVVISO: 0 · NON PROVATO: 0

## ERRORE-STRUMENTO (1)
- 6.12 C3: il nome cresce in WebKit [webkit-390-chiaro] (webkit-390-chiaro): TimeoutError: page.waitForURL: Timeout 30000ms exceeded.

## Esiti
| Id | Schermata/stato | Profilo/tema | Esito | Misurato | Atteso | Evidenza |
|---|---|---|---|---|---|---|
| 6.12 C1: i sette fogli mostrano tutti i valori e Piatti salva solo il prezzo [telefono-390-chiaro] | controlli/correzioni-6_12.spec.ts | telefono-390-chiaro | FALLITO | Error: [2mexpect([22m[31mlocator[39m[2m).[22mtoBeChecked[2m()[22m failed | asserzione soddisfatta | failed |
| 6.12 C2: Salva resta disattivato durante la lettura del piatto [telefono-390-chiaro] | controlli/correzioni-6_12.spec.ts | telefono-390-chiaro | OK | conforme | come da JSON | passed |
| 6.12 C3: nomi lunghi Piatti e Vini, Invio e incolla [telefono-390-chiaro] | controlli/correzioni-6_12.spec.ts | telefono-390-chiaro | OK | conforme | come da JSON | passed |
| 6.12 C3: nomi lunghi Piatti e Vini, Invio e incolla [notebook-1280-chiaro] | controlli/correzioni-6_12.spec.ts | notebook-1280-chiaro | OK | conforme | come da JSON | passed |
| 6.11 sessione: rinnovo durante l’uso, inattivo e uscita definitiva [notebook-1280-chiaro] | controlli/sessione-6_11.spec.ts | notebook-1280-chiaro | OK | conforme | come da JSON | passed |
| 6.12 C3: il nome cresce in WebKit [webkit-390-chiaro] | controlli/correzioni-6_12.spec.ts | webkit-390-chiaro | ERRORE-STRUMENTO | TimeoutError: page.waitForURL: Timeout 30000ms exceeded. | nessuna eccezione fuori asserzione | failed |
