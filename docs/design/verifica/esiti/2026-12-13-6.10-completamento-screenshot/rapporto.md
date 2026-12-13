# Esito verifica — locale-prod e2e — 2026-12-13
Commit: cc1db403fe15 · Lanciatore: e2e/T1c-playwright · Browser: chromium (Playwright) · Controlli: smoke T0

## Riepilogo
OK: 3 · FALLITO: 0 · AVVISO: 0 · NON PROVATO: 0

## ERRORE-STRUMENTO (0)

## Esiti
| Id | Schermata/stato | Profilo/tema | Esito | Misurato | Atteso | Evidenza |
|---|---|---|---|---|---|---|
| screenshot 6.10 telefono chiaro [telefono-390-chiaro] | controlli/screenshots-6_10.spec.ts | telefono-390-chiaro | OK | conforme | come da JSON | passed |
| screenshot 6.10 telefono scuro [telefono-390-scuro] | controlli/screenshots-6_10.spec.ts | telefono-390-scuro | OK | conforme | come da JSON | passed |
| screenshot 6.10 notebook chiaro [notebook-1280-chiaro] | controlli/screenshots-6_10.spec.ts | notebook-1280-chiaro | OK | conforme | come da JSON | passed |

## L1v indipendente

Confronto di `/root/verifica_visiva_6_10`, sola lettura. Le altezze sono misurate tra i bordi nei PNG e normalizzate dalla cattura 1170 px alla larghezza CSS 390 px; tolleranza ±4 px, estremi inclusi.

| Immagine | Differenza osservata | Altezza attuale / riferimento | P/A proposto |
|---|---|---:|---|
| Piatti, elenco 390 chiaro | Nomi lunghi troncati prima dei controlli; solo «Terminato» e occhio. | 78 / 76 px | — |
| Piatti, elenco 390 scuro | Elenco caricato; nomi troncati e tema scuro visibile. | 78 / 76 px circa | — |
| Piatti, elenco 1280 chiaro | Elenco con matita, occhio e cestino. | n/a | — |
| Piatti, foglio con Elimina 390 | «Elimina» dopo il separatore e fuori dal piede. | n/a | — |
| Piatti, conferma 390 | Conferma sopra il foglio con «Elimina» e «Indietro». | n/a | — |
| Piatti, blocco eliminazione 390 | Messaggio sul piatto in uso e solo «Chiudi». | n/a | — |
| Vini, elenco 390 | Solo «Disponibile»; nomi lunghi troncati. | 92 / 88 px | — |
| Vini, filtri 390 | «Tutti i paesi» corretto; campi dipendenti con «Tutte…» invece dei segnaposto storici. | n/a | A |
| Vini, foglio 1280 | «Elimina» dopo il separatore e fuori dal piede. | n/a | — |
| Menù fissi, elenco 390 | Solo «Disponibile» nella riga. | 70 / 70 px | — |
| Menù fissi, categorie 390 | Solo «Attiva» nelle righe. | 76 / 72 px | — |
| Giorni speciali, elenco 390 | Il sottotitolo lungo entra nella colonna dello switch senza ellissi; altre righe mostrano «Solo pranzo ·». | 72 / 70 px | P per il mancato troncamento; A per il separatore |

Tutte le altezze campionate sono entro tolleranza. L'area del nome è provata separatamente dai sette test P1, non desunta dal PNG.
