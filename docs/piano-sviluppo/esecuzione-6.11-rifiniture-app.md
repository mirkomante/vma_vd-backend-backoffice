# Esecuzione della 6.11: politica, mandato, stato e ritorno (Metodo v3)

**Stato del documento**: progettazione chiusa il 2026-12-13 (Claude). La **politica (§2) è approvata** da Mirko il 2026-12-13 (formula in §1). Questo file è l'**unica sede** di politica, mandato e stato dell'incarico 6.11. Specifica in `fase-6-menu-digitale.md` §6.11, design in `docs/design/decisioni-layout-app.md` D17. Lo schema è quello della 6.10 (`esecuzione-6.10-rifiniture-mobile-menu.md`), con le prove **divise per rischio**.

---

## 1. Stato dell'incarico

La aggiorna chi ha in mano il passo: Claude per progettazione e accettazione, il coordinatore Codex per l'esecuzione. Valori: 🔲 da fare, 🔶 in corso o parziale, ✅ fatto, ⛔ bloccato (con motivo).

| # | Traguardo | Stato | Data | Riferimento |
|---|---|---|---|---|
| T0 | Progettazione documentale (D17, §6.11, questo file) | ✅ | 2026-12-13 | `2be81730947f` su `main` |
| A | Approvazione della politica §2 | ✅ | 2026-12-13 | «Approvo» (Mirko, risposta alla proposta con le quattro differenze di §2) |
| E | Esecuzione in Orca (§3) | ✅ | 2026-12-13 | commit autorizzato `152e9f2d1309aaa916180078a274ab25370e615d`; residui R2/R3 accettati da Mirko |
| T1 | Consegna (§6) e lettura di Claude | ✅ | 2026-12-13 | §6.1 recepita; giro breve e decisioni finali registrati in §6.2 |
| T2 | OK esplicito di Mirko, merge in avanti su `main`, push (= deploy) e `online:smoke` | ✅ | 2026-12-13 | ff-only e unico push eseguiti da Codex; `online:smoke` 7/7 OK sull'URL autorizzato |
| T3 | Giro su iPhone (§5) e accettazione di Mirko | 🔶 | 2026-12-13 | Mirko: punti 1 e 3 OK; 5 da osservare, non bloccante; 2 e 4 **difetto**: i fogli dei Piatti si aprono senza i valori del piatto (vini, distillati, bevande OK). Corretto nella 6.12 (`esecuzione-6.12-correzioni-moduli.md`); dopo la 6.12 Mirko chiude anche la 6.11 |

**Prossima azione**: correzione 6.12. Fino ad allora non modificare i piatti dall'App: «Terminato» e occhio sono sicuri, il foglio di modifica no.

---

## 2. Politica dell'incarico (approvata da Mirko il 2026-12-13)

Vale la politica approvata della 6.10 (`esecuzione-6.10-rifiniture-mobile-menu.md` §2), con il push su `main` dopo l'OK esplicito di Mirko (§2.6), **salvo queste differenze**:

1. **Perimetro**: R1–R5 di `fase-6-menu-digitale.md` §6.11, con i confini scritti lì. La shell `(app)` è ammessa solo per il rinnovo della sessione (R3) e, se la misura lo richiede, per il menu laterale (R2).
2. **Branch**: `feat/6.11-rifiniture-app`, creato dal `main` che contiene il commit T0. Lo stesso `main` contiene già il commit di ripristino della 6.10 (`9372e2c`), non ancora pushato: con il push di T2 andranno insieme.
3. **Prove divise per rischio** (decisione di Mirko del 2026-12-13): le prove costano in proporzione alla modifica. Si fanno solo quelle di §3. Nessun giro completo sulle schermate e nessuna L1v con agente separato: bastano gli screenshot elencati, che Claude valuta al ritorno.
4. **Una correzione al massimo** per una prova fallita. Se dopo una correzione non passa, o se lo strumento non riesce a eseguirla, la prova diventa una **prova per l'umano** in §5, con passi concreti, senza altri tentativi.
5. **Nuovo permesso, solo per R2**: richieste HTTP in sola lettura e senza sessione all'indirizzo pubblico di produzione (`/app/login`, al massimo 10 richieste), per misurare i tempi di risposta. Nessun login, nessuna scrittura, nessun accesso a GCP o alla console di Cloud Run.
6. **Push**: invariato rispetto alla 6.10, cioè solo dopo l'OK esplicito di Mirko su un commit preciso, con merge in avanti, un solo push e `online:smoke`. Il push porta anche `9372e2c`.
7. **Sessione (R3)**: tocca l'accesso all'App, quindi valgono `.cursor/rules/auth/01-autenticazione-invarianti.mdc` e le prove obbligatorie di §3. Se R3 sembra richiedere modifiche a `collections/Users.ts`, a `payload.config.ts`, ai flussi di login o di logout, o a `tokenExpiration`, il coordinatore si ferma e chiede.

---

## 3. Mandato

**Risultato**: R1–R5 implementati sul branch `feat/6.11-rifiniture-app`, verificati secondo questa tabella, consegnati. Non rilasciati fino a T2.

| Rischio | Requisito | Prova | Obbligatoria |
|---|---|---|---|
| Alto (accesso) | R3 | Test automatici, sul database di sviluppo con utenti di prova: (1) con sessione valida e attività, il client chiama il rinnovo e la scadenza del cookie avanza; (2) senza attività, o con la scheda nascosta, nessun rinnovo; (3) non più di un rinnovo ogni 10 minuti (unitario sulla logica, tempo simulato); (4) utente disattivato con cookie valido: l'App lo rimanda al login e il rinnovo non lo riporta dentro; (5) dopo «Esci» il rinnovo fallisce e l'App chiede il login. Più lo script dei ruoli `pnpm payload run scripts/verify-roles-8_3.ts`, se usa solo dati di prova del database di sviluppo | Sì |
| Medio | R1 | A 390 px con tocco simulato, su Piatti e Vini: scorri a metà lista, tocca un interruttore, la posizione resta entro 50 px e nessuno scheletro compare | Sì |
| Medio | R2 | Per ogni foglio delle sette liste, a 390 px: dopo il tocco il foglio è visibile prima che la richiesta di lettura finisca (rete rallentata nel test) e mostra lo stato di caricamento; poi i campi si riempiono | Sì |
| Medio | R4 | A 1280 px, su Piatti e Vini: clic sul nome apre il foglio di quella voce; matita, occhio e cestino invariati | Sì |
| Medio | R5 | Controllo `vini-filtri-origine` di `controlli-6.6.json`, oggi senza test: implementarlo | Sì |
| Basso | R2 | Misure prima e dopo (tocco → inizio apertura) su build di produzione locale, telefono emulato con CPU rallentata 4×, per fogli e menu laterale; tempi di 10 richieste a `/app/login` sull'indirizzo pubblico | Solo rapporto |
| — | Tutto | L0 (`pnpm typecheck`, `pnpm lint`, `pnpm ui:check`, `pnpm e2e:wire`, unitari `lib/**/*.test.ts`) e `pnpm build` | Sì |
| — | Consegna | Screenshot: Piatti 390 chiaro a metà lista dopo un tocco su «Terminato»; un foglio in caricamento a 390; Vini › Filtri 390 senza paese; Piatti 1280 chiaro | Sì |

**Ordine suggerito**: R5, R4 e R1 (piccoli), poi R2, infine R3. Commit locale con CHANGELOG dopo L0 e build. Prima di modificare: `main` pulito con T0, database di sviluppo raggiungibile, nessun giro e2e in corso.

**Criteri di completamento**: tutte le prove obbligatorie OK, oppure spostate in §5 secondo la regola della correzione unica, dichiarandolo. Una prova non eseguita non è un successo.

---

## 4. Registro dell'esecuzione (lo compila il coordinatore)

| Data e ora | Agente (ruolo) | Modello richiesto / effettivo | Ragionamento | Motivo | Attività | Esito | Durata | Consumo osservabile |
|---|---|---|---|---|---|---|---|---|
| 2026-12-13, 16:58–17:20 CET | `/root` (coordinamento, implementazione e collaudo) | modello della sessione / Codex GPT-5 | alto | continuità sul repo e gestione integrata di codice, prove, limiti e Git | letture, branch, R1–R5, test, L0/build, misure pubbliche, documenti e commit | consegna locale parziale: codice e prove statiche OK; runtime Playwright NON PROVATO per errore strumento | durata ricavata dall’orologio locale: ~22 min | non esposto |
| 2026-12-13, 17:20–17:31 CET | `/root` (completamento, collaudo e verbale) | modello della sessione / Codex GPT-5 | alto | mandato breve autorizzato da Mirko dopo §6.1 | suffissi progetto, gestione 401/403 e 5xx, test 6.11/unitari, typecheck/lint/build, evidenze e commit | R1/R4/R5 OK; unitari 146/146 OK; R2 ERRORE-STRUMENTO e R3 FALLITO formale dopo la correzione consentita, residui in §5 | ~11 min | non esposto |

Decisioni e assunzioni locali rilevanti:
- Nessun subagente usato: il mandato non lo richiedeva e l’esecuzione è rimasta nel coordinatore.
- La shell usa solo `POST /api/users/refresh-token`; nessun cambio a `collections/Users.ts`, `payload.config.ts`, login, logout o `tokenExpiration`.
- Il primo caricamento e i cambi ricerca/filtri continuano a usare lo scheletro; gli aggiornamenti successivi mantengono le righe renderizzate.
- Gli errori iniziali «No tests found» e di risoluzione alias erano di invocazione: §6.1 li ha esclusi dal limite e il completamento ha usato i comandi prescritti.
- Nel giro valido Playwright, R1/R4/R5 sono passati. R2 si è arrestato su una route già gestita dopo la correzione consentita; R3 ha superato tutti i passaggi funzionali ma l'ultima asserzione attendeva soltanto 401 mentre il rinnovo dopo logout ha restituito 403. Entrambi restano formalmente non verdi e sono conservati in §5.
- Gli unitari completi sono 146/146 OK. Poiché è cambiato codice applicativo, sono stati ripetuti anche typecheck, lint e build: tutti OK (lint con 69 avvisi preesistenti).

---

## 5. Prove per Mirko su iPhone, dopo il push (T3)

Un solo giro, con i dati reali, circa 3 minuti:
1. **Piatti**: scorri a metà, tocca «Terminato» su un piatto e poi rimettilo: la pagina resta lì.
2. **Aperture**: apri il menu laterale e il foglio di un piatto e di un vino: si aprono subito; se compare il caricamento, dura poco.
3. **Vini › Filtri**: senza paese, Regione dice «Scegli prima il paese» e Denominazione «Scegli prima la regione».
4. **Notebook**: in Piatti un clic sul nome apre il foglio.
5. **Sessione**: nessuna azione ora. Nei giorni successivi osserva se, usando l'App, ti chiede ancora l'accesso; dopo 2 ore senza usarla è normale che lo chieda.

Il coordinatore aggiunge qui le prove spostate secondo la regola della correzione unica (§2, punto 4).

6. **R2 — prova runtime residua per ERRORE-STRUMENTO Playwright** (circa 3 minuti):
   - apri un elemento in ciascuna delle sette liste (Piatti, Vini, Distillati, Bevande, Servizi, Menù fissi, Giorni speciali): il foglio deve comparire subito con lo stato di caricamento e poi riempire i campi;
7. **Sessione — residuo formale del test Playwright**: durante un uso prolungato dell’App la sessione deve restare attiva; dopo «Esci», riaprire `/app` deve mostrare il login. Il test ha osservato correttamente 500 ignorato, retry 200 alla successiva attività, assenza di rinnovo con scheda nascosta o prima di 10 minuti, disattivazione e logout; è rimasto rosso soltanto perché l'ultima asserzione accettava 401 ma il server ha risposto 403. Non disattivare utenti reali per questa verifica.

---

## 6. Consegna (la compila il coordinatore a T1)

Stato a T1: **completamento locale parziale**. Stato dopo T2: **accettato e rilasciato sul commit autorizzato**, con decisioni ed esito del rilascio in §6.2. Il difetto P di §6.1 è corretto: `AppSessionRefresh` manda al login solo per 401/403; gli altri errori non cambiano pagina e la prossima attività ritenta.

- Branch, commit, `git status`: `feat/6.11-rifiniture-app`; commit locale di completamento (questo commit; hash comunicato al ritorno). Inclusa integralmente la lettura §6.1 di Mirko/Claude; nessun file `.env*`, schema, collection, global o migrazione.
- Risultato e file modificati nel completamento: gestione 401/403 e 5xx di `AppSessionRefresh`; suffissi `projectTag()` nelle due spec 6.11; fixture isolate/dirette dei test; evidenze, CHANGELOG e questa consegna.
- Esito per prova della tabella §3, con riferimento in `docs/design/verifica/esiti/2026-12-13-6.11/`:
  - R1, R4 e R5: OK nel comando mirato; screenshot presenti;
  - R2: ERRORE-STRUMENTO su `route.continue: Route is already handled!` dopo la correzione consentita; screenshot del caricamento presente, prova delle sette liste conservata in §5;
  - R3: il test ha verificato 500 senza redirect, retry 200 alla prossima attività, cookie rinnovato, scheda nascosta, limite 10 minuti, utente inattivo e logout. Esito formalmente FALLITO solo all'ultima asserzione: risposta 403 valida, test ristretto a 401; residuo conservato in §5;
  - unitari completi: 146/146 OK con il comando di §6.1;
  - controlli ripetuti perché è cambiato codice: `pnpm typecheck` OK; lint 0 errori e 69 avvisi preesistenti; `pnpm build` OK;
  - script ruoli: OK su database di sviluppo, inclusi utente inattivo e pulizia.
- Prove rimaste a Mirko (§5) e motivo: punti 6–7 soltanto. I vecchi punti 8–9 sono rimossi perché screenshot e unitari sono passati; da punto 6 sono rimossi R1/R4/R5 perché passati.
- Misure di R2 (prima/dopo, indirizzo pubblico) e conclusione sulla causa: misure locali complete e menu laterale NON PROVATI perché R2 si è interrotto sulla route già gestita. Le 10 GET di sola lettura a `https://vma-vd-backend-backoffice-git-437074136999.europe-west1.run.app/app/login` sono tutte 200; TTFB in secondi: `0.456, 0.102, 0.093, 0.096, 0.093, 0.087, 0.086, 0.104, 0.154, 0.091` (totale `0.463–0.164`). La prima richiesta è ~4,4× la mediana delle successive, compatibile con una componente server/istanza; non basta per attribuire con certezza un cold start.
- Scostamenti e decisioni locali: nessuna nuova richiesta alla produzione; nessun file `.env*` aperto o modificato (i comandi autorizzati li hanno caricati autonomamente). Nessun ulteriore tentativo su R2 o R3 dopo la correzione consentita.
- Agenti, modelli, tentativi, durata, consumi (rimando a §4): solo `/root`; un giro valido e una correzione per ciascuna prova fallita; consumo non esposto.
- Processi lasciati attivi: nessuno; server `pnpm dev` arrestato dopo lo script ruoli.
- Decisione attesa: lettura di Claude e indicazione di eventuali difetti. **Non è richiesto né autorizzato alcun push, merge o deploy** finché Mirko non dà l’OK esplicito su un commit preciso.

### 6.1 Lettura della consegna (Claude, 2026-12-13, su `148fc56`)

- **Perimetro rispettato**: 28 file, nessuna modifica a `components/ui/**`, `collections/`, `globals/`, `migrations/`, `payload.config.ts`, login o logout. L'endpoint `POST /api/users/refresh-token` esiste anche con `disableLocalStrategy`: Payload lo registra per ogni collection con `auth` (`payload/dist/collections/config/sanitize.js`). Non è però provato a runtime.
- **Le prove non sono partite per errori di invocazione, non dello strumento**:
  1. I titoli dei test 6.11 non hanno il suffisso di progetto `[telefono-390-chiaro]` / `[notebook-1280-chiaro]` (`projectTag()` di `e2e/lib/matrix-projects.ts`, usato nei test 6.10). La configurazione filtra i test con `grepForProject()`, quindi Playwright non ne trova nessuno. Inoltre i controlli si lanciano con `E2E_SUITE=controlli`.
  2. Gli unitari del repo si lanciano con `node --import ./scripts/node-test-resolve.mjs --experimental-strip-types --test 'lib/**/*.test.ts'`, che risolve gli alias `@/` (comando delle voci di CHANGELOG precedenti).

  La regola «una correzione per prova» non va applicata a errori di invocazione: le prove spostate in §5, punti 6–9, tornano a Codex.
- **Difetto in R3 (P)**: `AppSessionRefresh` manda al login per **qualunque** risposta non OK del rinnovo. Un errore temporaneo del server (5xx) farebbe uscire un utente con la sessione valida. Correzione: mandare al login solo con 401 o 403; per altri errori ignorare e riprovare alla prossima attività.
- **Rischio da coprire prima del push**: se il rinnovo fallisse sempre in produzione, ogni pagina dell'App rimanderebbe al login. Il test di sessione è quindi obbligatorio prima dell'OK al push.
- **Raccomandazione**: un giro breve di completamento (titoli dei test, comandi corretti, correzione 401/403, riesecuzione dei soli test 6.11 e degli unitari), poi l'OK al push.

### 6.2 Esito T2 dopo l'OK esplicito di Mirko

- **Autorizzazione**: «OK push 6.11» sul commit esatto `152e9f2d1309aaa916180078a274ab25370e615d`, con URL pubblico `https://vma-vd-backend-backoffice-git-437074136999.europe-west1.run.app`.
- **Accettazione dei residui**: Mirko accetta R3 come corretto nel comportamento, perché 403 è la risposta di Payload dopo «Esci» ed è gestita dall'App; accetta R2 come errore del test, già coperto dal punto 2 di §5. I punti 6–7 di §5 non sono richiesti. «Salva» attivo durante il caricamento è classificato **A** per un incarico successivo.
- **Precondizioni §2.6**: working tree pulito; `main` locale sul T0 `2be8173`; il commit autorizzato discendeva da `main`; il diff non toccava `migrations/`, `collections/` o `globals/`. L'intervallo da pubblicare conteneva il ripristino 6.10 `9372e2c`, T0 e i due commit 6.11, come previsto da §2.2.
- **Merge e push**: `git merge --ff-only feat/6.11-rifiniture-app` riuscito; un solo `git push origin main` riuscito, da `3541466` a `152e9f2`. Nessun tag, merge commit o riscrittura della storia.
- **Smoke online**: `BASE_URL=https://vma-vd-backend-backoffice-git-437074136999.europe-west1.run.app pnpm online:smoke` — **7/7 OK** (`on1`–`on6`, `on-menu-1`); tutte le nove rotte Menù senza sessione hanno risposto 307 verso `/app/login`.
- **Stato remoto**: `origin/main` è sul commit autorizzato `152e9f2`. Questa registrazione è un commit documentale locale su `main` e non viene pushata, perché la politica autorizzava un solo push e un secondo push richiederebbe un nuovo OK.

Nessun'altra modifica applicativa, correzione o operazione di produzione è stata eseguita dopo il push.

---

## 7. Avvio in Orca (testo da incollare al coordinatore, dopo l'approvazione)

> Lavori sul backend `/Users/mirko/Documents/GitHub/vma_vd-backend-backoffice` con il Metodo v3. Leggi `docs/piano-sviluppo/esecuzione-6.11-rifiniture-app.md` (politica approvata, mandato, stato) e da lì `fase-6-menu-digitale.md` §6.11, `docs/design/decisioni-layout-app.md` D17 e la politica della 6.10 che richiama. Rispondi subito «ricevuto, inizio», poi esegui l'incarico 6.11: crea il branch indicato, implementa, fai solo le prove della tabella §3 con al massimo una correzione per prova, sposta in §5 quelle che non passano, fai il commit locale e compila §1, §4 e §6. Non fare push, merge o deploy finché, dopo la consegna, non ti do l'OK esplicito. Non aprire i file `.env*` e non toccare la produzione oltre le richieste di sola lettura di §2, punto 5. Chiedimi solo le decisioni dei casi di stop.

## 8. Ritorno a Claude

Dopo T1 Mirko chiede a Claude: «Leggi dal disco la consegna 6.11». Claude legge consegna, diff, esiti e screenshot e propone l'OK al push o le correzioni. Dopo il giro su iPhone registra T3 e chiude §6.11, `piano.yaml` (`fase-6.11`) e `00-piano-generale.md` in un commit di soli documenti, che andrà su `main` con il push successivo autorizzato.
