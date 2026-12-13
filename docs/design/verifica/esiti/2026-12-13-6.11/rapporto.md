# Esito verifica 6.11 — completamento 2026-12-13
Commit di base: `148fc56982be` · Lanciatore: Playwright mirato · Browser: Chromium · Profili: telefono-390-chiaro e notebook-1280-chiaro

## Riepilogo

OK: 3 · FALLITO: 1 · ERRORE-STRUMENTO: 1 · NON PROVATO: 0

## Esiti

| Requisito | Profilo | Esito | Osservato | Evidenza |
|---|---|---|---|---|
| R1 posizione senza scheletro | telefono-390-chiaro | OK | Piatti e Vini restano entro 50 px, nessuno scheletro | `img/piatti-390-meta-lista-dopo-terminato.png` |
| R2 apertura dei sette fogli | telefono-390-chiaro | ERRORE-STRUMENTO | le fixture dirette sono riuscite; la prova si è interrotta su `route.continue: Route is already handled!` dopo la correzione consentita | `img/foglio-piatto-caricamento-390.png`; residuo in §5 |
| R3 sessione | notebook-1280-chiaro | FALLITO formale | 500 ignorato, attività successiva rinnovata con 200, scheda nascosta e limite 10 minuti rispettati, utente inattivo rimandato al login; dopo Esci il rinnovo è stato respinto con 403, ma l'ultima asserzione del test accettava soltanto 401 | residuo in §5 |
| R4 nome cliccabile | notebook-1280-chiaro | OK | nome di Piatti e Vini apre il foglio corretto | `img/piatti-1280-nome-cliccabile.png` |
| R5 filtri origine Vini | telefono-390-chiaro | OK | Regione e Denominazione disabilitate con i segnaposto dipendenti | `img/vini-filtri-390-senza-paese.png` |

## Prove indipendenti

- Unitari: 146/146 OK con il comando prescritto.
- `pnpm typecheck`: OK.
- `pnpm lint`: OK, 0 errori e 69 avvisi preesistenti.
- `pnpm build`: OK.
- I quattro screenshot obbligatori sono presenti in `img/`.

Il test R3 conferma il comportamento richiesto dell'applicazione anche per il logout: 401 e 403 sono entrambi dinieghi di autenticazione ammessi dal mandato. L'esito resta tuttavia formalmente FALLITO perché, raggiunto il limite di correzione della prova, non è stato modificato né rilanciato.
