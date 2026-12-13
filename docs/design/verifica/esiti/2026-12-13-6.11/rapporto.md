# Esito verifica 6.11 — 2026-12-13
Commit di base: 2be81730947f · Lanciatore: Playwright mirato · Browser previsto: Chromium · Profili previsti: telefono-390-chiaro e notebook-1280-chiaro

## Riepilogo
OK: 0 · FALLITO: 0 · AVVISO: 0 · NON PROVATO: 5

## ERRORE-STRUMENTO (1)

Il lanciatore ha restituito «No tests found» al primo comando e dopo l’unica correzione del percorso. Nessun browser e nessun controllo sono stati avviati. In applicazione della politica §2.4, le prove sono state spostate in §5 della consegna senza un terzo tentativo.

## Esiti
| Id | Schermata/stato | Profilo/tema | Esito | Misurato | Atteso | Evidenza |
|---|---|---|---|---|---|---|
| R1 | Piatti e Vini, posizione dopo interruttore | telefono-390/chiaro | NON PROVATO | nessun test avviato | scarto ≤50 px, nessuno Skeleton | §5 punto 6 |
| R2 | sette fogli, apertura prima della lettura | telefono-390/chiaro | NON PROVATO | nessun test avviato | foglio e Skeleton prima della risposta | §5 punto 6 |
| R3 | rinnovo, inattivo, logout | notebook-1280/chiaro | NON PROVATO | nessun test avviato | cinque casi del mandato | §5 punto 7 |
| R4 | nome cliccabile Piatti/Vini | notebook-1280/chiaro | NON PROVATO | nessun test avviato | foglio corretto, azioni invariate | §5 punto 6 |
| R5 | vini-filtri-origine | telefono-390/chiaro | NON PROVATO | nessun test avviato | segnaposto dipendenti | §5 punto 6 |

## Prove indipendenti riuscite

- `pnpm typecheck`, lint (0 errori), `pnpm ui:check`, `pnpm e2e:wire`, `pnpm build`: OK.
- `lib/app/sessionRefresh.test.ts`: 3/3 OK nei due avvii degli unitari; suite completa NON PROVATA per risoluzione alias.
- `pnpm payload run scripts/verify-roles-8_3.ts`: OK e pulizia utenti di prova OK.
- 10 GET pubbliche `/app/login`: 10/10 HTTP 200; dettagli in consegna §6.
