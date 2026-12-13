# Esecuzione della 6.11: politica, mandato, stato e ritorno (Metodo v3)

**Stato del documento**: progettazione chiusa il 2026-12-13 (Claude). La **politica (§2) è approvata** da Mirko il 2026-12-13 (formula in §1). Questo file è l'**unica sede** di politica, mandato e stato dell'incarico 6.11. Specifica in `fase-6-menu-digitale.md` §6.11, design in `docs/design/decisioni-layout-app.md` D17. Lo schema è quello della 6.10 (`esecuzione-6.10-rifiniture-mobile-menu.md`), con le prove **divise per rischio**.

---

## 1. Stato dell'incarico

La aggiorna chi ha in mano il passo: Claude per progettazione e accettazione, il coordinatore Codex per l'esecuzione. Valori: 🔲 da fare, 🔶 in corso o parziale, ✅ fatto, ⛔ bloccato (con motivo).

| # | Traguardo | Stato | Data | Riferimento |
|---|---|---|---|---|
| T0 | Progettazione documentale (D17, §6.11, questo file) | ✅ | 2026-12-13 | commit documentale di Mirko su `main`: hash da registrare |
| A | Approvazione della politica §2 | ✅ | 2026-12-13 | «Approvo» (Mirko, risposta alla proposta con le quattro differenze di §2) |
| E | Esecuzione in Orca (§3) | 🔲 | | branch `feat/6.11-rifiniture-app`, commit |
| T1 | Consegna (§6) e lettura di Claude | 🔲 | | §6 |
| T2 | OK esplicito di Mirko, merge in avanti su `main`, push (= deploy) e `online:smoke` | 🔲 | | §2, punto 6 |
| T3 | Giro su iPhone (§5) e accettazione di Mirko | 🔲 | | esito registrato da Claude |

**Prossima azione**: commit locale dei documenti su `main` da parte di Mirko (T0), poi avvio in Orca con il messaggio di §7.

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
| | | | | | | | | |

Decisioni e assunzioni locali rilevanti:
- …

---

## 5. Prove per Mirko su iPhone, dopo il push (T3)

Un solo giro, con i dati reali, circa 3 minuti:
1. **Piatti**: scorri a metà, tocca «Terminato» su un piatto e poi rimettilo: la pagina resta lì.
2. **Aperture**: apri il menu laterale e il foglio di un piatto e di un vino: si aprono subito; se compare il caricamento, dura poco.
3. **Vini › Filtri**: senza paese, Regione dice «Scegli prima il paese» e Denominazione «Scegli prima la regione».
4. **Notebook**: in Piatti un clic sul nome apre il foglio.
5. **Sessione**: nessuna azione ora. Nei giorni successivi osserva se, usando l'App, ti chiede ancora l'accesso; dopo 2 ore senza usarla è normale che lo chieda.

Il coordinatore aggiunge qui le prove spostate secondo la regola della correzione unica (§2, punto 4).

---

## 6. Consegna (la compila il coordinatore a T1)

Stato: pronto alla validazione / parziale (con motivo).

- Branch, commit, `git status`:
- Risultato e file modificati:
- Esito per prova della tabella §3, con riferimento in `docs/design/verifica/esiti/<data>-6.11/`:
- Prove spostate a Mirko (§5) e motivo:
- Misure di R2 (prima/dopo, indirizzo pubblico) e conclusione sulla causa:
- Scostamenti e decisioni locali:
- Agenti, modelli, tentativi, durata, consumi (rimando a §4):
- Processi lasciati attivi:
- Decisione attesa: OK al push del commit indicato, oppure chiarimenti o difetti.

---

## 7. Avvio in Orca (testo da incollare al coordinatore, dopo l'approvazione)

> Lavori sul backend `/Users/mirko/Documents/GitHub/vma_vd-backend-backoffice` con il Metodo v3. Leggi `docs/piano-sviluppo/esecuzione-6.11-rifiniture-app.md` (politica approvata, mandato, stato) e da lì `fase-6-menu-digitale.md` §6.11, `docs/design/decisioni-layout-app.md` D17 e la politica della 6.10 che richiama. Rispondi subito «ricevuto, inizio», poi esegui l'incarico 6.11: crea il branch indicato, implementa, fai solo le prove della tabella §3 con al massimo una correzione per prova, sposta in §5 quelle che non passano, fai il commit locale e compila §1, §4 e §6. Non fare push, merge o deploy finché, dopo la consegna, non ti do l'OK esplicito. Non aprire i file `.env*` e non toccare la produzione oltre le richieste di sola lettura di §2, punto 5. Chiedimi solo le decisioni dei casi di stop.

## 8. Ritorno a Claude

Dopo T1 Mirko chiede a Claude: «Leggi dal disco la consegna 6.11». Claude legge consegna, diff, esiti e screenshot e propone l'OK al push o le correzioni. Dopo il giro su iPhone registra T3 e chiude §6.11, `piano.yaml` (`fase-6.11`) e `00-piano-generale.md` in un commit di soli documenti, che andrà su `main` con il push successivo autorizzato.
