# Esito verifica 6.10 — 2026-12-13

Branch: `feat/6.10-rifiniture-mobile-menu` · base T0: `2ab42f3180f8` · ambiente: locale, Chromium Playwright · stato complessivo: **PARZIALE**.

## Riepilogo

- L0: typecheck, lint (0 errori; 69 avvisi preesistenti), ui:check, wire e 143/143 unitari OK.
- Build: `pnpm build` OK.
- Smoke finale: 6/6 OK.
- Controlli 6.10 in `rifiniture-6_10.spec.ts`: 26/26 OK su telefono 390 e notebook 1280, tema chiaro.
- Screenshot: 3/3 test OK; 12 PNG richiesti presenti. C3 Piatti a 390 scuro OK.
- Flussi legacy: Menù fissi eliminazione dal foglio OK; Giorni speciali eliminazione dal foglio **NON PROVATO** dopo il limite di due giri di correzione.

## Esito per controllo 6.10

| Controllo | Profili provati | Esito | Evidenza |
|---|---|---|---|
| `piatti-righe-azioni` | telefono-390, notebook-1280 | OK | 2 test finali |
| `vini-righe-azioni` | telefono-390, notebook-1280 | OK | 2 test finali |
| `distillati-righe-azioni` | telefono-390, notebook-1280 | OK | 2 test finali |
| `bevande-righe-azioni` | telefono-390, notebook-1280 | OK | 2 test finali |
| `servizi-righe-azioni` | telefono-390, notebook-1280 | OK | 2 test finali |
| `menu-fissi-righe-azioni` | telefono-390, notebook-1280 | OK | 2 test finali |
| `giorni-speciali-righe-azioni` | telefono-390, notebook-1280 | OK | 2 test finali |
| `piatti-filtri-tutti` | telefono-390, notebook-1280 | OK | 2 test finali |
| `vini-filtri-tutti` | telefono-390, notebook-1280 | OK | 2 test finali |
| `distillati-filtri-tutti` | telefono-390, notebook-1280 | OK | 2 test finali |
| `bevande-filtri-tutti` | telefono-390, notebook-1280 | OK | 2 test finali |
| `piatti-elimina-dal-foglio` | telefono-390, notebook-1280 | OK | 2 test finali, compresi conferma e blocco |
| `vini-elimina-dal-foglio` | telefono-390, notebook-1280 | OK | 2 test finali e registro attività |
| `menu-fissi-elimina-dal-foglio` | telefono-390 | OK | flusso legacy giro 2 |
| `giorni-speciali-elimina-dal-foglio` | telefono-390 | NON PROVATO | il test condiviso con `giorni-speciali-elimina-registro-permessi` è terminato in ERRORE-STRUMENTO al secondo giro di correzione |

Dettaglio automatico dei 26 esiti finali: `../2026-12-13-6.10-controlli-finale/`. Cronologia dei tentativi del flusso Giorni speciali: `../2026-12-13-6.10-flussi-legacy/`, `-giro-2/`, `-giro-3/`.

## L1v indipendente

| Stato | Esito | Differenza | P/A proposto |
|---|---|---|---|
| Piatti elenco 390 chiaro/scuro e 1280 chiaro | OK | D16 visibile; nomi lunghi troncati prima dei controlli; desktop invariato | — |
| Piatti foglio, conferma e blocco 390 | OK | «Elimina» dopo separatore e fuori dal footer; dialoghi corretti | — |
| Vini elenco 390 e foglio 1280 | OK | azioni coerenti con D16; «Elimina» nel foglio | — |
| Vini filtri 390 | AVVISO | «Tutti i paesi» è leggibile e nessun valore tecnico compare; Regione e Denominazione disabilitate mostrano «Tutte…» invece dei segnaposto del PNG storico | A |
| Menù fissi elenco e categorie 390 | OK | resta il solo interruttore previsto | — |
| Giorni speciali elenco 390 | AVVISO | due righe di dati di prova mostrano «Solo pranzo ·» senza testo successivo | A |

Il primo confronto aveva rilevato taglio verticale/sovrapposizione dei nomi e due screenshot in skeleton: corretti nel primo giro visivo. Il set finale non mostra rilievi P residui. La classificazione definitiva dei due A spetta alla chat di design.

## Limiti

- Il controllo obbligatorio `giorni-speciali-elimina-dal-foglio` resta NON PROVATO: per §2.4 non è stato eseguito un terzo giro di correzione.
- I report automatici riportano il commit base perché il codice era ancora non committato durante l'esecuzione; questa relazione identifica il branch e la base T0.
- Nessun push, merge, deploy o `online:smoke`; nessun processo lasciato attivo.
