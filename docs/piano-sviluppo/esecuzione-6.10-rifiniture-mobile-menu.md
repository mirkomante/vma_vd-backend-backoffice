# Esecuzione della 6.10: politica, mandato, stato e ritorno (Metodo v3)

**Stato del documento**: incarico chiuso e accettato il 2026-12-13 dopo la prova di Mirko su iPhone. La **politica (§2) è approvata** da Mirko il 2026-12-13, con la variante su push e prova su iPhone di §2.6 (formula in §1). Questo file è l'**unica sede** di politica, mandato e stato dell'incarico 6.10. La specifica sta in `fase-6-menu-digitale.md` §6.10, il design in `docs/design/decisioni-layout-app.md` D16 e i controlli in `docs/design/verifica/controlli-6.6.json`. Qui non si ripetono.

**Metodo**: v3, catalogo `agentic-method` (metodo 0.2.8, procedura edizione 5). È la prima prova reale del percorso Claude (progettazione) → documenti nel repo → Codex in Orca (esecuzione) → consegna a Claude e accettazione di Mirko. Non è un'adozione del metodo nel repo: niente `.method/`, niente documenti `000–040`, nessuna migrazione delle regole v2. Le regole del repo valgono come indicato in §2.8.

---

## 1. Stato dell'incarico

Una sola tabella. La aggiorna chi ha in mano il passo: Claude per progettazione e accettazione, il coordinatore Codex per l'esecuzione. Valori: 🔲 da fare, 🔶 in corso o parziale, ✅ fatto, ⛔ bloccato (con motivo).

| # | Traguardo | Stato | Data | Riferimento (commit, file, nota) |
|---|---|---|---|---|
| T0 | Progettazione documentale (D16, §6.10, controlli, questo file) | ✅ | 2026-12-13 | `2ab42f3180f8` su `main` |
| A | Approvazione della politica §2 da parte di Mirko | ✅ | 2026-12-13 | «OK la politica, con una unica variante: terminato do io l'ok a fare il push sul main per fare il test sull'iPhone» → §2.6 |
| E | Esecuzione in Orca (§3) | ✅ | 2026-12-13 | implementazione e completamento fino a `3d948ae`; residui accettati da Mirko come A/coperti da prova umana |
| T1 | Consegna pronta alla validazione (§6) | ✅ | 2026-12-13 | branch `feat/6.10-rifiniture-mobile-menu`; consegna aggiornata in §6.2 |
| T1a | Lettura della prima consegna da Claude e decisione di Mirko | ✅ | 2026-12-13 | lettura di Claude in §6.1; Mirko ha autorizzato il giro di completamento |
| T1b | Giro di completamento P1/V1/V2 e nuova L1v | ✅ | 2026-12-13 | P1 altezze OK; residuo L1v accettato come A; V1/V2 accettati con copertura umana su iPhone |
| T2 | OK esplicito di Mirko, poi merge in avanti su `main`, push (= deploy su Cloud Run) e `online:smoke` | ✅ | 2026-12-13 | OK su `3d948aef5f69782f88833220bb3d6106300742e4`; ff-only e unico push eseguiti da Codex; `online:smoke` 7/7 OK sull'URL pubblico documentato |
| T3 | Prova su iPhone vero (L3) e accettazione finale di Mirko | ✅ | 2026-12-13 | Mirko: «Ho provato la 6.10 su iPhone: tutto OK»; chiusura registrata in §6.4 |

**Prossima azione**: nessuna per la 6.10, che è chiusa. Il rilievo A sul sottotitolo lungo dei Giorni speciali resta destinato a un incarico successivo; qualunque modifica applicativa richiede un nuovo mandato.

---

## 2. Politica dell'incarico (approvata da Mirko il 2026-12-13, con la variante di §2.6)

### 2.1 Perimetro autorizzato
Le rifiniture R1–R3 di `fase-6-menu-digitale.md` §6.10, con i confini scritti lì. Nient'altro: nessun upgrade di framework o CMS, nessuna modifica all'Admin, al menù pubblico, a Home, Orari o Prenotazioni.

### 2.2 Progettazione
Claude in Claude Desktop, progetto «Dario Backoffice», con le cartelle locali del backend e del catalogo. Un cambio di applicazione o di modello per la progettazione si dichiara qui.

### 2.3 Coordinatore ed esecutori
- **Coordinatore**: Codex in Orca, con l'account ChatGPT di Mirko, nel workspace del backend.
- **Esecutori ammessi in questo incarico**: solo agenti Codex con lo stesso account. Composer, Grok e Claude Code **non** sono ammessi qui: la prova serve a validare il percorso Claude → Codex, e la variante Composer standard/Fast in Orca è ancora da chiarire.
- **Selezione dei modelli**: la fa il coordinatore, senza conferma umana, tra i modelli disponibili nell'account, per complessità, rischio e costo totale (esecuzione, revisione, correzioni), secondo `agentic-method/core/05-risorse.md`. Fast e ragionamento massimo non sono il default: vanno motivati. Per ogni agente si registrano in §5 modello richiesto ed effettivo, ragionamento e motivo.
- **Indipendenza della verifica**: il confronto visivo (L1v) e la rilettura dei test contro i controlli li fa, se possibile, un agente distinto da quello che ha scritto il codice.

### 2.4 Risorse e limiti
- **Solo la quota inclusa nel piano ChatGPT di Mirko.** Nessun credito aggiuntivo, acquisto o cambio di piano. Se la quota si esaurisce o sta per esaurirsi: checkpoint, consegna parziale (§6) e stop.
- **Tentativi**: per un controllo obbligatorio fallito, al massimo due giri di correzione (policy-test §5). Al terzo ci si ferma e si consegna il rapporto parziale.
- **Riserva**: tenere quota sufficiente per verifica finale, screenshot e consegna.
- **Misure**: durata per traguardo e consumi solo se Orca o l'account li espongono. Le stime non si spacciano per misure, e un costo mancante si dichiara mancante.

### 2.5 Ambiente, dati e operazioni locali
- **Cartella**: il checkout principale `/Users/mirko/Documents/GitHub/vma_vd-backend-backoffice`, sul branch locale `feat/6.10-rifiniture-mobile-menu` creato dal `main` che contiene il commit documentale T0. **Nessun worktree aggiuntivo**: `.env` e `.env.development.local` non sono in Git e non si copiano altrove.
- **Segreti**: i file `.env*` non si aprono, non si stampano e non si modificano. L'app li legge da sola.
- **Database**: solo quello di sviluppo locale indicato da `.env`. I test scrivono solo voci di prova `verify-ui-…` e le cancellano (motore e2e, `e2e/global-teardown.ts`). Esclusi Cloud SQL, Auth Proxy, risorse GCP, Cloud Run, Resend e qualunque dato di produzione.
- **Comandi ammessi**: `pnpm typecheck`, `pnpm lint`, `pnpm ui:check`, `pnpm e2e` (anche con filtri sui controlli), `pnpm e2e:wire`, `pnpm e2e:smoke`, gli unitari `lib/**/*.test.ts` con `node:test`, `pnpm build`, `pnpm start`, `pnpm dev`. `pnpm install --frozen-lockfile` solo se `node_modules` manca o è incoerente col lockfile.
- **Vietati**: nuove dipendenze, `shadcn add`, modifiche a `components/ui/**`, `payload migrate` e `migrate:create`, modifiche allo schema, script `import:*`, `seed:*` e `verify-*` che scrivono fuori dalle voci di prova.
- **Processi**: server e browser avviati dall'incarico si chiudono alla fine. L'unica eccezione è un server lasciato acceso per la valutazione (§6), dichiarato con porta, PID e comando per fermarlo.

### 2.6 Git, remoto e produzione
- Il backend è **in produzione**: un push su `main` avvia Cloud Build e il deploy su Cloud Run.
- **Commit locali al coordinatore**, sul branch dell'incarico, dopo L0 e L1 superati. Ogni commit ha una voce di CHANGELOG (`.cursor/rules/core/04-changelog-commit.mdc`) con solo ciò che è stato eseguito davvero.
- **Esclusi fino a T1**: push, merge in `main`, tag, riscritture della storia, deploy, `online:smoke` sulla produzione.
- **Variante approvata da Mirko (2026-12-13): push su `main` per la prova su iPhone.** Dopo la consegna T1, Mirko può dare un **OK esplicito** con una formula del tipo «OK push 6.10 sul commit {hash}; URL pubblico {https://…}». L'OK vale insieme come autorizzazione al merge, al push e al rilascio di **quel** commit: su questo backend il push su `main` *è* il rilascio. Ricevuto l'OK, il coordinatore:
  1. verifica che `main` locale non sia cambiato dal commit T0, che dopo il merge `git log origin/main..main` contenga solo il commit T0 e quelli dell'incarico (il 2026-12-13 `main` era allineato a `origin/main` su `85c120d`), e che il diff dell'incarico non tocchi `migrations/`, `collections/` o `globals/`; altrimenti si ferma e chiede;
  2. porta `main` al commit consegnato con un merge in avanti (`git merge --ff-only feat/6.10-rifiniture-mobile-menu`), senza commit di merge e senza riscrivere la storia;
  3. esegue `git push origin main` una volta sola (Mirko può farlo lui al posto del coordinatore: si scrive in §1 chi l'ha fatto);
  4. aspetta il deploy di Cloud Build (non legge console né log GCP), poi esegue `BASE_URL={URL pubblico} pnpm online:smoke` e registra l'esito in §1 e §6.
- **Dopo il push**: niente correzioni dirette su `main`. Un problema in produzione si segnala con prove e proposta (correzione o `git revert`), e ogni nuovo push richiede un nuovo OK. La prova su iPhone (L3, T3) la fa Mirko, con i dati reali già presenti in produzione e il suo account.
- La variante vale **solo per questo incarico**: la governance generale dei rilasci resta da definire (proposta G-01 del catalogo).

### 2.7 Quando fermarsi e chiedere
Il coordinatore sospende solo la parte che dipende dalla decisione e prosegue il resto autorizzato. Si ferma quando:
- serve modificare `components/ui/**`, lo schema, i testi esistenti o un permesso;
- la specifica è ambigua in modo sostanziale;
- un controllo sembra sbagliato («controllo dubbio»: non si cambia per farlo passare);
- mancano prerequisiti (database di sviluppo non raggiungibile, browser di Playwright assenti);
- si raggiunge un limite di §2.4.

La richiesta espone problema, prove, opzioni, conseguenze e raccomandazione (`core/02`). Le decisioni di progettazione tornano alla chat di design. Le decisioni prese si registrano in §5.

### 2.8 Regole del repo che valgono per Codex
`AGENTS.md` contiene solo l'avviso su Next e Codex non legge da solo `.cursor/rules/`. Il coordinatore legge e applica:
- `core/01-proporzionalita.mdc`, `core/03-validazione-testing.mdc`, `core/04-changelog-commit.mdc`;
- `stack/01-stile-codice.mdc`;
- `payload-pattern/01-architettura.mdc`, `payload-pattern/02-convenzioni-payload.mdc`;
- `ui/01-ui-app-invarianti.mdc`, `ui/02-ui-verifica-agente.mdc` per l'agente che verifica, `ui/03-ui-test-policy.mdc`;
- `docs/design/verifica/policy-test.md` e `percorso-test-v2.md`, `e2e/README.md`, ADR-116 (`overrideAccess` e `depth` espliciti nel codice nuovo).

**Conflitti v2/v3 risolti per questo incarico**:
- non si applicano la regola «una chat Composer per sottofase» e la «Parte A di proposta in attesa di risposta», perché il mandato è già approvato;
- `core/02-processo-lavoro-agente.mdc` vale per installazioni problematiche e passaggi esterni, che qui sono vietati o motivo di stop;
- commit locale all'agente e push a Mirko coincidono nelle due versioni;
- dove `policy-test.md` dice «chat di design» si intende questa chat Claude; dove dice «agente di verifica in chat pulita» si intende un agente Codex distinto (§2.3).

### 2.9 Traguardi umani
**T1**, la consegna (§6); **T2**, l'OK al push (§2.6); **T3**, la prova su iPhone e l'accettazione finale. Prima di T1 solo per i casi di §2.7. Mirko non ripete test, non installa nulla e non fa screenshot.

### 2.10 Fonti autorevoli
- Specifica: `fase-6` §6.10. Design: D16 (prevale sulle specifiche di schermata per il telefono). Controlli: `controlli-6.6.json`.
- Stato: §1 di questo file, poi la checklist di §6.10 e `piano.yaml` alla chiusura.
- Evidenze: `docs/design/verifica/esiti/<AAAA-MM-GG>-6.10/` (`rapporto.md`, `risultati.json`, `img/`).
- Storico: `CHANGELOG.md`.

---

## 3. Mandato

**Risultato**: R1–R3 di §6.10 implementati sul branch `feat/6.10-rifiniture-mobile-menu`, verificati e consegnati. Pronto alla validazione, non rilasciato.

**Prerequisiti, da controllare prima di toccare il codice**:
- branch `main` pulito con il commit T0;
- database di sviluppo raggiungibile;
- browser di Playwright presenti;
- nessun giro e2e in corso (`.next/e2e.lock`).

**Ordine di lavoro e prove**. Gli esiti sono quelli di policy-test §5: OK, FALLITO, AVVISO, ERRORE-STRUMENTO, NON PROVATO. Una prova non eseguita non è un successo.

1. **Linea di base**: L0 sul branch appena creato, prima delle modifiche. Serve a distinguere i difetti preesistenti dalle regressioni. Atteso: `pnpm e2e:wire` FALLITO solo per gli otto controlli nuovi di §6.10, ancora senza test. È la conseguenza del commit T0, non un difetto.
2. **Implementazione** di R1–R3 nei componenti di `components/app/**` e `lib/**`, con i componenti esistenti di `components/ui`. I file probabili sono in §6.10 «Oggi», ma l'elenco non è vincolante.
3. **Test e2e**:
   - aggiornare i test esistenti secondo `regola_d16` di `controlli-6.6.json`;
   - implementare i controlli nuovi e riscritti di §6.10;
   - aggiornare `e2e/controlli/wire-registry.json`.
   
   Le attese dei controlli non si indeboliscono. Se un'attesa sembra sbagliata si apre un «controllo dubbio» e la si lascia com'è.
4. **L0**: `pnpm typecheck`, `pnpm lint`, `pnpm ui:check`, `pnpm e2e:wire`, unitari `lib/**/*.test.ts`. Tutto OK.
5. **L1 e controlli della 6.10**, su `telefono-390` (tocco simulato) e `notebook-1280`, tema chiaro:
   - il nucleo di L1 delle sette schermate (Piatti, Vini, Distillati, Bevande, Servizi, Menù fissi, Giorni speciali);
   - **tutti** i controlli elencati in §6.10, anche quelli di livello 2;
   - C1 e C2 negli stati toccati (elenco, foglio con «Elimina», conferma, piatto bloccato, filtri);
   - C3 una volta in scuro sull'elenco Piatti a 390.
   
   Per i FALLITO valgono i limiti di §2.4.
6. **`pnpm build`** OK prima di ogni commit.
7. **Screenshot** in `esiti/<data>-6.10/img/`:
   - a 390 chiaro: elenchi di Piatti, Vini, Menù fissi (scheda Categorie compresa) e Giorni speciali; foglio di un piatto con «Elimina» in fondo; conferma aperta dal foglio; «Non si può eliminare» dal foglio; filtri dei vini con «Tutti i paesi» dopo averlo scelto;
   - a 390 scuro: elenco Piatti;
   - a 1280 chiaro: elenco Piatti (invariato) e foglio di un vino con «Elimina».
8. **L1v**: confronto degli screenshot con i PNG di `docs/design/schermate/<schermata>/`. Le differenze attese stanno nelle righe a 390 e nel pulsante «Elimina». Tutto il resto deve coincidere. Si produce una tabella di differenze (cosa, dove, P/A proposto); la classificazione la fa la chat di design.
9. **Commit locale** con CHANGELOG, aggiornamento di §1 e §5, consegna in §6.

**Criteri di completamento**: tutte le prove di 4–6 OK. Le prove di 5 contano anche se registrate come livello 2. Una prova obbligatoria FALLITA o NON PROVATA rende l'incarico **parziale**: si consegna comunque, dichiarandolo.

**Non compreso fino a T1**: push, merge, rilascio e `online:smoke`, che si fanno solo a T2 dopo l'OK di Mirko (§2.6). **Mai compreso**: L2 completo (non scatta: nessun file del «raggio largo» di policy-test §4, salvo uno stop di §2.7). L3 su iPhone tocca a Mirko (T3).

---

## 4. Questioni aperte classificate

- **Bloccanti**: nessuna, una volta approvata la politica.
- **Risolvibili nell'incarico**: la tecnica per R3 (schema dei Piatti suggerito, non imposto); la posizione esatta del separatore e di «Elimina» nel modulo, entro D16; come aprire il foglio dal pulsante del nome senza duplicare lo stato.
- **Future e indipendenti**: governance generale dei rilasci (G-01; per questo incarico vale la variante di §2.6); nella prova L3, l'osservazione sul segno visivo del nome (D16); campi a scelta dei moduli, se emergono rilievi.

---

## 5. Registro dell'esecuzione (lo compila il coordinatore)

| Data e ora | Agente (ruolo) | Modello richiesto / effettivo | Ragionamento | Motivo della scelta | Attività | Esito | Durata | Consumo osservabile |
|---|---|---|---|---|---|---|---|---|
| 2026-12-13, sessione | `/root` (coordinamento, implementazione e collaudo) | modello della sessione / Codex GPT-5 | alto | continuità sul repo e gestione integrata di codice, prove, limiti e Git | letture, branch, implementazione R1–R3, correzioni, L0/L1/build, documenti e commit | consegna parziale pronta | non esposta | non esposto |
| 2026-12-13, ricognizione | `/root/analisi_controlli` (rilettura controlli) | `gpt-6.2-astra` / `gpt-6.2-astra` | alto | analisi indipendente della copertura e dei profili | mappa 15 controlli, 28 combinazioni; rilevato il default permissivo del wire | completato, sola lettura | non esposta | non esposto |
| 2026-12-13, ricognizione | `/root/ricognizione_ui` (ricognizione UI) | `gpt-6.2-sol` / `gpt-6.2-sol` | alto | localizzare componenti e invarianti D16 prima delle modifiche | mappa righe, fogli, dialoghi e filtri; proposta d'integrazione | completato, sola lettura; interrotto dopo la consegna utile | non esposta | non esposto |
| 2026-12-13, L1v | `/root/verifica_visiva_6_10` (verifica indipendente) | `gpt-6.1-terra` / GPT-6 | alto richiesto / non esposto | indipendenza L1v e confronto puntuale delle 12 immagini | due letture del set screenshot; trovato il difetto di clipping/skeleton, poi confermata la correzione | completato, sola lettura; 0 P residui, 2 A proposti | non esposta | non esposto |
| 2026-12-13, completamento | `/root` (coordinamento, implementazione e collaudo) | modello della sessione / Codex GPT-5 | alto | continuità sul branch e applicazione dei limiti del mandato | P1, V1, V2, fixture L1, L0/build, evidenze, documenti e commit | completato parzialmente; dettagli §6.2 | non esposta | non esposto |
| 2026-12-13, L1v completamento | `/root/verifica_visiva_6_10` (verifica indipendente) | `gpt-6.1-terra` / GPT-6 | alto richiesto / non esposto | indipendenza dal codice e misura delle altezze sui PNG | confronto dei 12 screenshot finali e misure normalizzate a 390 px | 5 altezze entro ±4 px; 1 P e 2 A proposti | non esposta | non esposto |
| 2026-12-13, chiusura | `/root` (coordinamento e Git) | modello della sessione / Codex GPT-5 | alto | continuità sul branch e applicazione di §8 dopo l'accettazione umana | registrazione T3, chiusura checklist e piani, commit documentale, fast-forward e push autorizzato | completato; nessuna prova applicativa ripetuta perché il diff è solo documentale | non esposta | non esposto |

Decisioni e assunzioni locali rilevanti:
- La baseline `pnpm e2e:wire` è risultata OK, non FALLITA come atteso dal mandato: `nonProvati.__default__` rende il registro storico permissivo. Il problema è stato registrato senza ampliare il perimetro; i 15 controlli 6.10 sono ora espliciti nel registro e nelle spec.
- D16 è stata applicata con la zona testuale come `Button` esistente, altezza naturale e nessun controllo interattivo annidato; nessuna modifica a `components/ui/**`.
- I dialoghi di conferma, blocco e cascade esistenti sono stati riusati; l'errore d'azione compare nel dialogo. «Elimina» è assente in creazione e nella selezione categoria.
- Primo L1v: clipping verticale/sovrapposizione dei nomi e due screenshot in skeleton. Correzione: altezza naturale, troncamento e attesa fine skeleton; il riesame indipendente non ha trovato P residui.
- Due differenze visive sono proposte A, non corrette senza decisione di design: etichette «Tutte…» nei filtri Vini dipendenti disabilitati rispetto ai segnaposto del PNG storico; separatore finale in due righe Giorni speciali create dai dati di prova.
- Il test condiviso del flusso Giorni speciali ha dato ERRORE-STRUMENTO nel giro iniziale e nei due giri di correzione. L'ultima correzione dell'aria-label è nel codice ma, raggiunto il limite §2.4, il controllo `giorni-speciali-elimina-dal-foglio` resta NON PROVATO e non è stato rilanciato.
- Nessuna decisione §2.7 è stata richiesta; nessun file `.env*` è stato aperto o modificato. I comandi autorizzati hanno caricato autonomamente la configurazione locale.
- Giro di completamento: le sette aree di tocco del nome sono almeno 44 px e le schede campionate sono entro ±4 px. I due giri P1 sono esauriti; la L1v finale ha rilevato che il sottotitolo lungo di Giorni speciali non viene troncato prima dello switch, quindi il rilievo resta P proposto senza terza correzione.
- V1: 252 combinazioni C1/C2 avviate; 212 OK al primo giro. Il rilancio seriale dei 40 errori ha portato 8 OK e 32 ERRORE-STRUMENTO, classificati NON PROVATO al limite. Dei 14 flussi semantici disponibili: 13 OK finali e `menu-fissi-console` NON PROVATO per eccezione firmata preesistente. I controlli L1 senza test dedicato restano NON PROVATI, non sostituiti da prove manuali.
- V2: il giro autorizzato e l'unica correzione hanno entrambi dato ERRORE-STRUMENTO; dopo il secondo errore è stato aggiunto l'import mancante per mantenere il test compilabile, ma il controllo non è stato rilanciato e resta NON PROVATO come richiesto.

---

## 6. Consegna (la compila il coordinatore a T1, secondo `agentic-method/templates/consegna.md`)

Stato alla consegna T1: **parziale, pronto alla validazione**. Motivi aggiornati nel giro di completamento §6.2: V1 parziale, V2 NON PROVATO e un P L1v residuo dopo il limite §2.4. Stato finale dopo T3: **accettato e chiuso**, come registrato in §6.4.

- Branch, commit consegnati, `git status`: `feat/6.10-rifiniture-mobile-menu`; implementazione/test/evidenze `d350330`, più il commit documentale di questa consegna (`HEAD`); al termine status pulito.
- Risultato e file modificati: R1 nelle righe delle sette schermate e nei fogli; R2 con cancellazione in fondo ai sette fogli e riuso dei dialoghi/flussi; R3 nei filtri Piatti/Vini/Distillati/Bevande. Aggiornati helper e test E2E, registro wire, CHANGELOG, evidenze e questo documento. Nessuna modifica a schema, `components/ui/**`, Admin, menù pubblico, Home, Orari o Prenotazioni.
- Esito per criterio, con riferimento in `esiti/<data>-6.10/`: L0 OK (`typecheck`, lint 0 errori e 69 avvisi preesistenti, `ui:check`, `e2e:wire`, unitari 143/143); build OK; smoke 6/6; controlli nuovi 26/26; screenshot 3/3 e 12 PNG; C3 scuro OK. Rapporto consolidato in `docs/design/verifica/esiti/2026-12-13-6.10/rapporto.md`, dati in `risultati.json`, immagini in `img/`; giri automatici nelle cartelle adiacenti.
- Prove obbligatorie fallite o non eseguite: nessun FALLITO finale; `giorni-speciali-elimina-dal-foglio` NON PROVATO. Il test condiviso con `giorni-speciali-elimina-registro-permessi` ha raggiunto il limite di due correzioni con ERRORE-STRUMENTO e non è stato rilanciato una terza volta.
- Differenze L1v (tabella) e rilievi proposti P/A: 10 stati OK, 2 AVVISO/A proposti (filtri Vini dipendenti con «Tutte…» rispetto ai segnaposto storici; due righe Giorni speciali con separatore finale). 0 P residui. Tabella completa nel rapporto.
- Scostamenti, test corretti e decisioni locali: baseline wire OK invece del FALLITO atteso per il default storico; corretti helper mobile di eliminazione, dati univoci Giorni speciali, aria-label data, attesa screenshot e layout/troncamento delle zone testuali. Nessuna attesa di controllo è stata indebolita.
- Rischi residui e vincoli di rilascio: il flusso di eliminazione Giorni speciali non ha una prova finale valida; i due A attendono classificazione design; L3 resta a Mirko. Nessun push, merge, deploy o `online:smoke` prima dell'OK esplicito con commit e URL di §2.6.
- Agenti, modelli, tentativi, durata, consumi: §5. Durate e consumi non sono esposti dalla piattaforma; giro controlli finale 36,2 s, screenshot finale 17,1 s, smoke finale 16,5 s. Correzioni obbligatorie: Giorni speciali 2/2; L1v 2/2.
- Processi lasciati attivi: nessuno; `.next/e2e.lock` assente.

**Per Mirko**:
- Accesso: gli screenshot in `esiti/<data>-6.10/img/` e, facoltativo, il server locale indicato sopra. Su Safari: modalità responsive iPhone per il telefono, finestra normale per il notebook.
- Percorso di valutazione in cinque minuti:
  1. elenco Piatti a 390: solo «Terminato» e occhio;
  2. tocco sul nome: si apre il foglio;
  3. «Elimina» in fondo al foglio con la conferma;
  4. Vini › Filtri: scegli e poi «Tutti i paesi», il campo dice «Tutti i paesi»;
  5. a 1280 le righe sono come prima.
- Decisione attesa a T2: l'OK al push (§2.6), oppure chiarimenti o difetti. Per esempio: «OK push 6.10 sul commit …; URL pubblico https://…». L'OK autorizza merge in avanti, push e rilascio di quel commit, nient'altro.
- Decisione attesa a T3, dopo la prova su iPhone: accettazione esplicita del risultato e dei limiti, oppure difetti. Per esempio: «Accetto la 6.10 in produzione, provata su iPhone». Un difetto apre una correzione, che richiede un nuovo OK al push.


### 6.1 Lettura della consegna (Claude, 2026-12-13, su `cc1db40`)

Letti: §1, §5, §6, il diff `main..feat/6.10-rifiniture-mobile-menu`, i rapporti in `esiti/2026-12-13-6.10*` e cinque screenshot, confrontati con `docs/design/schermate/piatti/390-chiaro.png`. Perimetro rispettato: nessuna modifica a `components/ui/**`, `lib/**`, schema, `collections/`, `globals/`, `migrations/` né alle attese di `controlli-6.6.json`. «Elimina» nel foglio, separatore, piede invariato e filtri con «Tutti i paesi» corrispondono a D16 e a R3.

**Rilievi P (da correggere prima del push)**
- **P1 — Schede più alte su telefono.** Nell'elenco Piatti a 390 px una scheda con nome e prezzo passa da circa 70 px (mockup e versione in produzione) a circa 108 px: c'è spazio vuoto sopra e sotto il testo. Si vede anche in Giorni speciali (circa 120 px) e probabilmente nelle altre liste, che usano lo stesso schema. A parità di schermo si vedono circa un terzo di voci in meno: va contro D16 («testo… troncato come oggi», nessun cambio oltre ai controlli) e contro lo scopo della rifinitura. La causa probabile è il padding del pulsante del nome sommato a quello di `CardContent`. Correzione attesa: altezza della scheda come nel mockup (±4 px) a parità di righe di testo, con l'area di tocco del nome ancora di almeno 44 px. La L1v indipendente non l'ha segnalato: va aggiunto al confronto.

**Prove mancanti**
- **V1 — Nucleo di L1 delle sette schermate non eseguito.** Il mandato §3 punto 5 lo richiedeva a 390 e 1280 e la consegna non lo riporta, nemmeno come NON PROVATO. Sono stati eseguiti solo i controlli nuovi, lo smoke e due flussi già esistenti. Gli helper e2e adattati rendono il giro probabile da passare, ma non è stato fatto.
- **V2 — `giorni-speciali-elimina-dal-foglio` NON PROVATO**, dichiarato. L'ultima correzione (nome accessibile) è nel codice ma non è stata provata.

**Rilievi A, preesistenti e non introdotti dalla 6.10 (non bloccanti)**
- A1 — Nei filtri dei vini, Regione e Denominazione disabilitate mostrano «Tutte le regioni» / «Tutte le denominazioni» e non il segnaposto «Scegli prima il paese» della specifica. Era già così su `main` (`SelectValue placeholder={VINI_FILTERS_ALL_REGIONS}`); il criterio di `vini-filtri-tutti` sul campo disabilitato resta da allineare in seguito.
- A2 — «Solo pranzo ·» con il separatore finale quando un giorno speciale non ha menù: viene da `specialDayRowSubtitle`, invariata.
- A3 — Debito dello strumento: `nonProvati.__default__` in `wire-registry.json` rende `e2e:wire` sempre OK. Trovato dal coordinatore, preesistente.

**Raccomandazione**: niente OK al push finché non c'è un giro di completamento (correzione di P1, V1, V2, nuovi screenshot e L1v). Il giro supera il limite di due correzioni di §2.4 per Giorni speciali, quindi serve la decisione di Mirko.

### 6.2 Giro di completamento autorizzato da Mirko (Codex, 2026-12-13)

Stato: **parziale, consegnato localmente; non rilasciato**.

- **P1**: corretto senza toccare `components/ui/**`. Le prove strumentali delle sette liste sono **7/7 OK**: area del pulsante del nome almeno 44 px; altezze attese 72 ±4 px per due righe e 92 ±4 px per la fixture Bevande su tre righe. La L1v indipendente misura Piatti 78/76 px, Vini 92/88, Menù fissi 70/70, Categorie 76/72 e Giorni speciali 72/70: tutte entro tolleranza.
- **V1**: parziale. Matrice C1/C2 chiara a 390 e 1280: **220 OK finali, 32 NON PROVATO** dopo un rilancio seriale (timeout/preparazione dello strumento negli stati Vini, Menù fissi e Giorni speciali). Flussi semantici disponibili: **13 OK finali, 1 NON PROVATO** (`menu-fissi-console`, eccezione firmata); i controlli L1 privi di test dedicato restano NON PROVATI. Controlli 6.10: **26/26 OK**.
- **V2**: `giorni-speciali-elimina-dal-foglio` resta **NON PROVATO**. Il primo giro ha mostrato un'aspettativa obsoleta dopo «Indietro»; l'unico giro dopo correzione è terminato con `ReferenceError` per un import mancante. L'import è stato aggiunto, ma nessun ulteriore rilancio è stato eseguito.
- **Screenshot e L1v**: 3/3 test screenshot OK, 12 PNG in `docs/design/verifica/esiti/2026-12-13-6.10-completamento-screenshot/img/`. L1v indipendente: altezze OK; A preesistenti sui segnaposto Vini e sul separatore finale Giorni speciali; **P proposto residuo** sul sottotitolo lungo della prima scheda Giorni speciali, che non viene troncato prima della colonna dello switch. I due giri P1 erano già esauriti: nessuna terza correzione.
- **L0 e build**: `pnpm typecheck` OK; lint 0 errori/69 avvisi preesistenti; `pnpm ui:check` OK; `pnpm e2e:wire` OK; unitari 143/143; `pnpm build` OK. Il primo `ui:check` ha correttamente rifiutato la riscrittura dell'esito storico R13; gli screenshot sono stati rigenerati in una cartella nuova e il set storico è stato ripristinato, poi `ui:check` è passato.
- **Git e confini**: stesso branch; un solo commit locale di completamento (`HEAD`) comprendente anche la lettura Claude §6.1. Nessuna modifica a schema, `components/ui/**`, produzione o file `.env*`; nessun push, merge, deploy o `online:smoke`.
- **Evidenze**: cartelle `docs/design/verifica/esiti/2026-12-13-6.10-completamento-*`; tabella L1v nel rapporto della cartella `-screenshot`.

**Decisione successiva**: nuova lettura di Claude e decisione di Mirko. Il presente testo non costituisce l'OK esplicito di §2.6.

### 6.3 Esito T2 dopo l'OK esplicito di Mirko

- **Autorizzazione**: «OK push 6.10» sul commit esatto `3d948aef5f69782f88833220bb3d6106300742e4`. Mirko ha riclassificato come **A** il mancato troncamento del sottotitolo lungo Giorni speciali, da correggere in un incarico successivo, e ha accettato la copertura umana su iPhone per V2 e per i C1/C2 non provati.
- **Precondizioni §2.6**: working tree pulito; `main` locale sul T0 `2ab42f3`; `origin/main..main` conteneva solo T0; dopo il fast-forward conteneva T0 e i tre commit dell'incarico; nessun file in `migrations/`, `collections/` o `globals/` nel diff.
- **Merge e push**: `git merge --ff-only feat/6.10-rifiniture-mobile-menu` riuscito; un solo `git push origin main` riuscito, da `85c120d` a `3d948ae`. Nessun tag, merge commit o riscrittura della storia.
- **URL usato**: `https://vma-vd-backend-backoffice-git-437074136999.europe-west1.run.app`, già documentato nel repository; il valore nel messaggio di OK era un segnaposto. Durante l'attesa il login pubblico ha risposto 200; nessuna console o log GCP consultati.
- **Smoke online**: `BASE_URL=https://vma-vd-backend-backoffice-git-437074136999.europe-west1.run.app pnpm online:smoke` — **7/7 OK** (`on1`–`on6`, `on-menu-1`); tutte le nove rotte Menù senza sessione hanno risposto 307 verso `/app/login`.
- **Stato remoto**: `origin/main` e produzione sono sul solo commit autorizzato `3d948ae`. Questa registrazione è un commit documentale locale sul branch dell'incarico e non viene pushata, perché un secondo push richiederebbe un nuovo OK.

Nessun'altra modifica applicativa, correzione o operazione di produzione è stata eseguita dopo il push.

### 6.4 Esito T3 e chiusura dell'incarico

- **Prova umana**: Mirko ha dichiarato «Ho provato la 6.10 su iPhone: tutto OK» il 2026-12-13. T3 e L3 sono quindi **OK**.
- **Accettazione dei residui**: resta valida la decisione T2 che classifica come A il sottotitolo lungo dei Giorni speciali e copre con la prova umana su iPhone V2 e i controlli C1/C2 non provati automaticamente. L'A sarà trattato, se richiesto, in un incarico successivo.
- **Chiusura**: la checklist di `fase-6-menu-digitale.md` §6.10, il nodo `fase-6.10` di `piano.yaml` e la panoramica di `00-piano-generale.md` sono chiusi. Le prove applicative non sono state ripetute per questo solo aggiornamento documentale, secondo §8.
- **Push di chiusura**: Mirko ha autorizzato esplicitamente «Registra T3 e chiudi l’incarico, fai push». Il commit documentale di chiusura viene portato su `main` con fast-forward e push; nessuna modifica applicativa, ulteriore prova di produzione o altra operazione è compresa.

---

## 7. Avvio in Orca (testo da incollare al coordinatore, dopo l'approvazione)

> Lavori sul backend `/Users/mirko/Documents/GitHub/vma_vd-backend-backoffice` con il Metodo v3. Leggi `docs/piano-sviluppo/esecuzione-6.10-rifiniture-mobile-menu.md` (politica approvata, mandato, stato) e da lì `fase-6-menu-digitale.md` §6.10, `docs/design/decisioni-layout-app.md` D16, `docs/design/verifica/controlli-6.6.json` e le regole elencate in §2.8. Esegui l'incarico 6.10 secondo il mandato §3: crea il branch locale indicato, implementa, verifica, correggi entro i limiti, fai i commit locali e compila §1, §5 e §6. Non fare push, merge o deploy finché, dopo la consegna, non ti do l'OK esplicito di §2.6; poi segui quei passi. Non aprire i file `.env*` e non toccare la produzione in altro modo. Scegli tu agenti e modelli entro la politica e registrali. Chiedimi solo le decisioni di §2.7.

## 8. Ritorno a Claude

Dopo T1, Mirko apre la chat di design (questa o una nuova nel progetto «Dario Backoffice», con le due cartelle collegate) e scrive: «Leggi dal disco la consegna 6.10 (branch `feat/6.10-rifiniture-mobile-menu`, `esecuzione-6.10-rifiniture-mobile-menu.md` §6) e confrontala con §6.10, D16 e i controlli». Claude legge consegna, diff, esiti e screenshot; classifica la tabella L1v; riassume per Mirko. Mirko decide se dare l'OK al push (T2), da comunicare al coordinatore in Orca. Dopo la prova su iPhone, Claude registra in §1 la decisione di T3 e, se accettata, chiude la checklist di §6.10, `piano.yaml` (`fase-6.10`) e `00-piano-generale.md`. Lo fa in un commit di soli documenti: il suo push richiede un OK di Mirko, perché anche un push di soli documenti avvia il deploy. Le prove ancora valide non si ripetono per il solo cambio di chat.
