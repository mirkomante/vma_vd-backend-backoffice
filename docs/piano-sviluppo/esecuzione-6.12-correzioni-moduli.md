# Esecuzione della 6.12: correzione dei moduli del Menù (Metodo v3)

**Stato del documento**: progettazione chiusa il 2026-12-13 (Claude). Unica sede di politica, mandato e stato dell'incarico 6.12. Specifica in `fase-6-menu-digitale.md` §6.12, design in `docs/design/decisioni-layout-app.md` D17 e D18. Mirko ha chiesto la correzione il 2026-12-13 («Ok correzione 6.12», scelta (a) per il nome).

---

## 1. Stato dell'incarico

| # | Traguardo | Stato | Data | Riferimento |
|---|---|---|---|---|
| T0 | Progettazione documentale (D18, §6.12, questo file) | ✅ | 2026-12-13 | `022c14caf759` su `main` |
| A | Politica (§2) | ✅ | 2026-12-13 | quella approvata della 6.11, con una sola restrizione: nessuna richiesta alla produzione prima di T2 |
| E | Esecuzione in Orca (§3) | ✅ | 2026-12-13 | commit autorizzato `900af78855f6cf8cd607ce08f0f671b4b392ad9e`; Mirko accetta la copertura umana di C1 in §5 punto 1 |
| T1 | Consegna (§6) e lettura di Claude | ✅ | 2026-12-13 | consegna recepita nell'OK al push; residuo C1 accettato da Mirko con copertura §5 punto 1 |
| T2 | OK esplicito di Mirko, merge in avanti, push (= deploy) e `online:smoke` | ✅ | 2026-12-13 | ff-only e unico push eseguiti da Codex; `online:smoke` 7/7 OK sull'URL autorizzato |
| T3 | Prova su iPhone (§5) e accettazione di Mirko, anche della 6.11 | ✅ | 2026-12-13 | Mirko: «ok tutto» (valori dei piatti con il solo prezzo modificato, nome lungo). Accettate 6.12 e 6.11 |

**Prossima azione**: nessuna per la 6.12, chiusa il 2026-12-13.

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
| 2026-12-13, 18:45–19:25 CET | `/root` (coordinamento, implementazione e collaudo) | modello della sessione / Codex GPT-5 | alto | letture, branch, C1–C3, test mirati, L0/build, evidenze, documenti e commit locale | consegna parziale: C2, C3, sessione, unitari e L0/build OK; C1 automatico fermato dopo la correzione consentita e spostato in §5 | ~40 min |

---

## 5. Prove per Mirko su iPhone, dopo il push (T3)

Dopo il deploy chiudi e riapri il backoffice in una scheda nuova. Poi, circa 3 minuti:
1. **Piatti — prova C1 spostata qui**: su un piatto di prova, o durante una variazione reale del prezzo, apri il foglio dal nome e verifica nome, descrizione, traduzione inglese, allergeni e caratteristiche. Cambia soltanto il prezzo, salva e riapri: tutti gli altri valori devono essere rimasti invariati.
2. **Nome lungo**: apri un piatto o un vino con il nome lungo: il nome si legge per intero e si modifica comodamente. Chiudi senza salvare, oppure salva una modifica reale se ti serve.

---

## 6. Consegna (la compila il coordinatore a T1)

Stato: **parziale**, pronto alla validazione. C1 è implementato ma la sua prova automatica completa è stata spostata in §5 dopo la correzione unica consentita.

- Branch, commit, `git status`: `feat/6.12-correzioni-moduli`; questo commit locale (hash comunicato nella consegna); al termine del commit, albero pulito.
- Risultato e file modificati: C1 ricrea il modulo Piatti quando arrivano i dati; C2 disattiva «Salva» durante caricamento o errore di lettura nei sette fogli; C3 introduce `MenuNameTextarea` nei sette moduli, comprese le traduzioni presenti, normalizza gli a capo e limita la crescita a tre righe; attesa sessione 6.11 aggiornata a 401/403. Modificati componenti/pagine del Menù, simulazione locale, azione Piatti, test ed evidenze; nessuno schema, dato, permesso o dipendenza.
- Esito per prova della tabella §3, con riferimenti in `docs/design/verifica/esiti/2026-12-13-6.12/` e `docs/design/verifica/esiti/2026-12-13-6.12-webkit/`:
  - C1: **PARZIALE**. Il test ha creato e aperto le fixture delle sette liste, ma si è fermato sul locator della caratteristica «Senza uovo» prima del controllo finale e del salvataggio del solo prezzo; prova completa spostata in §5 punto 1.
  - C2: **OK** a 390 px con lettura Piatti ritardata di 1.200 ms; «Salva» disabilitato durante il caricamento e abilitato dopo.
  - C3: **OK** a 390 e 1280 px su Piatti e Vini; nome di 120 caratteri entro tre righe, area ≥44 px, Invio bloccato, a capo incollato normalizzato e valore verificato nel database. **OK** anche WebKit già installato, senza download.
  - Sessione 6.11: **OK**, compresa l'attesa 401/403 dopo «Esci».
  - Unitari: **148/148 OK** con il comando prescritto. L0: typecheck, lint (0 errori; avvisi preesistenti), `ui:check` ed `e2e:wire` OK. Build: **OK**.
  - Screenshot: `nome-lungo-tre-righe-390.png` e `foglio-vino-1280.png` presenti; screenshot Piatti con tutti i valori **NON PRODOTTO**, perché C1 si è fermato prima dell'acquisizione, ed è compreso nella prova §5 punto 1.
- Prove non riuscite e motivo: soltanto C1 automatico completo. Dopo la prima correzione (`data-pressed` → `aria-pressed`), il locator successivo cercava «Senza uovo» come checkbox e non ha trovato l'elemento; per la politica §2 non sono stati fatti altri cambi o tentativi sulla prova.
- Scostamenti e decisioni locali: il giro parallelo del runner ha bloccato quattro worker ed è stato classificato errore strumentale; le prove sono state isolate con `--workers=1`. WebKit era già installato: la prova ha usato il login locale e un cookie non `Secure` limitato al test HTTP localhost, perché WebKit non applicava il cookie `Secure` su HTTP; nessun codice di autenticazione modificato. Nessun file `.env*` aperto manualmente (il lanciatore prescritto carica autonomamente l'ambiente), nessuna richiesta alla produzione.
- Processi lasciati attivi: nessuno.
- Decisione attesa: prova T3 su iPhone e accettazione finale, oppure difetti.

### 6.1 Esito T2 dopo l'OK esplicito di Mirko

- **Autorizzazione**: «OK push 6.12» sul commit esatto `900af78855f6cf8cd607ce08f0f671b4b392ad9e`, con URL pubblico indicato da Mirko. Mirko accetta C1 con la prova umana di §5 punto 1.
- **Precondizioni**: working tree pulito; `main` locale ancora sul T0 `022c14c`; `origin/main..main`, dopo il fast-forward, conteneva soltanto T0 e il commit 6.12; nessun file in `migrations/`, `collections/` o `globals/` nel diff.
- **Merge e push**: `git merge --ff-only feat/6.12-correzioni-moduli` riuscito; un solo `git push origin main` riuscito, da `f648870` a `900af78`. Nessun merge commit, tag o riscrittura della storia.
- **URL usato**: `https://vma-vd-backend-backoffice-git-437074136999.europe-west1.run.app`. Durante l'attesa `/app/login` ha risposto 200; nessuna console o log GCP consultati.
- **Smoke online**: `BASE_URL=https://vma-vd-backend-backoffice-git-437074136999.europe-west1.run.app pnpm online:smoke` — **7/7 OK** (`on1`–`on6`, `on-menu-1`); tutte le nove rotte Menù senza sessione hanno risposto 307 verso `/app/login`.
- **Stato remoto**: `origin/main` e il rilascio sono sul solo commit autorizzato `900af78`. Questa registrazione è un commit documentale locale su `main` e non viene pushata, perché un secondo push richiede un nuovo OK.

Nessun'altra modifica applicativa, correzione o operazione di produzione è stata eseguita dopo il push.

---

## 7. Avvio in Orca (testo da incollare al coordinatore)

> Lavori sul backend `/Users/mirko/Documents/GitHub/vma_vd-backend-backoffice` con il Metodo v3. Leggi `docs/piano-sviluppo/esecuzione-6.12-correzioni-moduli.md` (politica, mandato, stato) e da lì `fase-6-menu-digitale.md` §6.12 e `docs/design/decisioni-layout-app.md` D17 e D18. Rispondi subito «ricevuto, inizio», poi esegui l'incarico 6.12: crea il branch indicato, correggi C1 per primo, implementa C2 e C3, fai le prove della tabella §3 con i comandi indicati, fai il commit locale e compila §1, §4 e §6. Non fare push, merge o deploy finché, dopo la consegna, non ti do l'OK esplicito, e dopo quel push non pushare altri commit. Non aprire i file `.env*` e non fare richieste alla produzione. Chiedimi solo le decisioni dei casi di stop.

## 8. Ritorno a Claude

Dopo T1 Mirko chiede: «Leggi dal disco la consegna 6.12». Dopo la prova su iPhone, Claude registra T3 e chiude 6.11 e 6.12 in `fase-6-menu-digitale.md`, `piano.yaml` e `00-piano-generale.md`, in un commit di soli documenti da pushare con il prossimo rilascio autorizzato.
