# Esecuzione della 6.11: politica, mandato, stato e ritorno (Metodo v3)

**Stato del documento**: progettazione chiusa il 2026-12-13 (Claude). La **politica (§2) è approvata** da Mirko il 2026-12-13 (formula in §1). Questo file è l'**unica sede** di politica, mandato e stato dell'incarico 6.11. Specifica in `fase-6-menu-digitale.md` §6.11, design in `docs/design/decisioni-layout-app.md` D17. Lo schema è quello della 6.10 (`esecuzione-6.10-rifiniture-mobile-menu.md`), con le prove **divise per rischio**.

---

## 1. Stato dell'incarico

La aggiorna chi ha in mano il passo: Claude per progettazione e accettazione, il coordinatore Codex per l'esecuzione. Valori: 🔲 da fare, 🔶 in corso o parziale, ✅ fatto, ⛔ bloccato (con motivo).

| # | Traguardo | Stato | Data | Riferimento |
|---|---|---|---|---|
| T0 | Progettazione documentale (D17, §6.11, questo file) | ✅ | 2026-12-13 | `2be81730947f` su `main` |
| A | Approvazione della politica §2 | ✅ | 2026-12-13 | «Approvo» (Mirko, risposta alla proposta con le quattro differenze di §2) |
| E | Esecuzione in Orca (§3) | 🔶 | 2026-12-13 | branch `feat/6.11-rifiniture-app`; implementazione completa, prove runtime spostate in §5 per errore strumento |
| T1 | Consegna (§6) e lettura di Claude | ✅ | 2026-12-13 | consegna locale parziale in §6; commit di consegna di questo documento |
| T2 | OK esplicito di Mirko, merge in avanti su `main`, push (= deploy) e `online:smoke` | 🔲 | | §2, punto 6 |
| T3 | Giro su iPhone (§5) e accettazione di Mirko | 🔲 | | esito registrato da Claude |

**Prossima azione**: lettura della consegna e del diff da parte di Claude; poi decisione di Mirko sul commit locale. Nessun push, merge o deploy prima dell’OK esplicito.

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

Decisioni e assunzioni locali rilevanti:
- Nessun subagente usato: il mandato non lo richiedeva e l’esecuzione è rimasta nel coordinatore.
- La shell usa solo `POST /api/users/refresh-token`; nessun cambio a `collections/Users.ts`, `payload.config.ts`, login, logout o `tokenExpiration`.
- Il primo caricamento e i cambi ricerca/filtri continuano a usare lo scheletro; gli aggiornamenti successivi mantengono le righe renderizzate.
- Il giro Playwright ha restituito «No tests found» sia al primo comando sia dopo l’unica correzione del percorso. In applicazione della politica §2.4 non è stato rilanciato.
- Il comando iniziale degli unitari non risolveva gli alias `@/`; l’unica correzione con il loader e2e non li ha risolti. I tre nuovi test `sessionRefresh` sono comunque passati in entrambi i tentativi; la suite completa resta NON PROVATA.

---

## 5. Prove per Mirko su iPhone, dopo il push (T3)

Un solo giro, con i dati reali, circa 3 minuti:
1. **Piatti**: scorri a metà, tocca «Terminato» su un piatto e poi rimettilo: la pagina resta lì.
2. **Aperture**: apri il menu laterale e il foglio di un piatto e di un vino: si aprono subito; se compare il caricamento, dura poco.
3. **Vini › Filtri**: senza paese, Regione dice «Scegli prima il paese» e Denominazione «Scegli prima la regione».
4. **Notebook**: in Piatti un clic sul nome apre il foglio.
5. **Sessione**: nessuna azione ora. Nei giorni successivi osserva se, usando l'App, ti chiede ancora l'accesso; dopo 2 ore senza usarla è normale che lo chieda.

Il coordinatore aggiunge qui le prove spostate secondo la regola della correzione unica (§2, punto 4).

6. **Prove runtime spostate per ERRORE-STRUMENTO Playwright** (un solo giro, circa 5 minuti):
   - a 390 px, su Piatti e Vini, scorri a metà elenco, aziona «Terminato»/«Disponibile» e verifica che la posizione resti entro circa una riga e che non compaia lo scheletro;
   - apri un elemento in ciascuna delle sette liste (Piatti, Vini, Distillati, Bevande, Servizi, Menù fissi, Giorni speciali): il foglio deve comparire subito con lo stato di caricamento e poi riempire i campi;
   - a 1280 px, clicca il nome di un piatto e di un vino: deve aprire il foglio; matita, occhio e cestino devono restare utilizzabili;
   - in Vini › Filtri senza paese, Regione deve dire «Scegli prima il paese» e Denominazione «Scegli prima la regione».
7. **Sessione spostata per ERRORE-STRUMENTO Playwright**: durante un uso prolungato dell’App la sessione deve restare attiva; dopo «Esci», riaprire `/app` deve mostrare il login. La cadenza di 10 minuti è coperta dai tre unitari passati; disattivazione e cookie sono da validare nel giro automatico successivo, non manualmente sui dati reali.
8. **Screenshot spostati**: nello stesso giro acquisire Piatti 390 a metà lista dopo «Terminato», un foglio in caricamento 390, Vini › Filtri 390 senza paese e Piatti 1280 chiaro.
9. **L0 unitari completi**: NON PROVATO per errore di risoluzione alias del comando dopo l’unica correzione; non è una prova da ripetere su iPhone.

---

## 6. Consegna (la compila il coordinatore a T1)

Stato: **parziale, pronto alla validazione documentale**. Implementazione R1–R5 completata; prove runtime, screenshot e unitari completi NON PROVATI per errore strumento dopo la correzione unica e trasferiti in §5.

- Branch, commit, `git status`: `feat/6.11-rifiniture-app`; commit locale di consegna (questo commit; hash comunicato al ritorno); al pre-commit sono attesi solo i file dell’incarico, nessun file `.env*`, schema, collection, global o migrazione.
- Risultato e file modificati: R1 aggiornamenti di fondo senza scheletro; R2 apertura immediata con `MenuFormLoadingState` nei sette fogli; R3 `AppSessionRefresh` e helper unitario; R4 nome cliccabile nelle tabelle; R5 segnaposto dipendenti Vini; test 6.11, wire, CHANGELOG e questa consegna.
- Esito per prova della tabella §3, con riferimento in `docs/design/verifica/esiti/2026-12-13-6.11/`:
  - R3: tre unitari della logica temporale OK; `verify-roles-8_3.ts` OK e pulizia utenti di prova OK; flussi cookie valido/attività, scheda nascosta, utente disattivato e logout NON PROVATI perché Playwright non ha trovato i test dopo l’unica correzione;
  - R1, R2, R4, R5 e screenshot: NON PROVATI per lo stesso ERRORE-STRUMENTO; le spec mirate sono presenti e `e2e:wire` riconosce `vini-filtri-origine`;
  - L0: `pnpm typecheck` OK; lint 0 errori e 69 avvisi preesistenti; `pnpm ui:check` OK dopo una correzione ammessa; `pnpm e2e:wire` OK (252 id); unitari completi NON PROVATI per alias, con 87 test passati e 22 errori di caricamento, inclusi i 3/3 nuovi OK; `pnpm build` OK;
  - script ruoli: OK su database di sviluppo, inclusi utente inattivo e pulizia.
- Prove spostate a Mirko (§5) e motivo: punti 6–9, perché il lanciatore Playwright ha prodotto due volte «No tests found» e il comando unitario due volte errori di risoluzione alias; raggiunto il limite di una correzione.
- Misure di R2 (prima/dopo, indirizzo pubblico) e conclusione sulla causa: misure locali prima/dopo e menu laterale NON PROVATE perché il test non è partito. Le 10 GET di sola lettura a `https://vma-vd-backend-backoffice-git-437074136999.europe-west1.run.app/app/login` sono tutte 200; TTFB in secondi: `0.456, 0.102, 0.093, 0.096, 0.093, 0.087, 0.086, 0.104, 0.154, 0.091` (totale `0.463–0.164`). La prima richiesta è ~4,4× la mediana delle successive, compatibile con una componente server/istanza; non basta per attribuire con certezza un cold start.
- Scostamenti e decisioni locali: nessuna modifica a Cloud Run o produzione; nessun login pubblico; nessun file `.env*` aperto o modificato (i comandi autorizzati li hanno caricati autonomamente). La prova L0 unitari non è stata tentata una terza volta, per rispettare §2.4.
- Agenti, modelli, tentativi, durata, consumi (rimando a §4): solo `/root`; un’implementazione, una correzione `ui:check`, una correzione per Playwright e unitari; consumo non esposto.
- Processi lasciati attivi: nessuno; server `pnpm dev` arrestato dopo lo script ruoli.
- Decisione attesa: lettura di Claude e indicazione di eventuali difetti. **Non è richiesto né autorizzato alcun push, merge o deploy** finché Mirko non dà l’OK esplicito su un commit preciso.

---

## 7. Avvio in Orca (testo da incollare al coordinatore, dopo l'approvazione)

> Lavori sul backend `/Users/mirko/Documents/GitHub/vma_vd-backend-backoffice` con il Metodo v3. Leggi `docs/piano-sviluppo/esecuzione-6.11-rifiniture-app.md` (politica approvata, mandato, stato) e da lì `fase-6-menu-digitale.md` §6.11, `docs/design/decisioni-layout-app.md` D17 e la politica della 6.10 che richiama. Rispondi subito «ricevuto, inizio», poi esegui l'incarico 6.11: crea il branch indicato, implementa, fai solo le prove della tabella §3 con al massimo una correzione per prova, sposta in §5 quelle che non passano, fai il commit locale e compila §1, §4 e §6. Non fare push, merge o deploy finché, dopo la consegna, non ti do l'OK esplicito. Non aprire i file `.env*` e non toccare la produzione oltre le richieste di sola lettura di §2, punto 5. Chiedimi solo le decisioni dei casi di stop.

## 8. Ritorno a Claude

Dopo T1 Mirko chiede a Claude: «Leggi dal disco la consegna 6.11». Claude legge consegna, diff, esiti e screenshot e propone l'OK al push o le correzioni. Dopo il giro su iPhone registra T3 e chiude §6.11, `piano.yaml` (`fase-6.11`) e `00-piano-generale.md` in un commit di soli documenti, che andrà su `main` con il push successivo autorizzato.
