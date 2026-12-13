# Esecuzione della 6.12: correzione dei moduli del Menù (Metodo v3)

**Stato del documento**: progettazione chiusa il 2026-12-13 (Claude). Unica sede di politica, mandato e stato dell'incarico 6.12. Specifica in `fase-6-menu-digitale.md` §6.12, design in `docs/design/decisioni-layout-app.md` D17 e D18. Mirko ha chiesto la correzione il 2026-12-13 («Ok correzione 6.12», scelta (a) per il nome).

---

## 1. Stato dell'incarico

| # | Traguardo | Stato | Data | Riferimento |
|---|---|---|---|---|
| T0 | Progettazione documentale (D18, §6.12, questo file) | ✅ | 2026-12-13 | commit documentale di Mirko su `main`: hash da registrare |
| A | Politica (§2) | ✅ | 2026-12-13 | quella approvata della 6.11, con una sola restrizione: nessuna richiesta alla produzione prima di T2 |
| E | Esecuzione in Orca (§3) | 🔲 | | branch `feat/6.12-correzioni-moduli` |
| T1 | Consegna (§6) e lettura di Claude | 🔲 | | §6 |
| T2 | OK esplicito di Mirko, merge in avanti, push (= deploy) e `online:smoke` | 🔲 | | §2 |
| T3 | Prova su iPhone (§5) e accettazione di Mirko, anche della 6.11 | 🔲 | | esito registrato da Claude |

**Prossima azione**: commit locale dei documenti su `main` (T0), poi avvio in Orca con §7. Fino al rilascio: non modificare i piatti dall'App.

---

## 2. Politica

Vale la politica approvata della 6.11 (`esecuzione-6.11-rifiniture-app.md` §2, che richiama quella della 6.10), con:
- **branch** `feat/6.12-correzioni-moduli`, creato dal `main` che contiene il commit T0;
- **nessuna richiesta all'indirizzo di produzione** prima di T2: il permesso del punto 5 della 6.11 non si applica;
- **errori di invocazione** (comando o titolo di test sbagliato) **non** consumano la correzione unica: si correggono e si rilancia. La correzione unica vale per i fallimenti delle prove;
- **push**: solo dopo l'OK esplicito di Mirko su un commit preciso, un solo push, poi `online:smoke`. Commit locali successivi al push non si pushano senza un nuovo OK.

---

## 3. Mandato

**Risultato**: C1–C3 di §6.12 sul branch, verificati secondo la tabella, consegnati. Non rilasciati fino a T2.

| Rischio | Requisito | Prova | Obbligatoria |
|---|---|---|---|
| Alto (dati) | C1 | Per **ognuna** delle sette liste, a 390 px: crea con la fixture una voce di prova con tutti i campi valorizzati (per i Piatti: descrizione, traduzione inglese, allergeni, caratteristiche), apri il foglio dal nome, attendi la fine del caricamento: ogni campo mostra il valore del database. Per i Piatti, inoltre: cambia solo il prezzo, salva, rileggi dal database: tutti gli altri campi sono invariati | Sì |
| Medio | C2 | Nel codice, `disabled` di «Salva» comprende lo stato di caricamento nei sette fogli; un test su Piatti con lettura rallentata in modo semplice e affidabile (per esempio un ritardo nell'azione di lettura in sviluppo, come le simulazioni `APP_MENU_DEV_SIMULATE_*`), non con `page.route` sulle azioni server | Sì |
| Medio | C3 | A 390 e 1280 px su Piatti e Vini: un nome di 120 caratteri è visibile per intero in al massimo 3 righe; Invio non inserisce a capo; un testo incollato con a capo si salva su una riga; area di tocco ≥ 44 px. Più una verifica in WebKit (progetto Playwright WebKit, se disponibile) che il campo cresca | Sì |
| — | Sessione 6.11 | Nel test `e2e/controlli/sessione-6_11.spec.ts` l'ultima attesa accetta 401 **o** 403 (Payload risponde 403 dopo «Esci»); rilancialo una volta | Sì |
| — | Tutto | L0 e `pnpm build` | Sì |
| — | Consegna | Screenshot: foglio di un piatto con i valori (390), nome lungo su tre righe (390), foglio vino (1280) | Sì |

**Comandi del repo** (usare questi):
- controlli e2e: `E2E_SUITE=controlli pnpm e2e <file.spec.ts …>`. I titoli dei test devono finire con il suffisso di progetto (`projectTag()` di `e2e/lib/matrix-projects.ts`), altrimenti il filtro li esclude;
- unitari: `node --import ./scripts/node-test-resolve.mjs --experimental-strip-types --test 'lib/**/*.test.ts'`;
- L0: `pnpm typecheck`, `pnpm lint`, `pnpm ui:check`, `pnpm e2e:wire`; poi `pnpm build`.

**Ordine suggerito**: C1 (urgente), C2, test della sessione, C3. Commit locale con CHANGELOG dopo L0 e build.

---

## 4. Registro dell'esecuzione (lo compila il coordinatore)

| Data e ora | Agente | Modello richiesto / effettivo | Ragionamento | Attività | Esito | Durata |
|---|---|---|---|---|---|---|
| | | | | | | |

---

## 5. Prove per Mirko su iPhone, dopo il push (T3)

Dopo il deploy chiudi e riapri il backoffice in una scheda nuova. Poi, circa 2 minuti:
1. **Piatti**: apri un piatto dal nome: i campi mostrano i valori attuali, compresi descrizione e allergeni. Chiudi senza salvare.
2. **Nome lungo**: apri un piatto o un vino con il nome lungo: il nome si legge per intero e si modifica comodamente. Chiudi senza salvare, oppure salva una modifica reale se ti serve.

---

## 6. Consegna (la compila il coordinatore a T1)

Stato: pronto alla validazione / parziale (con motivo).

- Branch, commit, `git status`:
- Risultato e file modificati:
- Esito per prova della tabella §3, con riferimento in `docs/design/verifica/esiti/<data>-6.12/`:
- Prove non riuscite e motivo:
- Scostamenti e decisioni locali:
- Processi lasciati attivi:
- Decisione attesa: OK al push del commit indicato, oppure chiarimenti o difetti.

---

## 7. Avvio in Orca (testo da incollare al coordinatore)

> Lavori sul backend `/Users/mirko/Documents/GitHub/vma_vd-backend-backoffice` con il Metodo v3. Leggi `docs/piano-sviluppo/esecuzione-6.12-correzioni-moduli.md` (politica, mandato, stato) e da lì `fase-6-menu-digitale.md` §6.12 e `docs/design/decisioni-layout-app.md` D17 e D18. Rispondi subito «ricevuto, inizio», poi esegui l'incarico 6.12: crea il branch indicato, correggi C1 per primo, implementa C2 e C3, fai le prove della tabella §3 con i comandi indicati, fai il commit locale e compila §1, §4 e §6. Non fare push, merge o deploy finché, dopo la consegna, non ti do l'OK esplicito, e dopo quel push non pushare altri commit. Non aprire i file `.env*` e non fare richieste alla produzione. Chiedimi solo le decisioni dei casi di stop.

## 8. Ritorno a Claude

Dopo T1 Mirko chiede: «Leggi dal disco la consegna 6.12». Dopo la prova su iPhone, Claude registra T3 e chiude 6.11 e 6.12 in `fase-6-menu-digitale.md`, `piano.yaml` e `00-piano-generale.md`, in un commit di soli documenti da pushare con il prossimo rilascio autorizzato.
