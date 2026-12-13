# Proposta: verifiche proporzionate alle piccole modifiche dell'Area App

**Stato**: **approvata da Mirko il 2026-12-13** nella versione rivista della sezione 9 (decisioni D1, D2, D3), dopo il parere dell'agente del Metodo v3 (sezione 8). **Applicazione**: passo 1 fatto (8.7, push di `f24b178` il 2026-12-13); passo 2 fatto il 2026-12-13 (`policy-test.md` §13, `percorso-test-v2.md`, `e2e/README.md`, `.cursor/rules/ui/03-ui-test-policy.mdc`, `.cursor/rules/core/03-validazione-testing.mdc`); passo 3 (prova su due piccole modifiche) da fare. Scritta da Claude il 2026-12-13 su richiesta di Mirko, dopo le rifiniture 6.10, 6.11 e 6.12 eseguite con il Metodo v3 (Codex in Orca). Prima di applicarla Mirko vuole il **parere dell'agente che lavora sul Metodo v3** (sezione 6). Finché non è approvata valgono `policy-test.md`, `percorso-test-v2.md`, `e2e/README.md` e `.cursor/rules/ui/03-ui-test-policy.mdc`.

**Perimetro**: verifiche dell'Area App `/app` del backend. Non cambia ADR, design, permessi, dati né le prove della costruzione di schermate nuove, salvo dove indicato.

---

## 1. Problema

Il passaggio dalla v2 alla v3 doveva risolvere, tra l'altro, un limite già visto: **il tempo dei test superava di molto quello dello sviluppo, senza motivo**. Con la v3 il problema si ripresenta sulle piccole modifiche.

| Incarico | Cosa cambiava | Sviluppo | Verifica e correzioni dei test | Fonte |
|---|---|---|---|---|
| 6.10 | Azioni di riga su telefono, «Elimina» nel foglio, filtri | circa 30 min | ore, su più giri (in `esiti/` 20 cartelle `2026-12-13-6.10*`) | `esecuzione-6.10-rifiniture-mobile-menu.md` §5–§6.4 |
| 6.11 | Posizione, fogli immediati, sessione, nome cliccabile, filtri dei vini | circa 8 min | circa 20 min in due giri; al primo giro nessuna prova runtime partita | `esecuzione-6.11-rifiniture-app.md` §4–§6.1 |
| 6.12 | Valori dei piatti nel foglio, «Salva» in caricamento, nome su più righe | circa 6 min (file modificati tra 17:25 e 17:31 UTC) | circa 55 min | `esecuzione-6.12-correzioni-moduli.md` §4–§6 |

**Esito qualitativo**: i difetti veri sono stati trovati da Mirko su iPhone (6.12: piatti senza valori) o dalla lettura del codice (6.10: altezza delle schede; 6.11: uscita su errore 5xx). Le prove automatiche hanno consumato la maggior parte del tempo soprattutto per errori **dei test o del loro avvio**, non dell'App.

## 2. Cause osservate

| # | Causa | Evidenza | Effetto |
|---|---|---|---|
| C1 | **Convenzioni nascoste per lanciare i test**: i test sono trovati solo se il titolo finisce con il suffisso di progetto (`projectTag()`, filtro `grepForProject()` in `e2e/playwright.config.ts`); serve `E2E_SUITE=controlli`; il comando degli unitari (`node --import ./scripts/node-test-resolve.mjs --experimental-strip-types --test 'lib/**/*.test.ts'`) non è uno script di `package.json`; `e2e/README.md` non cita nessuna delle tre cose | 6.11: «No tests found» due volte, unitari con 22 errori di caricamento | Un giro perso per ogni errore; prove spostate all'umano |
| C2 | **Registro dei controlli sempre OK**: `nonProvati.__default__` in `e2e/controlli/wire-registry.json` fa passare `e2e:wire` anche per controlli senza test | Rilevato da Codex nella 6.10 | Falsa sicurezza; il controllo non serve allo scopo |
| C3 | **Parallelo su database condiviso**: `fullyParallel: true`, `workers: 4`, tutti sullo stesso database di sviluppo | 6.12: i quattro esecutori si sono bloccati; rilancio con `--workers=1` | Giri ripetuti, errori «strumento» |
| C4 | **Build di produzione a ogni giro con codice cambiato**: `e2e/global-setup.ts` lancia `pnpm build` (tetto 25 min) se l'impronta cambia, poi avvia il server e fa il login | Ogni correzione del codice rifà minuti di build | Costo fisso alto anche per un test di 2 secondi |
| C5 | **WebKit in locale**: il cookie di sessione è `Secure` in produzione (`collections/Users.ts`) e WebKit non lo accetta su `http://localhost`; già annotato come ipotesi nella verifica della 8.2 (`decisioni-layout-app.md` §4) | 6.12: prova WebKit fallita per login, poi aggirata | Tempo speso su un limite noto dell'ambiente |
| C6 | **Selettori fragili**: test che cercano attributi interni o ruoli presunti (`data-pressed`, «Senza uovo» come checkbox) invece dei nomi accessibili | 6.12: C1 fermato due volte su selettori | Prova chiave non conclusa per un errore del test |
| C7 | **Struttura pensata per costruire schermate**: 244 controlli in `controlli-6.6.json`, ciascuno con test, collegamento nel registro e «non provati»; livelli L1 (nucleo di 8 controlli per schermata), L1v (confronto visivo con agente separato), L2; regola `03-ui-test-policy.mdc` | Applicata anche a modifiche di poche righe | Lavoro di contorno sproporzionato |
| C8 | **Mandati troppo esigenti** (responsabilità della progettazione, cioè di Claude): ogni rifinitura chiedeva test automatici nuovi e la regola «una sola correzione per prova» valeva anche per gli errori di avvio | 6.10 (tutti i controlli obbligatori), 6.11 (prove spostate su Mirko per errori di invocazione) | Più test scritti, più giri, più prove spostate all'umano |

## 3. Proposte

Ogni proposta indica dove si applica e se è documentale (D) o richiede una piccola modifica a script e configurazione (S). Le modifiche S andrebbero in un incarico di applicazione con il proprio mandato.

| # | Proposta | Dove | Tipo | Risolve |
|---|---|---|---|---|
| P1 | **Classe «piccola modifica»** nella policy dei test: una modifica che non crea schermate nuove e non tocca il «raggio largo» (policy §4). Default: controlli statici, **una sola build**, **al massimo 3 test mirati** che riusano test, helper e fixture esistenti; nessun controllo nuovo nel JSON, salvo una schermata nuova; nessuna L1v con agente separato (bastano screenshot letti dalla progettazione); prova di Mirko su iPhone dopo il rilascio come verifica di realtà. | `policy-test.md` (nuova sezione), `03-ui-test-policy.mdc` | D | C7, C8 |
| P2 | **Tetto di tempo per la verifica** nel mandato: per una piccola modifica, 10 minuti di verifica (esclusi sviluppo e build). A tetto raggiunto ci si ferma e si consegna: la prova diventa umana, con passi concreti, solo se riguarda dati, permessi o pubblicazione; altrimenti diventa un debito dichiarato. | `policy-test.md`, schema dei mandati del progetto | D | C7, C8 |
| P3 | **Gli errori di avvio non contano come tentativi**: un comando, un titolo o un selettore sbagliati si correggono e si rilanciano. La regola della correzione unica vale solo per i fallimenti delle prove. Gli errori dello strumento restano distinti da quelli dell'App, come oggi. | `policy-test.md` §5, mandati | D | C1, C8 |
| P4 | **Comandi espliciti**: script `test:unit` e `e2e:controlli` (che imposta `E2E_SUITE=controlli` e un solo esecutore) in `package.json`; `e2e/README.md` con i tre comandi; suffisso di progetto aggiunto in automatico dal helper dei test (per esempio un `ctest()` che usa `projectTag()`), così un titolo senza suffisso non esclude il test. | `package.json`, `e2e/README.md`, `e2e/lib/` | S | C1 |
| P5 | **Registro senza «sempre OK»**: togliere `__default__` da `wire-registry.json`; un controllo senza test deve risultare NON PROVATO, con motivo. | `e2e/controlli/wire-registry.json`, `e2e/scripts/wire-controlli.mjs` | S | C2 |
| P6 | **Un esecutore per i giri mirati**: `workers: 1` come default dei giri mirati; parallelo solo per giri completi e solo con dati isolati per esecutore. | `e2e/playwright.config.ts`, script `e2e:controlli` | S | C3 |
| P7 | **Build una volta sola**: nei giri mirati si riusa la build se l'impronta coincide (già così); con codice cambiato, un solo `pnpm build` alla fine, insieme ai controlli statici, e i test mirati prima sul server di sviluppo, se il controllo lo consente (console e aspetto possono differire: per quei controlli resta la build). Da valutare: il risparmio dipende dal tempo reale della build, che va misurato. | `percorso-test-v2.md`, `e2e/global-setup.ts` | D+S | C4 |
| P8 | **Niente WebKit locale nei giri ordinari**: Safari si verifica su iPhone reale (prova di Mirko dopo il rilascio). Il progetto `webkit-390-chiaro` aggiunto nella 6.12 resta solo come prova facoltativa. | `percorso-test-v2.md`, `e2e/playwright.config.ts` | D+S | C5 |
| P9 | **Selettori per ruolo e nome accessibile**, come la regola già usata nei controlli (nomi accessibili in italiano); niente attributi interni dei componenti nei test nuovi. | `percorso-test-v2.md`, `e2e/README.md` | D | C6 |

**Cosa resta invariato** (protezioni che non si toccano):
- prove sui dati, sulle cancellazioni, sui permessi e sull'accesso: restano obbligatorie e automatiche, anche per una piccola modifica, quando la modifica le tocca;
- controlli statici e build prima di ogni commit;
- per una schermata nuova: specifica, controlli nel JSON, nucleo di L1 e confronto visivo, come oggi;
- prova di Mirko su iPhone con i dati reali dopo il rilascio;
- nessun test non eseguito dichiarato superato.

## 4. Effetto atteso e come misurarlo

Obiettivo: per una piccola modifica, **verifica non più lunga dello sviluppo**, e comunque entro 10 minuti più una build. Misura: nei prossimi due incarichi piccoli, il coordinatore registra in §4 del documento di esecuzione i minuti di sviluppo e quelli di verifica, separati, e il numero di giri. Se l'obiettivo non è raggiunto, si rivede la proposta.

## 5. Generale o di progetto

- **Candidate al catalogo v3** (da valutare nell'`agentic-method`, non in questo repo): classe «piccola modifica» con prove per rischio (P1); tetto di tempo nel mandato (P2); errori di avvio distinti dai fallimenti delle prove (P3); comandi di verifica espliciti nel mandato o negli script (principio di P4); verifica di realtà umana sul dispositivo vero dopo il rilascio come sostituto di prove locali costose (principio di P8).
- **Solo di progetto**: P5, P6, P7, P9 e i dettagli di P4 e P8.

## 6. Domande per il secondo parere (agente del Metodo v3)

1. La classe «piccola modifica» (P1) e il tetto di 10 minuti (P2) sono coerenti con `core/03-verifica.md` del catalogo (criteri essenziali, prove obbligatorie, consegna parziale) o serve un adattamento?
2. Spostare una prova sull'umano quando il tetto è raggiunto (P2) è accettabile solo per dati, permessi e pubblicazione, o va limitato diversamente? Come evitare che diventi un modo per scaricare lavoro sull'umano?
3. La distinzione tra errori di avvio e fallimenti delle prove (P3) va resa generale nel catalogo?
4. Sostituire i test locali Safari/WebKit con la prova su iPhone dopo il rilascio (P8) è compatibile con la regola del catalogo sulla consegna e sull'accettazione umana, visto che la prova avviene dopo il rilascio?
5. Ci sono rischi nel non richiedere più la L1v con agente separato per le piccole modifiche (P1)?
6. Quali di queste proposte andrebbero nel catalogo e quali vanno lasciate al progetto?

## 7. Prossimi passi

1. Parere dell'agente del Metodo v3 sulle domande della sezione 6. Il parere va riportato qui sotto o in un file collegato.
2. Decisione di Mirko: approvazione, modifiche o rifiuto per ciascuna proposta.
3. Se approvate: Claude aggiorna i documenti (P1, P2, P3, P9 e le parti D di P7 e P8); le parti S (P4–P8) diventano un incarico di applicazione per Codex con mandato proprio, verificato con le nuove regole.

## 8. Parere dell'agente del Metodo v3

Parere ricevuto da Mirko il 2026-12-13 dalla chat ChatGPT del Metodo v3 e riportato testualmente. È un parere da sottoporre alla decisione di Mirko, non un'approvazione operativa.

> **Parere del 13 dicembre 2026 — proposta da sottoporre alla decisione di Mirko, non approvazione operativa.**
>
> La direzione è corretta: ridurre il costo della verifica eliminando convenzioni nascoste, prove ridondanti e problemi del motore. Il catalogo v3 già richiede proporzionalità al rischio; non prescrive un test nuovo per ogni modifica, una matrice completa o un verificatore separato sistematico.
>
> Occorre però separare **il limite delle risorse** dai **criteri di completamento**. Esaurire il tempo può fermare il lavoro e produrre una consegna parziale; non rende automaticamente facoltativa una prova essenziale.
>
> **1. Classe “piccola modifica” e tetto di dieci minuti** — Coerenti come percorso semplificato e budget del progetto, con modifiche. “Nessuna schermata nuova” e “nessun file del raggio largo” sono indizi, non una classificazione sufficiente: poche righe possono alterare valori salvati, accesso o comportamento condiviso. Dieci minuti e tre test possono essere valori iniziali sperimentali di VMA_VD, non limiti universali del catalogo. I controlli devono coprire i rischi individuati; se non bastano, si rivedono perimetro e budget senza dichiarare completato ciò che non è verificato.
>
> **2. Trasferimento delle prove all’umano** — Non deve dipendere automaticamente dal tempo trascorso né dalla sola categoria “dati, permessi, pubblicazione”. Proprio queste categorie possono richiedere verifiche particolarmente rigorose. Una prova umana è appropriata quando serve davvero un dispositivo, un’identità, un giudizio o una condizione d’uso non riproducibili adeguatamente dall’agente. Va preparata con azioni brevi, attese e rischi espliciti. Un errore del lanciatore o un selettore sbagliato resta normalmente responsabilità tecnica del coordinatore. Al tetto: rapporto parziale, diagnosi del blocco e proposta di seguito. Un controllo non essenziale può diventare debito motivato; un controllo essenziale mancante richiede verifica o decisione esplicita sul rischio. Il suo esito originale resta invariato.
>
> **3. Errori di avvio e fallimenti delle prove** — Sì, la distinzione deve essere generale. Occorre distinguere errore d’invocazione, errore del motore/test, difetto applicativo e problema d’ambiente. Non contare gli errori d’avvio come tentativi di correzione dell’App non significa concedere tempo illimitato al motore. Tutto il tempo va rendicontato e deve esistere un limite anche al recupero tecnico. Inoltre un selettore che non trova un elemento può rivelare un vero difetto dell’interfaccia: la causa va accertata prima di correggere il test.
>
> **4. WebKit locale sostituito dall’iPhone dopo il rilascio** — Accettabile come scelta circoscritta di progetto, non come sostituzione generale delle verifiche prima della pubblicazione. La prova dopo il rilascio è verifica in produzione e accettazione: eventuali difetti sono già esposti. Per modifiche a basso rischio può essere un compromesso deliberato; per accesso, dati, cancellazioni o compatibilità critica occorre una copertura adeguata prima dell’esposizione, oppure una decisione esplicita sul rischio. WebKit di Playwright e Safari reale non sono equivalenti perfetti; neppure Chromium con viewport mobile prova Safari. La stessa documentazione distingue il WebKit distribuito da Playwright dal browser Safari ([fonte](https://playwright.dev/docs/browsers#webkit)).
>
> **5. Eliminazione della L1v con agente separato** — Non vedo un problema generale. `core/03-verifica.md` precisa già che un altro agente non garantisce indipendenza. Per una modifica circoscritta bastano confronto con la specifica, verifiche del comportamento e screenshot pertinenti riletti dalla progettazione. Screenshot di soli stati ordinari non coprono però caricamento, errore, contenuti lunghi o interazioni modificati dall’incarico. Un verificatore separato torna utile quando rischio, ambiguità o precedenti regressioni ne giustificano il costo; non deve essere obbligatorio per ogni ritocco.
>
> **6. Catalogo o progetto** — Nel catalogo devono entrare principi portabili: selezione delle prove per rischio, budget con arresto motivato, classificazione dei fallimenti, comandi riproducibili, rendicontazione veritiera, isolamento delle prove e validità delle evidenze rispetto all’artefatto. Restano nel progetto numeri, comandi, configurazione Playwright, registro JSON, browser, profili e modalità concrete di build. Diversamente dalla sezione 5 della proposta, anche P5, P6 e P9 contengono principi generalizzabili: non soltanto dettagli locali.
>
> **P1 — D’accordo con modifiche. Catalogo per il principio; progetto per le soglie.** Introdurre il percorso leggero, basandolo sull’impatto effettivo e non soltanto sui file modificati. “Al massimo tre test” deve essere una guida iniziale per scenari rappresentativi, non un vincolo che impedisce la copertura essenziale. Non rendere obbligatorio un nuovo controllo JSON per ogni rifinitura, ma nemmeno vietarlo salvo schermate nuove: un requisito o una regressione nuovi possono richiedere l’aggiornamento della fonte dei controlli. Riutilizzare test esistenti quando adeguati; aggiungere una regressione al livello meno costoso affidabile quando serve. Condivido l’assenza di L1v separata come default, non il ricorso all’iPhone dopo il rilascio come sostituto sistematico della verifica tecnica.
>
> **P2 — Contrario nella formulazione attuale. Catalogo per il principio corretto; dieci minuti nel progetto.** Approvo un budget di verifica, ma non la trasformazione automatica della prova in lavoro umano o debito allo scadere. Il tetto deve attivare un checkpoint con: tempo impiegato, prove concluse, causa del blocco, copertura mancante e proposta. Se manca una prova essenziale, la consegna resta parziale. Le protezioni automatiche obbligatorie su dati/accessi previste dalla proposta non possono essere aggirate da P2. Separare tempi di build, preparazione, esecuzione e riparazione dei test, mantenendo visibile anche il totale. Escludere build e sviluppo dal tetto non deve rendere illimitato il resto del lavoro.
>
> **P3 — D’accordo con modifiche. Catalogo.** Distinguere errori d’avvio da fallimenti applicativi e non consumare per essi il limite delle correzioni dell’App. Prevedere però un budget finito per diagnosi e recupero del motore. Correggere un test sbagliato è consentito mantenendo il criterio approvato e documentando la fonte. Cambiare l’attesa per farlo passare richiede invece una giustificazione verificabile, e una decisione umana se cambia il requisito.
>
> **P4 — D’accordo. Catalogo per la riproducibilità; implementazione nel progetto.** Comandi espliciti e documentazione allineata eliminano lavoro inutile. L’helper può rendere automatiche le convenzioni di selezione. Aggiungerei una verifica preliminare economica: il comando seleziona davvero i test attesi e i profili richiesti? Zero test selezionati non deve apparire come successo. Il catalogo può richiedere questa proprietà senza imporre nomi degli script o `ctest()`.
>
> **P5 — D’accordo con modifiche. Catalogo per la veridicità; implementazione nel progetto.** Rimuovere il motivo predefinito universale è corretto, ma insufficiente. Lo script attuale cerca riferimenti testuali agli identificatori: la loro presenza non dimostra esecuzione, asserzioni corrette o copertura del comportamento. Distinguere quindi: controllo collegato a un test; controllo eseguito con relativo esito; controllo non provato, con motivo esplicito. Un registro coerente può contenere NON PROVATI: il suo “OK” deve significare coerenza del registro, non prove tutte superate. Il blocco dipende dai controlli essenziali dell’incarico, evitando che tutti i debiti storici fermino ogni piccola modifica.
>
> **P6 — D’accordo. Catalogo per l’isolamento; configurazione nel progetto.** Un worker è un default sensato per i giri mirati sul database condiviso. Il parallelismo richiede isolamento dimostrato di dati, utenti, pulizia e risorse. Un solo worker serializza però quella singola esecuzione: non impedisce interferenze con altri processi o incarichi. Va preservata anche la separazione fra esecuzioni concorrenti ([fonte](https://playwright.dev/docs/best-practices#make-tests-as-isolated-as-possible)).
>
> **P7 — D’accordo con modifiche. Catalogo per riuso e validità delle evidenze; meccanismo nel progetto.** Usare il server di sviluppo per l’iterazione rapida quando il controllo lo consente; verificare poi l’artefatto finale di produzione con i controlli pertinenti ([fonte](https://playwright.dev/docs/test-webserver)). “Una sola build” significa evitare duplicazioni della stessa versione candidata, non riusare una build dopo modifiche che la invalidano. Se una correzione successiva cambia l’applicazione, servirà una nuova build. L’impronta attuale include `HEAD`: anche un nuovo commit senza cambiamenti applicativi può invalidarla. Va valutata una firma degli input effettivi della build, includendo configurazioni rilevanti e senza registrare segreti. Proteggere inoltre gli output della build dall’uso concorrente del server di sviluppo.
>
> **P8 — D’accordo con modifiche. Scelta concreta del progetto; principio condizionale nel catalogo.** Togliere WebKit locale dal giro ordinario può essere ragionevole se non produce evidenze affidabili nell’ambiente attuale. Non deve diventare una rinuncia alla verifica del browser realmente usato. Per cambiamenti sensibili al browser prevedere una prova adeguata prima dell’esposizione oppure una deroga esplicita. La prova iPhone successiva resta breve, circoscritta e non distruttiva, con rischi dichiarati. Non indebolire cookie o autenticazione per far passare il test. La causa indicata in C5 resta da diagnosticare: questo parere non ha riprodotto il problema e non attesta che il cookie `Secure` sia l’unica causa.
>
> **P9 — D’accordo con modifiche. Catalogo per il principio; convenzioni nel progetto.** Preferire ruolo, nome accessibile, etichetta e comportamento osservabile. Ammettere identificatori di test stabili e dichiarati quando utili, senza mascherare difetti di accessibilità; evitare un divieto assoluto di ogni attributo. Non cambiare il contratto dell’interfaccia per accomodare il selettore ([fonte](https://playwright.dev/docs/best-practices#use-locators)).
>
> **Correzioni trasversali** — “Verifica non più lunga dello sviluppo” è un indicatore da osservare, non una garanzia né un criterio di accettazione: conta il rischio coperto rispetto al costo. “Build prima di ogni commit” non è una regola generale della v3: collegare controlli ed evidenze alla versione candidata alla consegna/rilascio, ripetendo quelli invalidati; l’eventuale regola più restrittiva oggi vigente nel progetto va modificata esplicitamente, non ignorata. I tempi riportati motivano il riesame, ma restano stime. Suggerisco un incarico circoscritto che renda prima affidabili invocazione, selezione, rendicontazione e isolamento; poi sperimentare il percorso leggero su due modifiche rappresentative, misurando separatamente sviluppo, preparazione/build, test, riparazione del motore e tempo umano, con difetti reali trovati e copertura mancante. Le modifiche approvate dovranno allineare tutte le fonti operative richiamate, senza riscrivere esiti storici o rendere verdi prove mai eseguite.

## 9. Confronto e proposta rivista (Claude, 2026-12-13)

Il parere migliora la proposta su un punto sostanziale: **il tempo esaurito non rende facoltativa una prova essenziale**. Le formulazioni sotto sostituiscono quelle della sezione 3 se Mirko le approva. Le parti della sezione 3 non toccate qui restano come scritte.

| # | Formulazione rivista | Rispetto alla sezione 3 |
|---|---|---|
| P1 | Percorso leggero per le modifiche con **impatto** limitato, valutato su ciò che cambia (valori salvati, accesso, comportamento condiviso), non solo sui file toccati. Le prove coprono i rischi individuati, riusando test e helper esistenti; «3 test» è una guida iniziale per VMA_VD, non un limite. Un controllo nuovo nel JSON si aggiunge solo se nasce un requisito o una regressione da proteggere. Nessuna L1v con agente separato come default: screenshot degli stati toccati dall'incarico (caricamento, errore, contenuti lunghi compresi), letti dalla progettazione | Criterio d'impatto; JSON non vietato; screenshot degli stati modificati |
| P2 | **Budget di verifica** iniziale di 10 minuti per le modifiche leggere, con tempi separati per build, preparazione, esecuzione e riparazione dei test, più il totale. A budget esaurito: **checkpoint**, cioè rapporto con tempo usato, prove concluse, causa del blocco, copertura mancante e proposta. Una prova essenziale mancante lascia la consegna **parziale** finché non è eseguita o finché Mirko non decide esplicitamente sul rischio. Nessun trasferimento automatico a Mirko | Niente scarico automatico sull'umano |
| P3 | Quattro classi di esito negativo: errore d'invocazione, errore del test o del motore, difetto dell'App, problema d'ambiente. I primi due non consumano la correzione unica dell'App, ma hanno un budget proprio entro il budget di P2. Prima di correggere un selettore si accerta che non nasconda un difetto dell'interfaccia; un'attesa si cambia solo con fonte verificabile, con decisione di Mirko se cambia il requisito | Budget anche per il recupero del motore |
| P4 | Come proposto, più un controllo preliminare: il comando seleziona i test e i profili attesi, e **zero test selezionati è un errore**, non un successo | Aggiunta |
| P5 | Registro con tre stati distinti: collegato a un test, eseguito con esito, non provato con motivo. L'OK di `e2e:wire` dice solo che il registro è coerente. Bloccano solo i controlli essenziali dell'incarico, non i debiti storici | Più preciso |
| P6 | Come proposto; in più, niente due giri e2e contemporanei sullo stesso database, già garantito dal lucchetto `.next/e2e.lock`, da mantenere | Precisazione |
| P7 | Server di sviluppo per iterare quando il controllo lo consente; controlli pertinenti ripetuti sulla **build della versione candidata**. Una nuova build solo se il codice cambia. Impronta della build sugli input effettivi, non su `HEAD`: oggi un commit di soli documenti la invalida | Correzione dell'impronta; build legata alla versione candidata |
| P8 | WebKit locale fuori dal giro ordinario finché non dà evidenze affidabili; la causa resta da diagnosticare. Per modifiche sensibili al browser, che toccano accesso, dati o compatibilità critica: prova adeguata **prima** del rilascio, oppure decisione esplicita di Mirko sul rischio. La prova su iPhone dopo il rilascio resta breve e non distruttiva. Mai indebolire cookie o autenticazione dell'App per far passare un test | Condizionato al rischio |
| P9 | Ruolo, nome accessibile, etichetta e comportamento osservabile come prima scelta; identificatori di test stabili e dichiarati ammessi quando servono; l'interfaccia non si cambia per comodità del selettore | Non più un divieto assoluto |

**Nota su un caso concreto.** Nella 6.12 il test WebKit ha inserito nel browser di prova un cookie non `Secure` ottenuto dal login locale (`e2e/controlli/correzioni-6_12.spec.ts`). Il codice dell'App non è stato toccato, quindi non è un indebolimento dell'autenticazione. Resta però un aggiramento da rivedere secondo P8.

**Ordine di applicazione** (dal parere, condiviso):
1. Incarico tecnico circoscritto su affidabilità: P4, P5, P6 e l'impronta di P7.
2. Aggiornamento dei documenti: P1, P2, P3, P8, P9 e la parte documentale di P7 in `policy-test.md`, `percorso-test-v2.md`, `e2e/README.md` e `.cursor/rules/ui/03-ui-test-policy.mdc`, senza riscrivere esiti storici.
3. Prova del percorso leggero su due modifiche rappresentative, misurando separatamente sviluppo, preparazione e build, test, riparazione del motore e tempo umano, con i difetti reali trovati e la copertura mancante.

**Decisioni richieste a Mirko**
- **D1 — Prova spostata su Mirko.** Il 2026-12-13 Mirko aveva chiesto: «se un test non è possibile farlo fare da Codex, lo segnala come test per l'umano». Il parere limita la prova umana ai casi che richiedono davvero un dispositivo, un'identità o un giudizio umano; gli errori del lanciatore restano al coordinatore. Proposta di Claude: adottare la formulazione del parere.
- **D2 — «Build prima di ogni commit».** È una prassi vigente del progetto: `core/03-validazione-testing.mdc` chiede type-check, lint e build «prima di procedere al passaggio successivo», e i prompt e i mandati la applicano prima di ogni commit (per esempio «`pnpm build` OK prima di ogni commit» nel mandato 6.10 §3, punto 6). Proposta di Claude: sostituirla con «build e controlli pertinenti sulla versione candidata, cioè prima della consegna e del push, ripetuti se il codice cambia». Un commit intermedio che non è consegna non richiede la build. Va modificata esplicitamente nella regola.
- **D3 — Approvazione della proposta rivista** (tabella sopra e ordine di applicazione).

**Decisioni di Mirko (2026-12-13)**: «Ok D1, D2 e D3», dopo la spiegazione di Claude in chat.
- **D1 approvata**: una prova passa a Mirko solo se richiede un dispositivo vero, la sua identità o il suo giudizio. Errori di avvio, test sbagliati e selettori restano al coordinatore, entro il budget; una prova essenziale mancante lascia la consegna parziale fino all'esecuzione o a una decisione esplicita di Mirko sul rischio. Sostituisce l'indicazione del 2026-12-13 («se un test non è possibile farlo fare da Codex lo segnala come test per l'umano»).
- **D2 approvata**: controlli statici a ogni passaggio; build di produzione una volta sulla versione candidata (prima della consegna e del push), ripetuta solo se il codice cambia. Nessun push senza build riuscita della versione pushata. Va scritta in `core/03-validazione-testing.mdc` e nei mandati al passo 2.
- **D3 approvata**: tabella P1–P9 rivista e ordine di applicazione in tre passi. Ogni passo parte con un'autorizzazione di Mirko.

**Applicazione**: passo 1 → `fase-8-shell-app.md` §8.7 e `docs/piano-sviluppo/esecuzione-8.7-affidabilita-verifiche.md` (preparato il 2026-12-13).

**Passo 2 (2026-12-13)**: regole aggiornate come sopra. Aggiunta, dalla lezione della 8.7, la regola che lo script `build` di `package.json` e il `Dockerfile` non si modificano senza dichiararlo nel mandato (§13.5).
