---
stato: validato
---

# Fase 6 — Menù digitale (collection, API, backoffice)

> Dettaglio operativo. Fase di dominio specifica del progetto (non ereditata dal catalogo). Riferimenti: `ADR-108-modello-dati-menu-digitale.md` (con i tre emendamenti del 2026-10-04: Servizi, seed e import; menù bilingue; tipologie di vino e bevanda con la birra tra le bevande), `ADR-112-contratto-cms-frontend-menu.md` (con la nota del 2026-10-12), `ADR-105-strategia-rendering-comunicazione-siti-esterni.md` (con le note di chiarimento del 2026-10-04 e del 2026-10-12), `ADR-113-ruoli-permessi-admin-app.md`, `ADR-109-global-impostazioni-sistema.md`, `ADR-103-plugin-supporto-cms.md` (localizzazione); `fase-7-impostazioni-sistema.md`, `fase-8-shell-app.md`, `fase-3-deploy.md` § 3.4. Regole: `core/01-proporzionalita.mdc`, `core/04-changelog-commit.mdc`, `stack/01-stile-codice.mdc`, `stack/01b-cloud-gcp.mdc`, `payload-pattern/01-architettura.mdc`, `payload-pattern/02-convenzioni-payload.mdc`, `payload-pattern/03-log-azioni.mdc`.

Aggiornare lo stato di ogni sottofase qui sotto e in `00-piano-generale.md` non appena completata.

**Prerequisito**: Fase 3 chiusa, Fase 4.0, Fase 7 e Fase 8.1–8.5 completate (la 8.6 resta bloccata fino a 6.6, `arco-36` e `arco-37`; ordine in `00-piano-generale.md`). La 6.0 richiede azioni manuali su GCP (progetto `vma-vd`, regione `europe-west1`) e non cambia il codice.

**Fonti degli schemi**: ADR-108 non elenca campo per campo piatti, vini, distillati e bevande («campi già confermati sufficienti»). I campi di questo file derivano da `prisma/schema.prisma` di `vtn-backend` (HEAD `35146cd`) e da `src/types/payload-types.ts` di `vtn-menu-ristorante-next` (HEAD `911d3bf`), letti il 2026-10-04, con i nomi portati in inglese. **Lo snapshot JSON dell'import non è stato letto**: i conteggi e i valori di tassonomia citati vengono da ADR-108.

---

## Perimetro e decisioni già prese (da non riaprire)

- **Questo piano fornisce al menù digitale le letture di contenuto e il file di disponibilità**; il frontend (6.7) è un'app Next.js SSG su Firebase, in un altro progetto, **fuori perimetro**. Il menù attuale resta in produzione, sul suo Firebase, finché il nuovo non è pronto (`po-07`). **Eccezione (decisione del 2026-10-12)**: lo **scaffold di prova** del frontend (6.9), in un repository separato creato in questo piano, prova i punti di contatto (letture del contratto, file di disponibilità, rebuild) ed è la base tecnica del frontend vero; le pagine reali del menù restano fuori perimetro.
- **Contratto** (`ADR-112`): REST standard di Payload senza token, `locale=it|en` sempre esplicito, `limit=100`, **voci disabilitate incluse con il flag `disabled`**, sezioni nel codice del frontend, `disponibilita.json` con chiavi inglesi (`dishes`, `wines`, `drinks`, `spirits`, `fixedMenus`, `services`, `globalMessage`), cache di 60 secondi, polling del browser di circa 5 minuti. **Orari, chiusure e giorni speciali non sono nel file**: una loro modifica richiede il rebuild.
- **Nomi congelati** alla chiusura di 6.2 (slug delle collection e `name` dei campi); l'elenco va nel CHANGELOG come base del contratto.
- **Menù bilingue** (`ADR-108`, secondo emendamento): italiano e inglese, traduzione manuale, campi testuali `localized` fin dallo scaffolding. Locale predefinita `it`, con ripiego incrociato.
- **Ruoli** (`ADR-113`): nell'App il manager (`appRole`) gestisce il menù; admin e super-admin accedono per `adminRole`. Le tassonomie sono in sola scelta per il manager e si gestiscono nell'Admin. **Cancellazione** (emendata il 2026-10-14, `ADR-113` §3 e `ADR-108` §9): il manager elimina piatti, vini, distillati, bevande, servizi, menù fissi e giorni speciali; **non** elimina le categorie dei menù fissi né le tassonomie (si disabilitano; le tassonomie sono dell'admin). Prima del 2026-10-14 la cancellazione era sempre soft.
- **Foto escluse**; nessun concetto di «variante» del piatto (la quantità sta in `portion` sul menu fisso); **cocktail non modellati**; **la birra non ha una collection**: è una bevanda con tipologia «Birre» (terzo emendamento).
- **Import** (`ADR-108`, primo emendamento): solo dati elementari, da snapshot JSON, in 6.8; i menu fissi e le loro categorie si ricompongono a mano.
- **Orari e chiusure** vivono in `impostazioni-sistema` (Fase 7): il Global «Generali» del menù **nasce senza quei campi** e senza `isSpecialPeriod` (`ADR-109` §2).
- **Endpoint chiamati da Cloud Scheduler**: un secret **per scopo** (`SCHEDULER_SECRET_AVAILABILITY` per la disponibilità del menù, `SCHEDULER_SECRET_ANONYMIZATION` per l'anonimizzazione GDPR), ciascuno in un'intestazione (nota di `ADR-105`, 2026-10-04), perché il servizio Cloud Run è pubblico.
- **CI/CD solo su Cloud Build**, mai GitHub Actions.

## Ordine di dipendenza reale

**6.0 → 6.1 → 6.2 → 6.8 (prova in sviluppo) → 6.3 → 6.4 → 6.6 → 6.9 → 6.5.** Gli identificativi non indicano l'ordine di esecuzione.
- 6.1 precede 6.2 (`arco-14`: le collection del menù puntano alle tassonomie).
- 6.2 precede 6.3, 6.4, 6.6 e 6.8 (`arco-16`, `arco-15`, `arco-39`); 6.0 e Fase 7.2 precedono 6.4 (`arco-17`, `arco-29`); 6.4 precede 6.5 (`arco-18`); Fase 8 precede 6.6 (`arco-30`).
- **6.8 subito dopo 6.2** (prova in sviluppo): così 6.3, 6.4 e 6.6 si verificano su dati reali. L'esecuzione in produzione si fa **una sola volta, alla chiusura della 6.6 e prima della 6.9**, con uno snapshot del giorno (sezione «Esecuzione in produzione» di 6.8).
- **6.9 dopo 6.6 e prima di 6.5** (decisione del 2026-10-12): lo scaffold del frontend legge il contratto (6.2, `arco-51`), il file di disponibilità (6.4, `arco-52`) e il bucket con il suo CORS (6.0, `arco-53`), e dà alla 6.5 il repository e il progetto Firebase su cui provare il rebuild (`arco-54`). L'ordine dopo la 6.6 è una scelta, non una dipendenza di codice: la 6.9 non usa la sezione Menù dell'App.
- **6.5 dopo 6.6**: il pulsante «Ricompila il menù pubblico» sta nella sezione Menù dell'App (`arco-40`). La 6.6 si esegue dopo la 6.4 per verificare sul file i cambi di stato: è una scelta d'ordine, non una dipendenza di codice.
- **6.10 dopo 6.6** (rifiniture del 2026-12-13): tocca solo l'interfaccia del Menù nell'App; non dipende da 6.5 né da 8.6. Si esegue con il Metodo v3 (Codex in Orca), non con una chat Composer.
- **6.11 dopo 6.10** (rifiniture del 2026-12-13): Area App (Menù e, per la sessione, l'accesso all'App); nessuna dipendenza da altre sottofasi aperte. Metodo v3, Codex in Orca.
- **6.12 dopo 6.11** (correzione urgente del 2026-12-13): moduli del Menù nell'App; Metodo v3, Codex in Orca.
- Una chat Composer per sottofase. 6.1 e 6.2 modificano entrambe lo schema: si eseguono in sequenza.

## Principi trasversali per questa fase

1. **Nomi fissati prima di scrivere codice**: slug e `name` dei campi sono quelli delle tabelle di 6.1 e 6.2, **congelati alla chiusura di 6.2**. Dopo, ogni ridenominazione è una modifica di schema con migrazione e rompe il frontend. Nessun alias, nessun fallback tra nomi diversi.
2. **Convenzione lingua**: nomi di campi, funzioni e file in **inglese**; etichette dell'interfaccia in **italiano** (`stack/01-stile-codice.mdc`).
3. **Nessun deploy prima della migrazione**: `main` fa deploy automatico su Cloud Run. Per ogni sottofase che cambia lo schema, la migrazione va **applicata su Cloud SQL prod prima del push** (`pnpm payload migrate` via Auth Proxy, `docs/operativo/cloud-sql-produzione.md`).
4. **Commit solo dopo verifica runtime** (non solo TypeScript), push manuale, voce di CHANGELOG per ogni commit.
5. **Permessi con la sessione dell'utente**: l'App legge e scrive con la Local API e `overrideAccess: false`. L'accesso per sezione passa da `canAccessSection(user, 'menu')` (Fase 8.3), non da controlli duplicati.
6. **Locale sempre esplicita** nelle letture interne e nei test, come nel contratto.
7. **Convenzioni per la Payload 4** (`ADR-116`, accettata): nel codice nuovo `overrideAccess` e `depth` sempre espliciti, `versions` esplicito su ogni collection e Global nuovi, nessun nuovo `TypedUser` (il cast passa da `asUserAccessFields`), nessuna API che la guida della 4 rimuove o cambia (`useAPIKey`, `lexicalHTML`, `typescriptSchema`, `allowLocalizedWithinLocalized`, `min`/`max` su relationship e upload, `afterOperation` con `operation: 'read'`), script con `payload run` e nessun `config.bin`.

---

## 6.0 — Predisposizione GCP: Cloud Scheduler, bucket GCS e IAM

**Stato**: ✅ chiusa (2026-10-13 in produzione: sovrascrittura runtime SA verificata in 6.4; **CORS** sul bucket impostato il 2026-11-16 in 6.9). Dettaglio: `docs/operativo/gcp-menu-scheduler.md`.

**Dipende da**: nessuna sottofase di codice. Recupera il debito di Fase 3 (`arco-17`, `arco-25`) **senza riaprirla**. Lavoro dell'**umano** su GCP; Composer scrive solo la documentazione operativa.

**Obiettivo**: le risorse che servono a 6.4 (reset e file di disponibilità) e a 5.3 (anonimizzazione GDPR), con i permessi minimi. I job non si creano qui: li creano 6.4 e 5.3.

**Riferimenti**: `ADR-105` (nota di chiarimento sul secret), `ADR-112` §3, `docs/operativo/cloud-run-produzione.md` (service account e servizio esistenti: runtime `vma-vd-backoffice-run@vma-vd.iam.gserviceaccount.com`, servizio `vma-vd-backend-backoffice-git`).

**Risorse da creare** (nomi proposti, da confermare nell'esecuzione):

| Risorsa | Nome proposto | Note |
|---|---|---|
| API | Cloud Scheduler | Cloud Storage: verificare che sia abilitata. Secret Manager e Cloud Build sono già in uso |
| Service account dello Scheduler | `vma-vd-scheduler@vma-vd.iam.gserviceaccount.com` | `roles/run.invoker` sul servizio Cloud Run. **Da solo non protegge nulla** (servizio pubblico): serve il secret |
| Bucket di `disponibilita.json` | `vma-vd-menu-availability` | `europe-west1`, accesso uniforme a livello di bucket, **lettura pubblica** (`allUsers` con `roles/storage.objectViewer`) |
| Permesso di scrittura | runtime SA sul **solo bucket** | `roles/storage.objectAdmin` sul bucket: per sovrascrivere un oggetto servono anche i permessi di cancellazione. **Da verificare nella prova** |
| Secret della disponibilità | `scheduler-secret-availability` (Secret Manager) | Variabile d'ambiente `SCHEDULER_SECRET_AVAILABILITY`. Secret Accessor al runtime SA **per singolo secret**, come gli altri |
| Secret dell'anonimizzazione | `scheduler-secret-anonymization` (Secret Manager) | Variabile d'ambiente `SCHEDULER_SECRET_ANONYMIZATION`. Usato da 5.3; un secret per scopo, così la compromissione di uno non apre l'altro |

**Progetto Firebase del menù**: creato in **6.9** (2026-11-16): progetto GCP/Firebase distinto **`vma-vd-menu`** (nome «VMA VD Menu»), Hosting su `https://vma-vd-menu.web.app` e `https://vma-vd-menu.firebaseapp.com`; il CORS del bucket è stato impostato nella stessa sottofase (origini del progetto). Il progetto Firebase dei due siti CMS non esiste ancora.

**CORS del bucket** (con `gcloud storage buckets update gs://BUCKET --cors-file=cors.json`): origini `https://<id-progetto>.web.app` e `https://<id-progetto>.firebaseapp.com`, metodi `GET` e `HEAD`; `http://localhost:3000` solo se serve allo sviluppo del frontend. Il dominio definitivo si aggiunge al passaggio in produzione.

**Verifiche tecniche** (esiti in `docs/operativo/gcp-menu-scheduler.md`: blocco dell'accesso pubblico non imposto, OK; `Cache-Control` a 60 secondi, OK; sovrascrittura del runtime SA **OK** in produzione 2026-10-13; CORS **OK** 2026-11-16 con origini del progetto `vma-vd-menu`): che l'organizzazione non imponga il blocco dell'accesso pubblico ai bucket; che un oggetto caricato con `Cache-Control: public, max-age=60` sia servito con quell'intestazione (il default di un oggetto pubblico è di un'ora); che la richiesta con `Origin` ottenga le intestazioni CORS.

**Documentazione**: nuovo `docs/operativo/gcp-menu-scheduler.md` (nomi, ruoli assegnati, comandi usati, esito delle verifiche). **Nessun segreto nel file.**

**Checklist di chiusura sottofase**:
- [x] Cloud Scheduler abilitato; service account dello Scheduler creato con `run.invoker` sul solo servizio.
- [x] Bucket creato, a lettura pubblica; `objectAdmin` del runtime SA assegnato sul solo bucket (binding verificato con `get-iam-policy`).
- [x] Sovrascrittura di un oggetto da parte del runtime SA provata in produzione (2026-10-13, 6.4): quattro sovrascritture osservate nella cronologia del bucket con il solo `roles/storage.objectAdmin` sul bucket.
- [x] Due secret creati in Secret Manager (uno per scopo) e accessibili al runtime SA per singolo secret; **valore non scritto in nessun file del repo**.
- [x] Oggetto di prova: servito con cache a 60 secondi; CORS impostato in 6.9 (2026-11-16, origini `vma-vd-menu`), comandi ed esito in `docs/operativo/gcp-menu-scheduler.md`.
- [x] `docs/operativo/gcp-menu-scheduler.md` scritto; `piano.yaml` e `00-piano-generale.md` aggiornati.

---

## 6.1 — Tassonomie e Global «Generali»

**Stato**: ✅ chiusa (2026-10-12): schema, migrazione e seed su Cloud SQL prod, verifiche dev e smoke REST prod; debiti di verifica tracciati in checklist e CHANGELOG.

**Dipende da**: Fase 7 e Fase 8.3 completate (valore `manager` di `adminRole`, `admin.hidden`). Non dipende da 6.0.

**Obiettivo**: le collection tassonomiche, il Global «Generali» senza i campi orario e i permessi, con il seed dei valori usati dai record da importare.

**Riferimenti**: `ADR-108` §§5, 8, 9 e primo emendamento (seed esteso), secondo emendamento (campi `localized`); `ADR-109` §§2 e 4; `ADR-113` §2.

**Collection tassonomiche** (nomi proposti):

| Tassonomia | Slug | Campi | Seed |
|---|---|---|---|
| Categoria piatto | `dish-categories` | `name` (L) | dall'import (6.8) |
| Allergeni | `allergens` | `name` (L), `description` (L, facoltativo: informazione normativa, es. solfiti) | 14 normativi UE, con italiano e inglese |
| Paesi | `countries` | `name` (L), `enabled` (checkbox, vero) | 13, di cui 12 abilitati (Libano no) |
| Regioni | `regions` | `name` (L), `country` (→ `countries`, obbligatorio), `enabled` | 16, di cui 15 abilitate (Sicilia no) |
| Denominazioni | `appellations` | `name`, `region` (→ `regions`, obbligatorio) | Carso, Collio (→ Friuli Venezia Giulia), Franciacorta (→ Lombardia) |
| Classificazioni | `classifications` | `name`, `country` (→ `countries`, obbligatorio) | D.O.C.G., D.O.C., I.G.T., D.O.P. (→ Italia); A.O.C., A.O.P. (→ Francia) |
| Tipologia distillato | `spirit-types` | `name` (L) | dall'import (6.8); attesi 7: Distillati vietnamiti, Amari e Liquori, Grappe, Vin Doux Naturel, Calvados, Whisky, Rum |
| Tipologia vino | `wine-types` | `name` (L) | dall'import (6.8); attesi: Bianchi, Rosati, Rossi, Spumanti, Champagne |
| Tipologia bevanda | `drink-types` | `name` (L) | dall'import (6.8); attesi: Calde, Fredde, Vietnamite. «Birre» la crea un admin al primo inserimento |

(L) = `localized`. Denominazioni e classificazioni **non** sono `localized` (nomi propri e sigle). Il seed completo di Paesi e Regioni è la tabella di `ADR-108`, primo emendamento; le tipologie di vino e di bevanda sono introdotte dal terzo emendamento. **Le tassonomie senza seed (categorie dei piatti e tipologie) nascono vuote in 6.1 e si popolano con l'import (6.8)**, dai nomi dello snapshot: i valori «attesi» qui sopra vengono dalla documentazione del prototipo (vino e distillato) e dall'API del vecchio backend letta il 2026-10-04 (bevanda), e vanno **verificati sullo snapshot**. Il manager sceglie soltanto; le tipologie le crea l'admin.

**Allergeni, denominazioni di riferimento** (Reg. UE 1169/2011, allegato II): cereali contenenti glutine, crostacei, uova, pesce, arachidi, soia, latte, frutta a guscio, sedano, senape, semi di sesamo, anidride solforosa e solfiti, lupini, molluschi (inglese: cereals containing gluten, crustaceans, eggs, fish, peanuts, soybeans, milk, tree nuts, celery, mustard, sesame seeds, sulphur dioxide and sulphites, lupin, molluscs). **Il seed 6.1 usa i nomi normativi UE in italiano**; l'API del vecchio backend espone quattro etichette diverse (Cereali, Latte vaccino, Sesamo, Solfiti) — l'import 6.8 le abbina al seed con una tabella fissa (nota 2026-10-12 in `ADR-108`). Le traduzioni inglesi qui sopra sono una proposta da rivedere.

**Global «Generali»** (slug proposto `menu-general`): **un solo campo**, `globalMessage` (`localized`, testo breve: l'avviso immediato, per esempio «oggi cucina chiusa»; alimenta `disponibilita.json`, quindi cambia senza rebuild). **Nessun campo di orario o di chiusura e nessun `isSpecialPeriod`** (`ADR-109` §2). Il prototipo ha anche `messaggioChiusura`, che non si porta: il banner di chiusura lo compone il frontend da orari e chiusure annuali (`label`). Se il ristorante volesse un testo libero a locale chiuso, si aggiunge dopo con una migrazione.

**Seed**: script idempotente per chiave naturale (nome), sullo schema di `scripts/seed-super-admin.ts` (`pnpm seed:menu-taxonomies`, nome proposto), eseguito in sviluppo e poi in produzione **da locale**, come in `fase-3-deploy.md` § 3.4. Prima la migrazione sul database di produzione, poi il seed.

**Permessi**:

| Chi | Tassonomie e «Generali» |
|---|---|
| Richiesta anonima | Lettura (serve al contratto, `ADR-112`) |
| `admin`, `super-admin` | Lettura e scrittura, anche cancellazione |
| `appRole: manager` | **Sola lettura** delle tassonomie; per «Generali» lettura e modifica del solo `globalMessage` (dall'App) |
| `adminRole: manager` | Nessun accesso nell'Admin (`admin.hidden` con funzione, verificato con 8.3) |

**Verifiche tecniche**: prova per ruolo (anonimo, utente senza ruoli, manager App, admin, super-admin) su lettura e scrittura di ogni collection e del Global; il seed non crea duplicati se rieseguito; le relazioni (`regions.country`, `appellations.region`, `classifications.country`) rifiutano un riferimento vuoto.

**Checklist di chiusura sottofase**:
- [x] Collection e Global registrati con i nomi della tabella (slug confermati: `dish-categories`, `allergens`, `countries`, `regions`, `appellations`, `classifications`, `spirit-types`, `wine-types`, `drink-types`, Global `menu-general` con campo `globalMessage`).
- [x] Campi `localized` secondo la regola; locale predefinita `it` (già in `payload.config.ts`), ripiego incrociato verificato su Local API e REST `locale=en` senza traduzione EN su Paesi (record «Italia»).
- [x] Seed eseguito e verificato in sviluppo (`pnpm seed:menu-taxonomies` su `vma_vd_dev`: conteggi 13 / 16 / 3 / 6 / 14; seconda esecuzione senza duplicati; post-fix allergeni `en` con `verify-menu-6_1`).
- [x] **Produzione (2026-10-12)**: migrazione `20261012_161048_menu_taxonomies_6_1` su Cloud SQL (batch **9**; prompt «dev mode / data loss» per riga `batch = −1` in `payload_migrations`, risposta **yes**). Seed: prima esecuzione (prima del fix `fallbackLocale: false`) 13/16/3/6/14 con allergeni **senza** nome `en` reale; seconda esecuzione post-fix: creati **0**, **`en aggiornati=14`**. Smoke REST anonima: `GET /api/countries` → `totalDocs` **13**; `POST /api/countries` → **403**; `GET /api/allergens?locale=en&fallback-locale=none` → **14** nomi inglesi; `GET /api/globals/menu-general` → **200**; `POST /api/globals/menu-general` → **403**.
- [x] Prova per ruolo superata in dev (`pnpm verify:menu-6_1`: anonimo; utente senza ruoli; `adminRole: manager` senza `appRole`; `appRole: manager`; `adminRole: manager` + `appRole: manager`; admin/super-admin; relazioni obbligatorie).
- [x] Migrazione generata, committata e applicata su Cloud SQL prod. **Deviazione (Ufficiale / Percepito / Osservato)**: la checklist chiede migrate **prima** del push; il push di `dfcb0c6` è avvenuto prima, ma Cloud Build è fallita (TS2352) **senza deploy**; la migrazione prod è stata applicata prima del **primo deploy riuscito** (fix `1437141`).
- [x] «Generali» (`menu-general`) nasce **senza** campi orario/chiusura/`isSpecialPeriod` — solo `globalMessage` localizzato.
- [x] CHANGELOG aggiornato con esiti prod e deviazioni.
- **Debiti dichiarati (non bloccanti per 6.2)**: visibilità voci «Menù digitale» nell’Admin nel browser **non provata** (`admin.hidden` solo in config); scrittura REST per ruoli diversi dall’anonimo **non eseguita** (coperta da Local API in `verify-menu-6_1`); `verify-menu-6_1` su DB vuoto `vma_vd_migr` **senza** super-admin **non eseguito**.

---

## 6.2 — Collection del menù e relazione menu fisso–piatto

**Stato**: ✅ chiusa (2026-10-12): schema, migrazione su Cloud SQL prod, verify dev, smoke REST anonima prod e regressioni 6.1; debiti di verifica tracciati in checklist e CHANGELOG.

**Dipende da**: 6.1.

**Obiettivo**: le collection dei contenuti del menù, con i permessi di `ADR-113`, la lettura pubblica del contratto `ADR-112` e i nomi congelati.

**Riferimenti**: `ADR-108` §§1–4, 6, 9 e emendamenti, `ADR-112` §1, `ADR-113` §§3–4.

**Nomi e campi** (proposti; **diventano il contratto alla chiusura**). (L) = `localized`. Tutte hanno `disabled` (checkbox, falso): la cancellazione del manager era la disabilitazione; **dal 2026-10-14 il manager cancella anche fisicamente sette collection (vedi 6.6, Parte 0)**.

`dishes` — Piatti

| Campo | Tipo | Note |
|---|---|---|
| `name` (L) | testo | obbligatorio |
| `description` (L) | testo lungo | |
| `price` | numero | obbligatorio |
| `category` | → `dish-categories` | obbligatorio |
| `allergens` | → `allergens`, molti | |
| `glutenFree`, `dairyFree`, `vegan`, `eggFree` | checkbox | `noLatticini` e `noUovo` del vecchio sistema |
| `soldOut` | checkbox | «terminato per il servizio»: temporaneo, reset in 6.4 |
| `disabled` | checkbox | assenza a tempo indefinito |

`wines` — Vini: `name`, `description` (L), `winery`, `year` (testo), `volume` (testo, per esempio «75 cl»), `abv` (testo), `price`, `glassPrice` (facoltativo), `classification` (→ `classifications`), `country` (→ `countries`, obbligatorio), `region` (→ `regions`), `appellation` (→ `appellations`), `type` (→ `wine-types`, obbligatorio), `disabled`. Disponibilità **binaria** (`disabled`): nessun `soldOut`.

`spirits` — Distillati: `name`, `description` (L), `abv`, `aging`, `volume`, `price`, `country` (→ `countries`, obbligatorio), `type` (→ `spirit-types`, obbligatorio), `disabled`.

`drinks` — Bevande, **birra compresa** (tipologia «Birre»): `name` (L), `description` (L), `price`, `type` (→ `drink-types`, obbligatorio), `country` (facoltativo), `abv` e `volume` (facoltativi, per le birre e simili), `allergens` (→ `allergens`, molti, facoltativo), `disabled`. Disponibilità binaria (`disabled`), come i vini.

`menu-services` — Servizi: `name` (L), `price`, `disabled`. Omonimo del campo `services` di `impostazioni-sistema`: nel codice si distinguono (`menuServices`, `serviceHours`).

`fixed-menu-categories` — Categorie menu fisso: `name` (L), `visibility`, `disabled`.

`fixed-menus` — Menu fissi: `name` (L), `description` (L), `price`, `category` (→ `fixed-menu-categories`, obbligatorio), `visibility` (`always` / `lunch_only` / `dinner_only`, obbligatorio, predefinito `always`), `dishes` (array: `dish` → `dishes`, obbligatorio, e `portion` (L, facoltativo)), `services` (→ `menu-services`, molti), `disabled`.
- La relazione `menu_fisso_piatto` di `ADR-108` §4 si realizza come **campo array del menu fisso**, senza collection di giunzione. L'ordine dell'array è l'ordine di visualizzazione. Un piatto non compare due volte nello stesso menu (validazione).

Il contratto non impone altri campi. Il valore predefinito di `visibility` e la validazione sono scelte di implementazione.

**Controlli di coerenza** (non bloccanti per il resto della fase): in un vino la regione deve appartenere al paese e la denominazione alla regione; un valore incoerente viene rifiutato con un messaggio in italiano. **La validazione allergeni/flag** (`ADR-108` §10) resta un punto aperto non bloccante: **non si progetta qui**.

**Permessi**:

| Chi | Collection del menù |
|---|---|
| Richiesta anonima | Sola lettura (`ADR-112`), voci disabilitate incluse |
| `admin`, `super-admin` | Tutto, compresa la cancellazione fisica |
| `appRole: manager` | Lettura, creazione e modifica (`canAccessSection(user, 'menu')`). Cancellazione: **nessuna** secondo la chiusura 6.2; **dal 2026-10-14 sì** su `dishes`, `wines`, `spirits`, `drinks`, `menu-services`, `fixed-menus` e `special-days`, **no** su `fixed-menu-categories` (emendamento di `ADR-113` §3; si applica nella 6.6, Parte 0) |
| `adminRole: manager` | Nessun accesso nell'Admin (`admin.hidden`) |

**Pubblicazione**: nessuna bozza (`versions` non attivi): ciò che si salva è subito leggibile. Voci nuove e modifiche ai contenuti compaiono sul menù pubblico dopo il rebuild (6.5); gli stati `disabled` e `soldOut` passano dal file di disponibilità (6.4).

**Verifiche tecniche**: lettura anonima `GET /api/dishes?locale=it&limit=100&depth=2` e con `locale=en`; la REST restituisce anche le voci disabilitate con `disabled: true`; prova per ruolo su ogni collection (creazione, modifica, cancellazione); un manager che tenta la cancellazione è rifiutato (esito della chiusura 6.2; **dal 2026-10-14 la prova cambia**: vedi 6.6, Parte 0).

**Checklist di chiusura sottofase**:
- [x] Collection registrate con i nomi confermati; sezione «Menù digitale» nella barra laterale dell'Admin per admin e super-admin (**visibilità nel browser Admin**: non provata, solo `admin.hidden` in config).
- [x] Campi `localized` secondo la regola di `ADR-108`; **nessun** `localized` su nomi propri, sigle, anno, capacità, grado, prezzi e flag.
- [x] Menu fisso: array con `portion`, ordine, nessun doppione; `visibility` su menu e categoria (obbligatorio + default `always` anche su categorie, ADR-108 §2).
- [x] Lettura pubblica e prova per ruolo superate in dev (`pnpm verify:menu-6_2` con `pnpm dev` su `vma_vd_dev`).
- [x] **Produzione (2026-10-12)**: ordine rispettato — commit, migrazione `20261012_184106_menu_content_6_2` su Cloud SQL prod, push e deploy riusciti. Smoke REST **anonima** sul servizio pubblico, su ciascuno dei sette slug (`dishes`, `wines`, `spirits`, `drinks`, `menu-services`, `fixed-menu-categories`, `fixed-menus`): `GET` **200**, `POST {}` **403**, `PATCH` **403**, `DELETE` **403**. `GET /api/dishes?locale=en&limit=100&depth=2` → lista vuota (`totalDocs` **0**, atteso fino all’import **6.8**). Regressioni **6.1**: `GET /api/countries` → `totalDocs` **13**; `GET /api/globals/menu-general` → **200**.
- [x] **Nomi congelati**: elenco slug e campi nel CHANGELOG `[Unreleased]` (contratto frontend alla chiusura di 6.2).
- **Debiti dichiarati (non bloccanti per 6.8)**: visibilità voci «Menù digitale» nell’Admin nel browser **non provata** (solo `admin.hidden` in config); errore tecnico del database alla cancellazione admin di una voce referenziata (**limite noto**, permessi invariati); lingue provate su collection e campi richiesti in dev, **non** campo per campo su tutti i campi localizzati.

---

## 6.8 — Import dei dati elementari dal vecchio backend

**Stato**: ✅ (sviluppo verificato 2026-10-12; **produzione eseguita il 2026-10-22**: snapshot del giorno, report a secco senza errori, `--apply` con 6 categorie di piatti, 5 tipologie di vino, 7 di distillato, 3 di bevanda, 3 servizi, 44 piatti (3 nascosti), 90 vini (13 nascosti), 38 distillati (6 nascosti), 13 bevande)

**Dipende da**: 6.2 (`arco-39`). Si esegue subito dopo, in sviluppo; la produzione si esegue dopo la 6.6 e prima della 6.9 (sezione «Esecuzione in produzione»).

**Obiettivo**: popolare piatti, vini, distillati, bevande, servizi e le tassonomie con i dati del vecchio sistema, in italiano. Il nuovo menù ne è un'evoluzione: l'import **migliora i dati, non li copia alla lettera**.

**Riferimenti**: `ADR-108`, primo emendamento (criteri) e secondo (solo italiano); `docs/operativo/export-menu-vtn-backend.md`; `fase-3-deploy.md` § 3.4 (esecuzione da locale), `scripts/seed-super-admin.ts`, `scripts/prod-db.sh`.

**Sorgente**: snapshot JSON dell'API v1 di `vtn-backend`, esportato il giorno dell'import con la procedura operativa. Non si legge l'API dal vivo. Lo snapshot non si committa nel repository: va fuori dal repo o in una cartella ignorata da git (posizione da fissare all'esecuzione).

**Script**: `scripts/import-menu-vtn-backend.ts` (nome proposto), con `pnpm import:menu` (da fissare), argomenti: cartella dello snapshot e `--apply`. **Senza `--apply` è un report a secco**: non scrive nulla.
- Scrittura con la Local API, locale `it`, **idempotente per chiave naturale** (il report a secco segnala le chiavi duplicate nello snapshot).
- Ordine: tassonomie, poi servizi, poi piatti, vini, distillati, bevande.
- Sequenza di esecuzione: report a secco → prova in sviluppo → verifica a campione → produzione da locale (migrazione già applicata).

**Corrispondenze** (vecchio → nuovo):

| Vecchio | Nuovo | Note |
|---|---|---|
| `Nazione`, `Regione` | `countries`, `regions` | abbinate per nome ai valori del seed (6.1); un nome non trovato è un errore del report, non una creazione silenziosa |
| `Zona` | `appellations` | solo Carso, Collio e Franciacorta; Valdobbiadene non si crea |
| `certificazione` del vino | `classification` | «D.O.C» e «A.O.P» diventano «D.O.C.» e «A.O.P.» |
| `CategoriaPiatti` | `dish-categories` | create dai nomi dello snapshot |
| `TipologiaLiquore` | `spirit-types` | create dai nomi dello snapshot |
| `TipologiaVino`, `TipologiaBevanda` | `wine-types`, `drink-types` | create dai nomi dello snapshot |
| `Piatto` | `dishes` | `inLista` falso → `disabled`; allergeni per nome |
| `Vino`, `Liquore`, `Bevanda` | `wines`, `spirits`, `drinks` | `inLista` falso → `disabled`; `prezzoCalice` → `glassPrice`; `grado` → `abv`; `cantina` → `winery`; `capacita` → `volume` |
| `ServizioAccessorio` | `menu-services` | coperto, diritto di dolce, diritto di tappo |

**Voci nascoste**: importate come `disabled` (conteggi di riferimento dello snapshot del 2026-10-04: 44 piatti, di cui 3 nascosti; 90 vini, 13; 38 distillati, 6; 13 bevande; 3 servizi; 14 allergeni). Libano e Sicilia esistono perché le voci nascoste mantengano la geografia.

**Non importati**: menu fissi e relative categorie (si ricompongono a mano), birre e cocktail, menu speciali come San Valentino (si ricreano in 6.3), le varianti «2 Nem di carne» e «2 Nem vegetariani» (nei due menu useranno il piatto base con `portion`).

**Normalizzazioni**: spazi ai bordi; `capacita` («75cl» e «75 cl» in una forma sola); `certificazione` come sopra. **Da aggiungere prima dell'esecuzione in produzione** (decisione del 2026-10-14, `ADR-108` nota di pari data): normalizzazione di `anno` (quattro cifre oppure «NV») e `grado` («13%», «13,5%») dei vini, con le forme non riconosciute segnalate come errori nel report a secco (come la capacità), e il **report a secco esteso alle forme distinte di anno e grado** (e di grado e invecchiamento dei distillati e di grado delle bevande). Le regole si fissano sui dati reali: il report si lancia da locale con lo snapshot del 2026-10-12 (`~/vtn-export-2026-10-12`, fuori repo). **Correzioni a mano nella revisione**: una descrizione corrotta (`Brut••75cl••COTEAUX DU LAYON•LOIRA`) e una che ripete la regione.

**Revisione nell'App prima del lancio** (a carico dell'umano, con 6.6): ricomposizione delle 2 categorie e degli 8 menu fissi (3 Degustazione, 5 Business lunch) con `visibility` (Degustazione sempre, Business lunch solo a pranzo), `portion` e collegamento ai servizi (oggi il coperto è su due business lunch); traduzioni inglesi manuali; i **9 piatti su 44 senza allergeni dichiarati**, da rileggere con il ristorante.

**Esecuzione in produzione** (decisione del 2026-10-12): **una volta sola, alla chiusura della 6.6 e prima della 6.9**, il giorno in cui parte la revisione a mano nell'App.
- **Perché non prima**: il vecchio sito resta la fonte di verità fino al lancio (prezzi, voci nascoste e piatti nuovi cambiano lì), e dopo la revisione l'import non si può rilanciare (vedi «Rilancio»). Prima della 6.6 non esiste lo strumento per rivedere.
- **Perché prima della 6.9**: la pagina di prova dello scaffold legge il CMS di produzione e ha bisogno di dati veri.
- **Prerequisiti**: 6.6 chiusa e in produzione; migrazioni di 6.1 e 6.2 già applicate; rivalutazione dell'HA chiusa (2026-10-12, nessuna HA); snapshot esportato il giorno stesso.
- **Sequenza**: (1) snapshot del giorno, come in `docs/operativo/export-menu-vtn-backend.md`; (2) report a secco sul database di produzione: zero errori e conteggi coerenti; (3) **backup su richiesta di Cloud SQL prima della scrittura**: in produzione non c'è un annullamento (lo script di svuotamento esiste solo per lo sviluppo), il ritorno indietro è un ripristino da backup; (4) `--apply` con `--allow-non-dev-database`, poi controlli REST sui conteggi; (5) da quel momento, le modifiche fatte nel vecchio sistema si riportano a mano nell'App.
- **Rilancio**: non su un database già rivisto a mano (una voce rinominata verrebbe ricreata come duplicato). Variante: se il vecchio sistema ha aggiunto voci prima della revisione, un nuovo report a secco con lo snapshot aggiornato le elenca e un `--apply` crea solo quelle; vale finché nessuno ha rinominato voci.

**Checklist di chiusura sottofase**:
- [x] Report a secco: conteggi per entità, duplicati di chiave naturale, valori non abbinati, tabella allergeni 14 righe, capacità e `prezzoCalice`. Nessun errore sullo snapshot del 2026-10-12 (`~/vtn-export-2026-10-12`, fuori repo).
- [x] Prova in sviluppo su `vma_vd_dev` (`pnpm import:menu`); secondo `--apply` con 0 creati; hash SHA-256 del contenuto (`depth=2`) invariato tra due letture consecutive (`scripts/verify-menu-6_8-import-idempotency.ts`). **Riferimento aggiornato (2026-10-17, STRADA 1 / A59)**: dopo `wipe-menu-import-dev` + primo `--apply` sullo snapshot 2026-10-12, `COMBINED_SHA256=18cf7298ce1a0daf5d17e7b8739b9dd19e067630cbbbdf198b1e8b3195b5f5e5` (distillati con `abv` «30%»/«45%» e `aging` 14/15/16/21 anni normalizzati); secondo `--apply` invariato. Differisce da `60861b1eabb65ff5424a98af9462ffae58f90298fea6e665213f4ef60c9eebd5` (primo import 6.8 senza regole 6.6) e da `793f4746ae7d0a4c634191cef90b31ea7755407b0de33d4913ea5805950a5a5e` (baseline storica post-verify, non wipe fresco).
- [x] Normalizzazione di anno e grado dei vini e di grado e invecchiamento dei distillati e di grado delle bevande, e report a secco esteso alle forme distinte; regole fissate sui dati reali (decisione del 2026-10-14). Chiusa: regole in 6.6 I0b e STRADA 1 (2026-10-17), applicate nell'import in produzione del 2026-10-22 (report a secco senza errori, `--apply`).
- [x] Esecuzione in produzione da locale con uno snapshot del giorno, alla chiusura della 6.6 e prima della 6.9; conteggi coincidenti (**2026-10-22**, 14:08 report a secco e 14:10 `--apply`, destinazione `127.0.0.1:5433/vma-vd-backoffice` via proxy: creati 6 categorie di piatti, 5 tipologie di vino, 7 di distillato, 3 di bevanda, 3 servizi, 44 piatti (3 nascosti), 90 vini (13 nascosti), 38 distillati (6 nascosti), 13 bevande; i 9 conteggi coincidono con lo snapshot di riferimento del 2026-10-04 e con la baseline di sviluppo). **Backup su richiesta NON eseguito**: decisione di Mirko («DB di produzione con solo i due utenti, nessun dato significativo; backup automatici con ripristino a un istante preciso, 7 giorni»). Avviso atteso: scrittura di `disponibilita.json` saltata dall'import locale (nessun bucket nel terminale); il job `menu-availability-reset` (`*/5`) l'ha riscritto alle 14:10 (letto nel pannello del Messaggio globale).
- [x] Rivalutazione esplicita dell'alta affidabilità di Cloud SQL (`ADR-110` §3, `arco-27`): **decisione del 2026-10-12, nessuna HA per il go-live del menù**; da rivalutare **dopo la conclusione dello sviluppo e dopo il primo mese di utilizzo reale** (decisione del 2026-10-13, `po-12`). Annotata in `docs/operativo/cloud-sql-produzione.md` e in note di chiarimento ad `ADR-110`. La rivalutazione per la Fase 5 (`arco-26`) segue lo stesso criterio.
- [x] Lettura pubblica REST dev `locale=it` (`depth=2`): campione piatto/bevanda/distillato/vino; piatto nascosto `disabled: true`; `locale=en` con ripiego vs `fallback-locale=none` su piatto importato.
- [x] CHANGELOG (esiti dev); elenco revisione manuale per l'umano nel CHANGELOG.
- [x] Script `scripts/import-menu-vtn-backend.ts`, comando `pnpm import:menu`; nota in testata script: **non rilanciare su DB già rivisto a mano**.
- [x] Solo dev: `scripts/wipe-menu-import-dev.ts` (svuota le 9 collection import; rifiuta se `DATABASE_URL` ≠ `127.0.0.1:5432/vma_vd_dev`).

**Produzione (dopo import, verifica REST)** — host `vma-vd-backend-backoffice-git-437074136999.europe-west1.run.app` (senza ripetere `https://` negli esempi sotto: prefisso unico `https://vma-vd-backend-backoffice-git-437074136999.europe-west1.run.app`):

```bash
BASE=https://vma-vd-backend-backoffice-git-437074136999.europe-west1.run.app

curl -s "$BASE/api/dishes?locale=it&limit=100" | grep -o '"totalDocs":[0-9]*'          # 44
curl -s "$BASE/api/wines?locale=it&limit=100" | grep -o '"totalDocs":[0-9]*'           # 90
curl -s "$BASE/api/spirits?locale=it&limit=100" | grep -o '"totalDocs":[0-9]*'          # 38
curl -s "$BASE/api/drinks?locale=it&limit=100" | grep -o '"totalDocs":[0-9]*'         # 13
curl -s "$BASE/api/menu-services?locale=it&limit=100" | grep -o '"totalDocs":[0-9]*'    # 3
curl -s "$BASE/api/dish-categories?locale=it&limit=100" | grep -o '"totalDocs":[0-9]*'  # 6
curl -s "$BASE/api/wine-types?locale=it&limit=100" | grep -o '"totalDocs":[0-9]*'       # 5
curl -s "$BASE/api/spirit-types?locale=it&limit=100" | grep -o '"totalDocs":[0-9]*'     # 7
curl -s "$BASE/api/drink-types?locale=it&limit=100" | grep -o '"totalDocs":[0-9]*'      # 3

# disabled: true (conteggio occorrenze nel JSON; atteso 3 / 13 / 6)
curl -s "$BASE/api/dishes?locale=it&limit=100" | grep -o '"disabled":true' | wc -l
curl -s "$BASE/api/wines?locale=it&limit=100" | grep -o '"disabled":true' | wc -l
curl -s "$BASE/api/spirits?locale=it&limit=100" | grep -o '"disabled":true' | wc -l
```

Comandi import da locale: `fase-3-deploy.md` § 3.4 e `./scripts/prod-db.sh` con `DATABASE_URL` e `PAYLOAD_SECRET` prod inline; `pnpm import:menu` report poi `--apply --allow-non-dev-database`.

---

## 6.3 — Giorni Speciali

**Stato**: ✅ chiusa (2026-10-12): commit `2068ac3`, migrazione `20261012_202100_special_days_6_3` su Cloud SQL prod, push e deploy; smoke REST anonima prod OK; verify dev `pnpm verify:menu-6_3`.

**Dipende da**: 6.2.

**Obiettivo**: la collection `special-days`: un giorno, o un solo servizio, il cui menù **sostituisce del tutto** l'offerta normale (à la carte e menu fissi). Il servizio non coperto segue il menù normale.

**Riferimenti**: `ADR-108` §1 (emendamento 2026-10-12 su `contenuto`), `ADR-112` (note 2026-10-12 su `special-days` / `specialOnly`), `riepilogo-sessione-requisiti-architettura-menu-digitale.md` §2.1.

**Campi** (slug `special-days`, aggiunta al contratto dopo il congelamento 6.2):

| Campo | Tipo | Note |
|---|---|---|
| `date` | `date` dayOnly | Obbligatorio; in scrittura solo `YYYY-MM-DD` o `…T12:00:00.000Z` (mezzogiorno UTC); normalizzato in hook |
| `scope` | `day` / `lunch` / `dinner` | Obbligatorio |
| `content` | `group` | |
| ↳ `content.fixedMenus` | → `fixed-menus`, hasMany, `required: true` | Almeno un menu; FK rel `ON DELETE cascade` sul menu fisso (cancellazione admin rimuove il collegamento) |
| ↳ `content.message` | testo, (L), facoltativo | Banner |
| `disabled` | checkbox | Come 6.2 |

**`fixed-menus.specialOnly`** (checkbox, default `false`): menu riservati ai giorni speciali, esclusi dalle pagine normali del menù pubblico (`ADR-112`).

**Sovrapposizione**: hook su record con `disabled: false`; i record disabilitati non contano; due creazioni simultanee potrebbero entrambe passare (limite documentato).

**Permessi**: come 6.2 (`menuContentAccess`), con la cancellazione del manager dal 2026-10-14 (6.6, Parte 0); `SPECIAL_DAYS_SLUG` **non** entra in `MENU_CONTENT_SLUGS` (verify 6_2 / import 6_8 invariati).

**Lettura REST completa**: `GET /api/special-days?depth=3` (menu fisso → piatti → allergeni); vedi `ADR-112`.

**Caso di prova**: San Valentino come menu fisso `specialOnly` + giorno speciale `dinner` (in `verify-menu-6_3.ts`, documenti rimossi in `finally`).

**Checklist di chiusura sottofase**:
- [x] Struttura di `content` approvata e documentata (tabella sopra + emendamento `ADR-108`).
- [x] Lettura pubblica `locale=it`/`en`, sovrapposizione, date, `content.fixedMenus` obbligatorio (`pnpm verify:menu-6_3` su `vma_vd_dev`).
- [x] Prova per ruolo (7 profili × Local API in `verify-menu-6_3`).
- [x] `special-days` e `specialOnly` nel CHANGELOG; note `ADR-112` / `ADR-108`.
- [x] Migrazione `20261012_202100_special_days_6_3` su Cloud SQL prod **prima** del push; smoke REST anonima prod (2026-10-12, umano): `GET /api/special-days` **200**, `totalDocs` **0**; `POST`/`PATCH`/`DELETE` **403**; `GET /api/fixed-menus` **200** (schema con `special_only`); regressioni **6.1**/**6.2** (`countries` **13**, `menu-general` **200**, `dishes` **200**).
- [x] Regressione hash import (9 collection 6.8): `793f4746ae7d0a4c634191cef90b31ea7755407b0de33d4913ea5805950a5a5e` invariata dopo verify 6_1/6_2/6_3 in dev (2026-10-12); pulizia probe 6.3 su `CONTEGGI_PRIMA`/`CONTEGGI_DOPO` (`special-days` / `fixed-menus`).

**Debiti / punti aperti** (non richiesti per ✅ sottofase): `specialOnly` su menu fisso preesistente alla migrazione **non provato** (prod: tabella `fixed_menus` vuota); scrittura giorno speciale **dal browser** (App/Admin) **non provata**; limite noto sovrapposizione con due creazioni simultanee. **Deciso il 2026-10-13**: l'admin può sempre cancellare (nessun permesso cambia). La cancellazione di un allergene lo toglie in silenzio da piatti e bevande (cascade su `dishes_rels` e `drinks_rels`) e quella di un menu fisso dai giorni speciali (`special_days_rels`): rischio accettato (nota di chiarimento ad `ADR-108`). Traccia nel registro attività e avviso in Admin come lavoro successivo non bloccante (`po-13`).

---

## 6.4 — Disponibilità, reset ai confini di servizio e `disponibilita.json`

**Stato**: ✅ chiusa (2026-10-13): codice, verify dev, deploy produzione, migrazione registro, env/secret Cloud Run, job Scheduler e esiti GCS/registro/log come in checklist e «Produzione» sotto.

**Dipende da**: 6.0 (risorse GCP), 6.2 (campi), Fase 7.2 (confini di servizio, `arco-29`).

**Obiettivo**: il file `disponibilita.json` sul bucket, sempre allineato allo stato del CMS, e il reset di `soldOut` ai confini di servizio.

**Riferimenti**: `ADR-112` §§3 e 4, `ADR-108` §§3 e 5, `ADR-105` (secret condiviso), `docs/operativo/gcp-menu-scheduler.md` (6.0).

**Decisioni (sessione 2026-10-12 / implementazione 2026-10-13)**:
1. **Confine = `startTime` del servizio successivo** (decisione di Mirko del 2026-10-12; da verificare con l'uso se cambiare). Conseguenza accettata: un «terminato» segnato tra due servizi o la sera per il pranzo del giorno dopo viene cancellato all'apertura del servizio successivo. La regola è in **una sola funzione pura** (`lib/menu/availability/serviceBoundaries.ts`, `boundaryInstantRome` / `listServiceStartBoundariesBetween`); passare a `endTime` è sostituire `startTime` con `endTime` in quel modulo.
2. **Un job Cloud Scheduler ogni 5 minuti** (`*/5 * * * *`, fuso `Europe/Rome`); l'endpoint decide se un confine è passato. Stato «ultimo confine gestito» nel **registro attività** (`availability-reset: ok` o `availability-reset: baseline`; finestra confini **7 giorni**). Primo tick senza stato: riga **baseline** sull'ultimo confine passato, **nessun** azzeramento; primo reset vero al confine successivo. Reset eseguito anche nei **giorni chiusi** (idempotente).
3. **Variabili**: `MENU_AVAILABILITY_GCS_BUCKET`, `SCHEDULER_SECRET_AVAILABILITY`, intestazione **`X-Scheduler-Availability-Secret`**. Secret assente/errato/non configurato → **403** con corpo fisso `{"ok":false}`; **200** solo se autorizzato.

**Registro attività** (`ADR-115`, primo passo): migrazione `20261013_110424_activity_log_6_4`; `logSystemAction` in `lib/activityLog/logSystemAction.ts`. Voci: `availability-reset`, `availability-realigned` (solo se il file su GCS differiva), `availability-write-failed` (errori di scrittura; **non** una voce per ogni sync riuscita).

**Generazione e sync**: generatore puro `buildAvailabilityDocument`; hook `afterChange`/`afterDelete` (collection menù in file + Global `menu-general`) leggono il CMS con il **`req` dell'hook** (Payload 3.90.2: hook prima del commit), generano il JSON e **attendono** l'upload GCS (timeout 8 s). Se la transazione DB viene annullata dopo l'hook, il file può restare avanti di una modifica finché il job Scheduler **riconcilia** (confronto con oggetto GCS, ignorando `updatedAt`) entro ~5 minuti. Operazioni di massa: `context` Local API con `suppressMenuAvailabilitySync`; import 6.8 — una sync finale (se bucket/credenziali assenti: skip con avviso; il job riallinea).

**Orari**: `Europe/Rome`, `Intl` senza librerie aggiuntive. **Ora legale**: se `HH:mm` non esiste nel giorno (es. 02:30 il 29 marzo), il confine è il **primo istante successivo** dello stesso giorno di calendario Roma con orario parete oltre quello richiesto (tipicamente 03:00).

**Dipendenza**: `@google-cloud/storage@8.2.0` (pubblicata 2026-09-17; pin esatto; policy ≥14 giorni dalla release — esclusa 8.4.0 del 2026-10-09; `engines.node >= 22`, compatibile con Node 24 del Dockerfile).

**Endpoint**: `POST /api/menu/availability-scheduler` (config Payload `endpoints`).

**Script**: `pnpm verify:menu-6_4`.

**Produzione** (ordine eseguito il 2026-10-13):
1. [x] Commit locale, poi migrazione **`20261013_110424_activity_log_6_4`** su Cloud SQL prod, push, aggiornamento Cloud Run (`gcloud run services update` con `--update-env-vars=MENU_AVAILABILITY_GCS_BUCKET=…` e `--update-secrets=SCHEDULER_SECRET_AVAILABILITY=scheduler-secret-availability:latest` — **mai** `--set-secrets`, che sostituirebbe i secret esistenti). Dopo l'aggiornamento: **13** variabili sul servizio (le 11 precedenti più le due nuove).
2. [x] Job Cloud Scheduler **`menu-availability-reset`**: `*/5 * * * *`, `Europe/Rome`, POST, OIDC `vma-vd-scheduler@…`, intestazione secret da Secret Manager (sostituzione comando, valore **mai** stampato). Dettaglio comandi: `docs/operativo/gcp-menu-scheduler.md`.
3. [x] Prima scrittura del file dal job (**13:23:22 UTC**): JSON valido, `schemaVersion: 1`, sei gruppi vuoti, `globalMessage` assente; `curl -I`: 200, `application/json`, `cache-control: public, max-age=60`. Registro: `availability-reset: baseline; boundary=2026-10-13T10:30:00.000Z; service=lunch; date=2026-10-13`.
4. [x] **Difetto pre-fix** (salvataggio `globalMessage` dall'Admin): nessuna scrittura in cronologia bucket al salvataggio **14:17:29**; il job ha riparato con `availability-realigned: ok` al tick **16:20** (ora locale). *Ufficiale*: verify 6.4 e `pnpm dev` coprivano sync via Local API; *Percepito*: «se il DB è aggiornato, il file segue subito»; *Osservato*: in prod REST Admin non scriveva GCS fino al job (~5 min). **Post-fix** (revisione **00141**, overlay + log `menu-availability-sync`): salvataggi **15:27:55**, **15:28:58**, **15:47:00** → scrittura immediata, nessuna riscrittura del job ai tick successivi; `globalMessage` assente dopo messaggio vuoto; righe log `menu-availability-sync` alle 15:27:55 e 15:28:58.
5. **Osservazione** (prod): l'`updatedAt` del Global `menu-general` **non** cambia quando cambia solo un campo localizzato (restato **14:17:29** dopo più salvataggi). In **6.6** e **6.9** non usarlo per capire se il messaggio è cambiato: usare l'`updatedAt` di `disponibilita.json`.

**Checklist di chiusura sottofase**:
- [x] Decisioni annotate (confine, job, env, sync, baseline, riconciliazione).
- [x] File conforme a `ADR-112` §3 in dev (`verify-menu-6_4` + validatore).
- [x] Hook e suppress import; endpoint 403/200; migrazione generata e provata su `vma_vd_migr` ricreato.
- [x] Sovrascrittura da Cloud Run con runtime SA (debito 6.0 chiuso).
- [x] Job Scheduler creato ed eseguito in prod.
- [x] Env e secret montati su Cloud Run prod (13 variabili).
- [x] Migrazione `activity-log` su Cloud SQL prod prima del push.

**Debiti / punti aperti** (non richiesti per ✅ sottofase): reset `soldOut` su **dati reali** — provato in produzione il 2026-12-13 (piatto reale tornato `available` al confine del pranzo); **non provato**: cancellazione del solo testo italiano con inglese ancora presente (contenuto slot `it` nel file); due creazioni simultanee possono entrambe scrivere; etichette campi registro attività in Admin in inglese e descrizione collection senza azioni di sistema (sottofase successiva); variabili `SEED_SUPERADMIN_EMAIL` e `SEED_SUPERADMIN_PASSWORD` ancora sul servizio Cloud Run (valutare rimozione post-6.4, decisione Mirko); prova standalone locale senza bucket GCS di sviluppo dedicato (mai bucket di produzione).

---

## 6.6 — Backoffice «Menù» nell'App

**Stato**: ✅ costruita, verificata (V6 chiusa il 2026-10-21; verify 6_2 con asserzione corretta, 6_4 e final-proofs di sviluppo OK) e **importata in produzione il 2026-10-22**. **L3 chiuso il 2026-10-26**: D9b (sessione reale su Cloud Run) e M3 (giro su iPhone, otto punti, chiaro e scuro) ✅. Resta la revisione a mano dei contenuti, a cura del ristorante

**Dipende da**: Fase 8 (8.2 shell e navigazione, 8.3 guardia di accesso; `arco-30`), 6.2 (`arco-15`) e 6.4 (i cambi di stato riscrivono il file).

**Obiettivo**: la sezione `/app/menu` in cui il manager gestisce il menù, **mobile-first**, con shadcn/ui.

**Riferimenti**: `ADR-113` §3 (con l'emendamento del 2026-10-14), `ADR-108` §§9 e 10, secondo emendamento ed emendamento del 2026-10-14, `ADR-115` (nota del 2026-10-14), `fase-8-shell-app.md` (shell e componenti), `docs/design/decisioni-layout-app.md` (D1, D9, D13, D14) e i pacchetti `docs/design/schermate/<nome>/` (`piatti` rivisto il 2026-10-14; le altre schermate si disegnano una alla volta).

**Design**: una schermata alla volta, ciascuna con la propria specifica e approvazione (`docs/design/README.md`). Ordine: piatti (corretto il 2026-10-14), vini, distillati, bevande, servizi, menù fissi con la scheda «Categorie», giorni speciali, messaggio globale, integrazione (navigazione, home, «Ricompila»).

**Parte 0 — permessi di cancellazione** (prima del resto, senza migrazione di schema; decisione del 2026-10-14):
- In `lib/menu/access.ts` la cancellazione dei contenuti del menù ammette anche il manager App attivo (`isActiveAppManagerRequest`), oltre a staff Admin. `menuContentAccess` è oggi condiviso da otto collection (le sette di `MENU_CONTENT_SLUGS` più `special-days`): serve un secondo oggetto di `access` per **`fixed-menu-categories`**, con cancellazione riservata allo staff Admin. Le tassonomie e `menu-general` non cambiano.
- Ogni cancellazione lascia una riga nel registro attività (`eventType: delete`, `user`, `area`, collection, identificativo, nome e numero di riferimenti, nessun dato personale) con un hook `afterDelete` per collection, quindi anche per le cancellazioni fatte dall'Admin (`ADR-115`, nota del 2026-10-14). Nessuna migrazione: `delete` è già nell'enum. Un errore di scrittura del registro non blocca la cancellazione.
- **Formati dei campi dei vini** (decisione del 2026-10-14, `ADR-108` nota di pari data): funzioni `validate` su `year`, `volume` e `abv` di `wines` (forme canoniche, campo vuoto ammesso, valore già salvato e non modificato ammesso), con gli elenchi in un solo modulo di `lib/menu/` condiviso da interfaccia, `validate` e import. Nessuna migrazione. `verify-menu-6_2` e l'import (6.8) devono scrivere valori conformi. **Analoghe funzioni `validate` su `abv` e `aging` di `spirits` e su `volume` e `abv` di `drinks`** (`ADR-108`, note sui distillati e sulle bevande di pari data); il `volume` dei distillati non si valida né si gestisce nell'App. Da provare in Parte A: che disabilitare un vino, un distillato o una bevanda con un valore non canonico non fallisca (aggiornamento parziale di Payload 3.90.2: **non verificato**).
- Prove: la matrice di `verify-menu-6_2` (7 profili × 7 collection, `delete`) e quella di `verify-menu-6_3` cambiano: il manager è consentito su sei collection più i giorni speciali, rifiutato su `fixed-menu-categories`; utente senza ruolo e `adminRole: manager` senza `appRole` rifiutati ovunque; la riga di registro esiste dopo ogni cancellazione. Un piatto in un menù fisso resta non cancellabile (rifiuto del database, `ADR-108` nota del 2026-10-13) e un servizio o un menù fisso eliminati spariscono dai menù fissi e dai giorni speciali (cascade).

**Contenuto**:
- **Navigazione**: otto voci sotto «Menù» (D1): Piatti, Vini, Bevande, Distillati, Menù fissi, Servizi, Giorni speciali, Messaggio globale, ciascuna accesa quando la sua pagina esiste. **Voce attiva e briciole con il percorso più lungo** (correzione di un difetto di 8.2: `schermate/integrazione/spec.md`), schede dei Menù fissi come due percorsi, **scheda «Menù» in home** con la riga «{N} piatti terminati» letta con la sessione dell'utente.
- **Elenchi** di piatti, vini, distillati, bevande, servizi, menu fissi e giorni speciali, con ricerca e filtro per categoria o tipologia, e per «disabilitati». Vini, distillati e bevande sono raggruppati per tipologia; i piatti per categoria. I **vini** (90 nello snapshot di riferimento, 13 nascosti) hanno anche il filtro per origine (paese, regione, denominazione, a cascata) e, oltre le 100 voci della richiesta, l'avviso con «Mostra altri vini». I **distillati** (38 nello snapshot) hanno grado (30%–45%) e invecchiamento (5, 7, 10, 12, 14, 15, 16, 18, 21, 24 anni) a scelta, un solo prezzo, quello del bicchiere, e **nessuna capacità** nel modulo. I **servizi** (3 nello snapshot) hanno un elenco piatto per nome, senza ricerca né filtri, e la conferma di eliminazione dichiara il cascade sui menù fissi. Le **bevande** (13 nello snapshot, più le birre a mano) hanno capacità a scelta (25, 33, 50, 75 cl), grado a scelta (3%–12% a passi di 0,5), nome e descrizione localizzati, paese facoltativo e **nessuna scelta degli allergeni** nel modulo.
- **Azioni di riga** (D13): matita per modificare; per vini, distillati, bevande, servizi e giorni speciali l'interruttore «Disponibile» abilita e disabilita; per i piatti «Terminato» (`soldOut`) più l'occhio per disabilitare; per le categorie dei menù fissi l'interruttore «Attiva»; cestino per eliminare (D14). Sono l'operatività quotidiana: un tocco, risultato immediato (e file riscritto, 6.4).
- **Eliminazione** (D14): conferma «Eliminare {nome}?» con «Non si può annullare.»; per un **piatto** in uno o più menù fissi, la finestra «Non si può eliminare» con l'elenco dei menù, letto prima con la sessione dell'utente; per servizi e menù fissi la conferma dice dove verranno tolti (cascade). Nessun cestino sulle categorie dei menù fissi.
- **«Terminato» dei piatti**: si azzera all'inizio del servizio successivo (6.4); la riga, l'avviso e il modulo dicono «fino all’apertura della cena» (o «del pranzo»), calcolato dagli orari con una funzione di `lib/menu/availability/serviceBoundaries.ts` (il prossimo confine dopo un istante).
- **Moduli di creazione e modifica** con scelta della lingua per i campi `localized` (italiano predefinito, inglese facoltativo, ripiego sull'italiano se manca). Le tassonomie sono **a sola scelta**: nessun pulsante per crearle. Per Paesi e regioni il menu a tendina elenca solo i valori con `enabled` vero, **filtrati nella query, non solo nascosti nell'interfaccia**. Nel **vino** la cascata è paese → regione → denominazione (regione e denominazione disabilitate finché manca il livello superiore o non esistono valori; il cambio del livello alto svuota quelli sotto) e la **classificazione** mostra quelle del paese scelto: è un aiuto dell'interfaccia, non una validazione, e un valore già salvato resta visibile anche se fuori filtro. Gli errori di coerenza geografica di `validateWineGeography` restano come rete di sicurezza. **Capacità e grado dei vini sono a scelta, l'anno è un campo numerico validato con «Senza annata (NV)»** (D15); ogni select facoltativo ha una voce per svuotarlo.
- **Composizione dei menu fissi**: scelta dei piatti in una seconda vista dello stesso foglio, ordine con le frecce su e giù, `portion` (con la sua traduzione), `visibility` **precompilata dalla categoria** (con avvisi sull'incrocio, `ADR-108` nota del 2026-10-14), servizi collegati; **almeno un piatto**; ogni piatto mostra il suo stato (Disabilitato, Terminato). Il menù si elimina con la conferma che dichiara il cascade sui giorni speciali. Il campo Categoria, senza categorie, resta vuoto e dice «Nessuna categoria: creane una nella scheda Categorie»; il pulsante «Nuovo menù fisso» resta attivo.
- **Categorie dei menù fissi** (`fixed-menu-categories`): sono contenuti, non tassonomie, e le gestisce il manager nella **scheda «Categorie»** della schermata «Menù fissi»: crea, modifica, disabilita; non elimina. Campi: nome (it/en), visibilità (Sempre, Solo pranzo, Solo cena), disabilitata. L'import non le crea: la revisione dopo l'import parte da qui.
- **Giorni speciali** (`special-days`): elenco in **Prossimi e Passati** (la data di oggi in Europe/Rome), interruttore «Attivo», data con campo nativo (l'App scrive `AAAA-MM-GG`), ambito, **almeno un menù fisso**, messaggio-banner con traduzione; controllo di sovrapposizione **anticipato** nel modulo con il testo del server; date passate ammesse con avviso. Nessuna scrittura di `disponibilita.json`: tutto richiede la ricompilazione.
- **Messaggio globale**: una pagina con un solo campo (`globalMessage`, due lingue, **nessun limite di lunghezza**, debito di verifica nell'uso reale), «Salva modifiche», «Annulla modifiche» e «Togli il messaggio» con conferma. **Non** usare l'`updatedAt` del Global per sapere se il messaggio è aggiornato sul menù pubblico (in prod non cambia con sole modifiche localizzate, osservato 2026-10-13): usare l'`updatedAt` di `disponibilita.json` (6.4), **letto lato server** con lo stesso accesso al bucket della scrittura; la pagina mostra «Menù pubblico aggiornato alle {ora}» e «In pubblicazione…» finché il file non ha il testo salvato; se il file non è leggibile va senza ora. Il menù pubblico rilegge il file circa ogni cinque minuti: gli avvisi dicono «entro pochi minuti».
- **Pulsante «Ricompila il menù pubblico»** (6.5), con una nota su che cosa lo richiede: voci nuove, modifiche ai contenuti, ai servizi, agli orari, alle chiusure e ai giorni speciali; le eliminazioni.
- Un filtro «senza allergeni dichiarati» aiuta la revisione di 6.8; **non è una validazione**.

**Vincoli**:
- Legge e scrive con la Local API **con la sessione dell'utente** (`overrideAccess: false`), così valgono i permessi di 6.2 e della Parte 0.
- Messaggi di errore in italiano; target di tocco adatti al telefono; conferma del salvataggio.
- **Fuori perimetro**: la validazione allergeni/flag (`ADR-108` §10), il frontend pubblico, la traccia e l'avviso in Admin di `po-13`.

**Deviazioni (sottofase 6.6)**:
- **Registro senza utente** (I0a, 2026-10-17): **Ufficiale** — ADR-115 nota 2026-10-14: ogni cancellazione lascia una riga con `user`. **Percepito** — le cancellazioni di cleanup negli script (`overrideAccess: true` senza sessione) non devono inquinare il registro. **Osservato** — `menuContentDeleteAfterDelete` non scrive se `req.user` è assente; le prove con utente autenticato coprono il caso operativo.
- **Formati campi e import** (I0b, 2026-10-17; correzione STRADA 1/A59 stesso giorno): **Ufficiale** — modulo `lib/menu/formats.ts`; invecchiamento distillati «5, 7, 10, 12, 14, 15, 16, 18, 21, 24 anni» (A59); `prepAbvPercent` in import accetta suffisso «% vol» dopo «%»; eccezione autorizzata alle sole righe indicate in `docs/design/**` (distillati/spec, D15/A59, ADR-108/112). **Percepito** — report a secco e import senza arrotondamento; validate invariati (forma canonica esatta, rifiutano «30 % vol»). **Osservato** — report a secco `~/vtn-export-2026-10-12`: **0 errori**; wipe dev + `--apply` + secondo `--apply` (0 creati), fingerprint identico alle due letture `COMBINED_SHA256=18cf7298ce1a0daf5d17e7b8739b9dd19e067630cbbbdf198b1e8b3195b5f5e5` (nuovo riferimento post-normalizzazione distillati: grado senza «% vol», età 14/15/16/21); diverso da `60861b1e…` (import 6.8 del 2026-10-12 senza quelle normalizzazioni) e da `793f4746…` (baseline post-verify su DB già mutato). L0 + test `formats.test.ts` (26) + `lib/app/*.test.ts` + `pnpm verify:menu-6_2` OK. REST PATCH formati: **NON PROVATO**.
- **Integrazione shell/home** (I1, 2026-10-17): **Ufficiale** — titolo home «Oggi» quando almeno una riga di stato è attiva (integrazione §3). **Percepito** — «attiva» = riga prevista per l’utente (`canAccessSection(user, 'menu')`), indipendente dall’esito della lettura; titolo non attende il dato. **Osservato** — `hasAnyHomeStatusRow` implementato così; in errore di lettura la riga non compare ma il titolo resta «Oggi» per chi vede il Menù. `buildAppBreadcrumb` e voce attiva in `navRouteMatch.ts` (re-export da `breadcrumb.ts`).
- **Catalogo condiviso Vini, Distillati, Bevande** (I3, 2026-10-18): **Ufficiale** — elenchi parametrizzati in `components/app/menu/catalog/` e `lib/app/menu/catalog/catalogActions.ts`; tre schermate con copy/config/modulo/azioni dedicate; nav con Piatti, Vini, Bevande, Distillati abilitati. **Percepito** — ricerca vini con `or` su nome e cantina (fallback due query); distillati senza `volume` in scrittura App; bevande senza allergeni; paesi `enabled` filtrati in query. **Osservato** — L1 `locale-prod` livello 1 su `vini,distillati,bevande`: 0 FALLITO menu; bulk 101 voci e confronto visivo **NON PROVATO** (debito passo V); `pnpm lint` resta con errori `react-hooks/set-state-in-effect` anche su Piatti/Vini (preesistente stesso pattern elenco).
- **Chiusura verify (I6, passo 26 bis, 2026-10-20)**: **Ufficiale** — tabella §9 per voce (`docs/design/verifica/esiti/2026-10-20-I6/checklist-9.md`), verify 6.1–6.4 rieseguiti. **Percepito** — dev :3000 con trace/mirror 6_4. **Osservato** — `verify:menu-6_1` OK; `verify:menu-6_2` **FALLITO** (REST `fallback-locale=none` su `description`, causa non determinata); `verify:menu-6_3` OK; `verify:menu-6_4` **FALLITO** (`dishes` 9→44, precondizione dimostrata dal log); `final-proofs` NON PROVATO (ambiente: dev avviato con le variabili di 6_4; standalone assente); L1 lanciatore non rieseguito; e2e **10 OK / 10 NON PROVATO** (`2026-10-20-I6-L1b`).
- **Giorni speciali e Messaggio globale** (I5, 2026-10-20): **Ufficiale** — due schermate `/app/menu/special-days` e `/app/menu/message`; voci nav accese; helper in `lib/menu/specialDays/` e `lib/menu/globalMessage/`; lettura pubblicazione via `resolveAvailabilityStorage` + `readCurrentObject` senza toccare `lib/menu/availability/**`; caselle menù fissi duplicate in `components/app/special-days/` (nessuna modifica a `fixed-menus/**`); simulazione ritardo lettura `APP_MENU_DEV_SIMULATE_PUBLISH_DELAY_MS` solo lato lettura in `lib/app/globalMessage/devPublishReadDelay.ts`. **Percepito** — polling «In pubblicazione…» solo dopo «Salva modifiche» (3 s / 60 s poi 15 s, sospeso con `document.hidden`); «Togli» senza polling; confronto file sul testo effettivo (it, altrimenti en). **Osservato** — L0: `typecheck` e `lint` 0 errori, `ui:check` ok (2 eccezioni dichiarate), unitari `lib/**/*.test.ts` **103/103**, `verify-lib-app-8_2` OK, NO-OVERRIDE OK; L1 `navigazione` (`controlli-6.6.json`) e `shell` (`controlli-8.2.json`) senza FALLITO sulle righe di quelle schermate (esiti `docs/design/verifica/esiti/2026-10-19-locale-prod/`); L1 `giorni-speciali,messaggio-globale` **NON PROVATO** (controlli non nel lanciatore, V6); prova manuale `MENU_AVAILABILITY_IN_MEMORY=1` con ora dopo salvataggio **NON PROVATO** in questa sessione (da ripetere in dev); confine oggi/ieri coperto da `splitByRomeToday.test.ts`.

**Checklist di chiusura sottofase**:
- [x] Parte 0: permessi di cancellazione applicati; matrici `verify-menu-6_2` e `verify-menu-6_3` aggiornate; riga di registro per ogni cancellazione (con utente); le categorie dei menù fissi non sono cancellabili dal manager.
- [x] Prova per ruolo: il manager crea, modifica, disabilita ed elimina le sette collection; non elimina le categorie dei menù fissi né le tassonomie e non le crea; l'admin pure; un utente senza ruolo è rifiutato. Chiusa con residuo accettato (2026-11-18): coperti verify-menu-6_2 e verify-menu-6_3 (matrici 7 profili × 7 collection, update e delete; il manager non elimina le categorie dei menù fissi né le tassonomie), i flussi L2 di eliminazione e D9b (admin e manager su Cloud Run). Residui accettati: l'utente senza ruolo non è provabile in produzione (non esiste; coperto da verify:menu-6_1 in sviluppo); nessuna prova unica «admin × sette collection dall'App»; visibilità delle voci del Menù in Admin da browser non provata.
- [x] «Terminato» e «disabilita» da telefono: il file di disponibilità cambia entro pochi secondi; «terminato» scade all'apertura indicata. **Provato in produzione il 2026-12-13** (telefono, utente manager di prova): file riscritto in pochi secondi dal tocco; per 30–45 secondi le letture alternano versione nuova e precedente per la cache pubblica di 60 secondi (`max-age=60`, ADR-112, già osservata in `docs/operativo/gcp-menu-scheduler.md`), poi stabile; per i clienti è irrilevante (polling di 5 minuti). Reset di «terminato» su un piatto reale (Banh xeo crepe con tofu) al confine del pranzo: file `available` alle 12:30:38.
- [x] Un piatto in un menù fisso non si elimina (messaggio con l'elenco dei menù); un servizio e un menù fisso eliminati spariscono dai collegamenti (cascade). Chiusa (2026-11-18): verify-menu-6_2 (blocco del piatto in menù fisso), L2 piatti-elimina-bloccato e -concorrenza (V3), cascade di servizi e menù fissi (V4 bis, V6c, V6f), verify-menu-6_3 (cascade dei giorni speciali). Riserva minore: il registro della cancellazione dei piatti non è provato in alcuni giri locali.
- [ ] Un menu fisso composto con `portion`, ordine e `visibility`; i due menu con «2 Nem» (revisione di 6.8) usano il piatto base; le due categorie create nella scheda «Categorie».
- [x] Menu a tendina di Paesi e regioni filtrati nella query; cascata del vino; filtro per origine. Chiusa con residuo accettato (2026-11-18): vini-origine-cascata e vini-origine-opzioni-query OK (VC4 e locale-prod, 2026-10-18); tassonomie in query OK. Residui: il filtro per origine dell'elenco è coperto dai flussi vini L2 ma senza un controllo dedicato; i cataloghi distillati e bevande hanno giri in parte non provati.
- [x] Formati dei vini (`year`, `volume`, `abv`), dei distillati (`abv`, `aging`) e delle bevande (`volume`, `abv`): `validate` (REST e Admin comprese) e prova che un valore non canonico già salvato non impedisca di disabilitare la voce. Chiusa con residuo accettato (2026-11-18): validate sul server e disabilitazione di una voce con valore non canonico già salvato provati in sviluppo (I0b, verify-menu-6_2; Local API, unico percorso del manager); import in produzione con valori conformi. Residui accettati: PATCH REST dei formati e validate nel pannello Admin non provati (il manager non accede all'Admin, D9b); vini-formati-ui non stabilmente OK nel lanciatore L2; la disabilitazione con formato non canonico è provata esplicitamente solo sui vini.
- [x] A chiusura: esecuzione dell'import di produzione di 6.8 (senza backup su richiesta, vedi 6.8): fatta il 2026-10-22.
- [ ] Inizio della revisione a mano (da fare a cura del ristorante): i menù fissi da ricomporre (l'import non li importa, ADR-108), le descrizioni dei vini «Chablis cuvée Hélène» e «Cremant De Loire Blanc», il refuso «Specialità vegeteriane» e i 9 piatti senza allergeni dichiarati nello snapshot.
- [x] CHANGELOG (voce riepilogo I6 sottofase 6.6 in `[Unreleased]`).

---

## 6.9 — Scaffold del frontend del menù (banco di prova dei punti di contatto)

**Stato**: ✅ (2026-11-16; accettata a T2 da Mirko; riscontro di coerenza del pianificatore eseguito il 2026-11-16 sul commit 0f6eb01: fonti madri coerenti con la revisione d1caa29f6b9aee13b1b8e524764360cab42547da, la release a5ce424c417a4228 e l'artefatto 7fc75c8e9fac248b66d813238f5c3810bf1634b383d29c2d71985cdd5459fb29)

**Repository e progetto Firebase**: GitHub **`mirkomante/vma-vd-menu`**, ramo `main`. Progetto GCP/Firebase distinto **`vma-vd-menu`** (nome «VMA VD Menu», numero `377564584342`, piano Spark, fatturazione disabilitata). URL Hosting: `https://vma-vd-menu.web.app` e `https://vma-vd-menu.firebaseapp.com` (radice → 302 su `/it/`; diagnostiche `/it/test/` e `/en/test/`). Revisione tecnica accettata nel repo menù: `d1caa29f6b9aee13b1b8e524764360cab42547da` (tag di riferimento evidenze `m-02-t2` = `b132d82a6c608583a41355c45020eb5e61e05ce5`). Release Hosting finale `a5ce424c417a4228` (release Firebase `1794856979179000`, `2026-11-16T19:22:59.179Z`). Artefatto: build UTC `2026-11-16T19:15:59.436Z`, Next build ID `lkMgCqCBEXpfBoZAnwqvu`, 36 file, SHA-256 aggregato `7fc75c8e9fac248b66d813238f5c3810bf1634b383d29c2d71985cdd5459fb29`; fotografia CMS in build: 44 piatti IT e 44 EN (3 disabilitati inclusi). Evidenze strutturate nel repo menù al tag `m-02-t2`.

**Dipende da**: 6.0 (bucket e CORS, `arco-53`), 6.2 (contratto e nomi congelati, `arco-51`) e 6.4 (file di disponibilità, `arco-52`). Non dipende dalla 6.6. Lavoro in parte dell'**umano** (progetto Firebase, accesso della CLI, CORS sul bucket `vma-vd`) e in parte nel **repository separato**, non in questo.

**Obiettivo**: un'applicazione Next/React minima, con le stesse caratteristiche tecniche del frontend finale, pubblicata sul Firebase nuovo, con una sola pagina di prova che mostra con messaggi «OK» o «KO» se i punti di contatto con questo CMS funzionano. È la base del frontend vero (6.7, fuori perimetro) e il banco su cui la 6.5 prova il rebuild.

**Riferimenti**: `ADR-112` §§1, 3, 5 e 6 (con la nota del 2026-10-12), `ADR-105` (nota del 2026-10-12), 6.0, 6.4, 6.5.

**Scelte fissate (2026-10-12)**:
- **Repository nuovo, da zero** (non dal prototipo `vtn-menu-ristorante-next`), fuori da questo repository; nome: `mirkomante/vma-vd-menu`. GitHub resta solo hosting dei sorgenti.
- **Next.js con export statico** (`output: 'export'`) su **Firebase Hosting**; ultime versioni stabili di Node (LTS) e di pnpm, **verificate all'esecuzione** e fissate in `package.json` (`engines`, `packageManager`) e nell'immagine dello step di build.
- **Italiano e inglese come pagine statiche distinte** (`/it/…`, `/en/…`) fin dall'inizio, anche se la prima release avrà contenuti solo in italiano. L'integrazione i18n di Next non si applica all'export statico (da verificare sulla guida della versione scelta): si usa un segmento `[locale]` con `generateStaticParams`. La radice reindirizza a `/it/` con una regola di `firebase.json`. Le pagine `/en/` non si collegano finché mancano i contenuti inglesi.
- **Variabili d'ambiente** invariate (`ADR-112` §6): `MENU_CMS_URL` (letta a build-time) e `NEXT_PUBLIC_MENU_AVAILABILITY_URL` (incorporata nel JavaScript alla build: cambiarla richiede un rebuild).
- **Build e deploy su Cloud Build**, mai GitHub Actions: un solo `cloudbuild.yaml` e due trigger (manuale e al push su `main`). In 6.9 si scrive il file e si fa un deploy manuale da locale; i trigger si creano in 6.5.

**Pagina di prova** (proposta: `/it/test/` e `/en/test/`; le pagine vere si decidono in 6.7). Ogni controllo mostra OK o KO e, se KO, il motivo:

| Controllo | Quando | OK se |
|---|---|---|
| Ora della build | build | la pagina mostra l'istante di generazione (serve a 6.5 per vedere che un rebuild è avvenuto) |
| Lettura del CMS in italiano | build | `locale=it`, `limit=100`: numero dei piatti e nome del primo |
| Lettura del CMS in inglese | build | come sopra con `locale=en` (con il ripiego sull'italiano dove manca la traduzione) |
| Lettura di `disponibilita.json` | browser | file raggiungibile (CORS e rete), `schemaVersion` 1, `updatedAt` e stato di un piatto visibili; rilegge ogni 30 secondi in prova invece che ogni 5 minuti. Per il messaggio globale usare `globalMessage` e l'`updatedAt` **del file**, non l'`updatedAt` del Global `menu-general` (osservato 2026-10-13: non cambia con sole modifiche localizzate) |

- Se la richiesta al CMS **fallisce** (rete, errore HTTP) la **build fallisce**: il sito resta alla versione precedente, come deve fare anche il frontend vero (meglio il sito di prima di un menù vuoto). Se risponde ma i dati mancano (nessun piatto, nessuna traduzione) il controllo mostra KO.
- Il controllo del file mostra un messaggio esplicito per ogni causa distinguibile (CORS, rete, schema non riconosciuto).

**Contenuto del repository** (proposta): `package.json`, configurazione di Next, `firebase.json` (cartella `out`, reindirizzamento della radice, intestazioni) e `.firebaserc`, `cloudbuild.yaml`, `AGENTS.md`/`CLAUDE.md` propri con le regole Cursor del catalogo pertinenti (da scegliere all'esecuzione) e un README con variabili e comandi.

**Parti dell'umano**: creare il repository su GitHub; creare il progetto Firebase del menù (console, Hosting attivo); accesso della CLI e primo `firebase deploy` da locale; impostare il CORS del bucket (6.0) con gli indirizzi del progetto.

**Decisioni da prendere all'inizio di 6.9**:
1. Nome del repository e ID del progetto Firebase (progetto GCP nuovo o `vma-vd`: `po-07`).
2. **Dati per la prova**: il CMS di produzione potrebbe non avere ancora piatti (l'import di produzione di 6.8 si esegue alla chiusura della 6.6, prima della 6.9, e risolve il punto). Se la 6.9 si anticipa prima della 6.6, serve almeno un piatto creato a mano. La build locale legge il CMS di produzione, perché lo sviluppo locale non è raggiungibile da Cloud Build.

**Fuori perimetro**: pagine del menù, design, sezioni (`ADR-112` §2), banner di stato (`isOpen`, `activeSlot`, `isHoliday`), traduzioni inglesi dei contenuti, dominio definitivo.

**Verifiche tecniche**: build locale riuscita con `out/` che contiene `/it/` e `/en/`; reindirizzamento della radice a `/it/`; `firebase deploy` da locale riuscito; i quattro controlli OK sul sito pubblicato; un KO provocato apposta (URL del file sbagliato, o CORS senza l'origine) per verificare che si veda; build che fallisce con un URL del CMS sbagliato, e sito precedente intatto.

**Scostamenti e limiti conservati** (non bloccano la chiusura documentale di 6.9; la 6.5 resta distinta):
1. **Node 26.11.1** nel repo menù, non l'ultima patch LTS osservata a T1 (26.13.1): non aggiornare per chiudere i documenti.
2. **CORS** applicato con due `responseHeader` (`Cache-Control`, `Content-Type`), diverso dal «comando pronto» in `gcp-menu-scheduler.md` (un solo header).
3. Diagnostica tecnica in **italiano anche su `/en/test/`**; contenuti EN possibilmente con ripiego italiano; testo pagina con riferimento storico a M-01/M-02.
4. Deploy manuale riuscito **non** è collaudo dei due trigger Cloud Build né dell'IAM incrociato: `cloudbuild.yaml` predisposto e revisionato, **nessuna esecuzione Cloud Build**; AC-08 non verificato.
5. Nessun dominio definitivo, nessun design del menù; ogni deploy resta manuale finché la 6.5 non è autorizzata.
6. Frontend coordinato col Metodo v3 (repo menù: metodo 0.2.4, base Next/React 0.2.2); attività VMA_VD residue col metodo precedente.

**Versioni fissate nel repo menù**: Node 26.11.1, pnpm 12.21.0, Next 16.4.3, React 19.3.1, Corepack 0.34.6 in Cloud Build; immagine Firebase CLI 15.20.0 al digest `us-docker.pkg.dev/firebase-cli/us/firebase@sha256:753a34741da8ab98d3844912e1316868e7b9276e6850308f8c9dfe51b0245f37`.

**Checklist di chiusura sottofase**:
- [x] Repository creato; nome e ID del progetto Firebase riportati qui, in `ADR-105` (nota) e in `piano.yaml`.
- [x] Versioni di Node e di pnpm verificate e fissate (limite 1: Node 26.11.1).
- [x] Build statica con `/it/` e `/en/`; reindirizzamento della radice.
- [x] `cloudbuild.yaml` scritto (non ancora eseguito da un trigger; limite 4).
- [x] Deploy manuale riuscito sul Firebase del menù (release `a5ce424c417a4228`; KO pubblico temporaneo `7d5085a8bfecf1e9` e ripristino dell'esatto artefatto buono).
- [x] I quattro controlli OK sul sito pubblicato (IT/EN e entrambi i domini); KO verificato; build fallita con CMS irraggiungibile senza deploy e sito invariato; lint, tipi, 29 test unitari e build reale superati nel repo menù.
- [x] CORS del bucket impostato il 2026-11-16 da Mirko con origini `web.app` e `firebaseapp.com` del progetto (limite 2).
- [x] README del nuovo repository con variabili e comandi; nessun segreto.
- [x] CHANGELOG di questo repository (chiusura della sottofase).

---

## 6.5 — Rebuild manuale del menù (Cloud Build)

**Stato**: ✅ chiusa (2026-11-17). Operativa: `docs/operativo/menu-rebuild-cloud-build.md`.

**Dipende da**: 6.4 (`arco-18`), 6.0, 6.6 (il pulsante sta nella sezione Menù) e 6.9 (repository e progetto Firebase su cui si prova la Parte B, `arco-54`).

**Obiettivo**: il pulsante «Ricompila il menù pubblico» nell'App, che avvia una build dell'app del menù e la pubblica su Firebase Hosting. È lo strumento di pubblicazione di tutto ciò che non passa dal file di disponibilità.

**Riferimenti**: `ADR-105` (meccanismo di rebuild verificato e note di chiarimento), `ADR-112` §5, 6.9 (scaffold e `cloudbuild.yaml`), `riepilogo-sessione-bucket-d.md` §2.

**Meccanismo**: trigger Cloud Build **manuale** nel progetto GCP `vma-vd`, collegato al repository del **progetto menù** (creato in 6.9; non il prototipo); un endpoint custom di Payload invoca l'API `triggers.run`; lo step di build usa l'immagine `us-docker.pkg.dev/firebase-cli/us/firebase` ed esegue `firebase deploy --project <ID> --only hosting`. Feedback «avviata» con l'id della build nel registro attività (`systemAction`, `ADR-115`); la conferma dell'esito (Pub/Sub sul cambio di stato) **non è in questa sottofase**.

**Due trigger, un solo `cloudbuild.yaml`** (decisione del 2026-10-12, nota di chiarimento ad `ADR-105`; il file lo scrive la 6.9, i trigger li crea questa sottofase). Il file installa con pnpm, esegue `next build` (che legge il CMS) e poi `firebase deploy`.
- **Manuale**: lo avvia il pulsante (`triggers.run`). Serve ai cambi di contenuto (voci nuove, modifiche ai contenuti, ai servizi, agli orari, alle chiusure e ai giorni speciali), che non passano da git.
- **Al push su `main`** del repository del menù (integrazione nativa Cloud Build↔GitHub; nessuna GitHub Actions): serve ai cambi di codice del frontend. Avvia un deploy sul progetto Firebase del menù; finché il frontend vero non c'è, è il progetto di prova.
- Entrambi passano `MENU_CMS_URL` e `NEXT_PUBLIC_MENU_AVAILABILITY_URL` come variabili di sostituzione (URL pubblici, non segreti). Se la lettura del CMS fallisce la build fallisce e il sito resta alla versione precedente.
- I contenuti del CMS non avviano mai una build in automatico (nessun hook `afterChange`, `ADR-105`).

**Parte A — nel CMS** (eseguibile con uno step di prova che non fa deploy):
- Endpoint, ruolo `appRole: manager` o admin (`canAccessSection(user, 'menu')`); un secondo avvio ravvicinato viene ignorato con un messaggio.
- Pulsante nella sezione Menù (6.6) con conferma: spiega che la pubblicazione richiede alcuni minuti.
- IAM: al runtime SA `roles/cloudbuild.builds.editor`; `roles/iam.serviceAccountUser` sul service account della build, che è **dedicato** (proposta: `vma-vd-menu-build@vma-vd.iam.gserviceaccount.com`), per minimo privilegio.
- Prova con un trigger manuale separato, con configurazione inline che stampa un messaggio e non fa deploy: verifica endpoint, permessi, avvio e id nel registro attività.

**Parte B — con il Firebase nuovo** (`po-07`): si prova tutto sul progetto Firebase del menù con lo **scaffold di 6.9** (repository separato, già pubblicato con un deploy manuale da locale). La pagina di prova e i suoi controlli sono specificati in 6.9; qui si collaudano i due trigger:
- Creazione dei due trigger (manuale e al push su `main`) sul repository del menù, con lo stesso `cloudbuild.yaml`.
- Permessi del service account della build sul progetto Firebase, **scritti per il caso incrociato** (build in `vma-vd`, deploy su un altro progetto): `roles/firebasehosting.admin` e quanto richiede la guida ufficiale «Deploy to Firebase» di Cloud Build. **Da verificare nella prova.**

**Sequenza di prova**: (1) pulsante → build avviata, id nel registro; (2) la pagina cambia l'ora; (3) rinomina un piatto → rebuild → il nome compare; (4) «terminato» su un piatto → entro circa un minuto il browser mostra il nuovo stato, senza rebuild; (5) messaggio globale modificato → compare; (6) push su `main` del repository del menù → build avviata dal secondo trigger e ora della pagina cambiata.

**Documentazione**: nuovo `docs/operativo/menu-rebuild-cloud-build.md` (trigger, service account, ruoli, regione del trigger, comandi). Nessun segreto.

**Checklist di chiusura sottofase**:
- [x] Parte A: pulsante, endpoint e permessi; build di prova avviata dal CMS (V1: build `2884fee5-…` e debounce; poi variabile sul trigger manuale). Scostamento (2): registro `systemAction` **senza utente** (`ADR-115`).
- [x] Parte B: deploy da trigger riuscito sul Firebase del menù con lo scaffold di 6.9; **entrambi** i trigger (manuale `c0f365e8-…` e al push `33b71a43-…`) creati; prove `269521ec-…`, `3adacb92-…`, `0ab3262e-…`. Scostamenti: (1) variabili di sostituzione nel `cloudbuild.yaml`, non sui trigger; (4) `options.logging` nel repo menù (`17edc31`); (5) API `firebase.googleapis.com` e `firebasehosting.googleapis.com` abilitate in `vma-vd`; (6) collaudo V2 ridotto a due controlli (pulsante e push), non la sequenza originale di sei passaggi.
- [x] Parte B — `piatti-disabilitato-ovunque`: **provato in produzione il 2026-12-13** sull'anteprima del frontend `vma-vd-menu` (non sullo scaffold): disabilitato «Nem vegetariani», il piatto sparisce dalla carta e sparisce l'**intero** «Menù Cielo Vegetariano» che lo contiene (regola del frontend approvata con M-04: un menù fisso incompleto non si mostra); riabilitato, file di nuovo `available`. I punti 3–6 della scheda V2 non sono stati rieseguiti come sequenza: la prova sul frontend reale li sostituisce.
- [x] Un utente senza ruolo non può invocare l'endpoint: coperto da `pnpm verify:menu-6_5` caso (b); POST senza sessione in produzione → 401.
- [x] Avvio del rebuild registrato in `activity-log` come `systemAction`, con l'id della build in `detail` (`ADR-115`); es. `rebuild-started: 2884fee5-…` senza utente. Scostamento (3): conferma fine build (Pub/Sub) **fuori** dalla 6.5.
- [x] `docs/operativo/menu-rebuild-cloud-build.md` scritto.
- [x] Nome del repository del progetto menù e ID del progetto Firebase riportati in `ADR-105` (note 2026-11-16 e 2026-11-17) e in `piano.yaml` (6.9 / `po-07`). Scostamento (8): corpo `triggers.run` con `source` corretto in I1 (errore del pianificatore sul corpo regionale).
- [x] CHANGELOG (passi I1, I2, I3 documentale).

---

## 6.7 — Frontend pubblico del menù (fuori perimetro)

**Stato**: ➖ fuori perimetro (confermato il 2026-10-03; dal 2026-10-12 lo scaffold di prova è in 6.9)

Pagine reali del menù, design, sezioni (`ADR-112` §2), banner di stato e traduzioni sono sviluppati in un altro progetto (app Firebase del menù). Questo piano fornisce **le letture REST e `disponibilita.json` secondo `ADR-112`**, il pulsante di rebuild, i dati importati e, con la 6.9, lo scaffold tecnico (repository, build statica, deploy, due lingue) su cui quel frontend si costruirà. Lo scaffold contiene solo la pagina di prova: **non è** il frontend.

---

## 6.10 — Rifiniture del backoffice «Menù» su telefono

**Stato**: ✅ fatto e accettato il 2026-12-13. Eseguita con Codex in Orca secondo `esecuzione-6.10-rifiniture-mobile-menu.md`: T2 concluso con fast-forward, push e `online:smoke` 7/7 OK; T3 concluso con prova di Mirko su iPhone («tutto OK»). Il sottotitolo lungo dei Giorni speciali resta un rilievo A per un incarico successivo; V2 e i C1/C2 non provati automaticamente sono accettati con la copertura della prova umana.

**Dipende da**: 6.6 (schermate esistenti). Indipendente da 6.5 e 8.6. Nessuna migrazione, nessuna nuova dipendenza, nessuna variabile d'ambiente.

**Obiettivo**: tre rifiniture chieste da Mirko il 2026-12-13 per l'uso da telefono del backoffice del menù.

### Specifica

**R1 e R2 — Righe essenziali, modifica dal nome, «Elimina» nel foglio.** La fonte unica è `docs/design/decisioni-layout-app.md` **D16**, che emenda D13 sotto 768 px e D14 nel solo punto da cui si elimina. Qui non si ripete.
- *Oggi* (dal codice, 2026-12-13): sotto 768 px i piatti hanno interruttore «Terminato», matita, occhio e cestino (`components/app/dishes/dish-row-card.tsx` con `components/app/menu/menu-content-row-actions.tsx`). Vini, Distillati, Bevande, Servizi e Menù fissi hanno interruttore «Disponibile», matita e cestino (`components/app/menu/catalog/catalog-type-group.tsx`). Giorni speciali hanno interruttore «Attivo», matita e cestino (`components/app/special-days/special-days-page.tsx`). Le categorie dei menù fissi hanno interruttore «Attiva» e matita (`components/app/fixed-menus/fixed-menu-categories-page.tsx`). Nessun foglio di modifica ha «Elimina».
- *Desiderato*: D16. Su telefono resta l'interruttore, più l'occhio nei piatti; la zona del nome apre il foglio; «Elimina» sta nel foglio di modifica su tutti i dispositivi. Da 768 px in su le righe non cambiano.

**R3 — Nessun valore interno nei filtri.**
- *Oggi*, segnalato da Mirko: in Vini › Filtri, scegliendo «Tutti i paesi» il campo mostra «\_\_all\_\_». Dal codice, non provato a runtime, il difetto riguarda i campi a scelta dei filtri di **Vini** (Tipologia, Paese, Regione, Denominazione), **Distillati** e **Bevande** (Tipologia, Paese). Questi campi passano `value={… || undefined}` al `Select` di Base UI, mentre la voce «Tutti…» ha valore `__all__`. Per i campi la cui mappa `items` non ha la chiave `__all__` (Paese, Regione e Denominazione ovunque, Tipologia nei vini) il campo mostra il valore grezzo. Piatti usa un valore `all` controllato e presente in `items`, e non ha il difetto. Servizi, Menù fissi e Giorni speciali non hanno filtri a scelta.
- *Desiderato*: in tutti i filtri del Menù, ogni campo a scelta mostra sempre un testo dell'interfaccia: la voce scelta oppure la sua voce «Tutti…»/«Tutte…» di `lib/menu/*/copy.ts` (testi invariati, già nelle specifiche). Questo vale all'apertura, dopo la scelta, dopo «Applica» e alla riapertura, dopo «Azzera». «Tutti…» non crea etichette di filtro né condizioni nella richiesta. Come ottenerlo è una scelta tecnica dell'esecuzione. Lo schema già usato dai Piatti è quello suggerito, purché tutte le liste restino coerenti.

### Confini

- **Dentro**: gli elenchi e i fogli di modifica di Piatti, Vini, Distillati, Bevande, Servizi, Menù fissi (con Categorie) e Giorni speciali; i fogli filtri di Vini, Distillati, Bevande e Piatti; i test e2e e i controlli toccati; documenti di stato e CHANGELOG.
- **Fuori**: righe da 768 px in su; modulo di modifica oltre al pulsante «Elimina»; testi esistenti; Admin; menù pubblico e `disponibilita.json`; Home, Orari, Prenotazioni; schema, dati, permessi, registro; dipendenze; `components/ui/**` (se serve modificarli è un trigger di L2 e del registro D6: fermarsi e chiedere); i campi a scelta dei **moduli** (un difetto simile trovato lì si segnala come rilievo, non si corregge).
- **Ruoli**: invariati. Il pulsante «Elimina» del foglio compare a chi oggi vede il cestino di quella voce, cioè admin, super-admin e manager App per i sette tipi di D14 (`ADR-113`, emendamento del 2026-10-14). Mai per le categorie dei menù fissi.
- **Dati e permessi**: nessun effetto. Le cancellazioni usano le stesse azioni server di oggi, con sessione dell'utente (`overrideAccess: false`), lo stesso controllo preventivo del piatto in uso e lo stesso registro (`ADR-115`).

### Accessibilità e dispositivi

Telefono 390 px (con tocco simulato) e notebook 1280 px, tema chiaro e una prova in scuro. Aree di tocco di almeno 44 px (D6), compreso il pulsante del nome. Nessun elemento interattivo annidato, focus visibile, testi e nomi accessibili in italiano (T1). Il pulsante del nome precede i controlli di riga nell'ordine di tabulazione. Nessuno scorrimento orizzontale a 390 px.

### Criteri di accettazione e prove

La fonte dei controlli è `docs/design/verifica/controlli-6.6.json` (aggiornato il 2026-12-13): i sette `*-righe-azioni` riscritti, i nuovi `piatti-elimina-dal-foglio`, `vini-elimina-dal-foglio`, `menu-fissi-elimina-dal-foglio`, `giorni-speciali-elimina-dal-foglio`, `piatti-filtri-tutti`, `vini-filtri-tutti`, `distillati-filtri-tutti`, `bevande-filtri-tutti`, e la `regola_d16` per i passi dei controlli già esistenti. Le prove obbligatorie e il loro ordine sono nel mandato (`esecuzione-6.10-rifiniture-mobile-menu.md` §3).

**Checklist di chiusura sottofase**:
- [x] R1/R2 su telefono: righe come la tabella di D16 nelle sette liste; nome che apre il foglio; «Elimina» nel foglio con conferma, cascade, blocco del piatto in uso e registro invariati (controlli `*-righe-azioni`, `*-elimina-dal-foglio`). V2 non provato automaticamente è accettato con la prova umana T3.
- [x] Da 768 px in su righe invariate, «Elimina» anche nel foglio.
- [x] R3: nessun valore interno visibile nei filtri di Vini, Distillati e Bevande; Piatti senza regressioni (`*-filtri-tutti`).
- [x] L0 eseguito; nucleo di L1 delle sette schermate **eseguito in parte** con i test aggiornati secondo la `regola_d16` (riga corretta il 2026-12-13): i controlli rimasti NON PROVATO (C1/C2 negli stati dei moduli, `giorni-speciali-elimina-dal-foglio`) sono accettati da Mirko con la prova umana T3 su iPhone.
- [x] Screenshot per la valutazione (mandato §3) e consegna secondo il mandato §6.
- [x] OK di Mirko al push, merge in avanti su `main`, push e `pnpm online:smoke` 7/7 OK (T2).
- [x] Prova su iPhone vero (L3) e accettazione di Mirko registrata (T3, 2026-12-13: «tutto OK»).
- [x] CHANGELOG.

---

## 6.11 — Rifiniture dell'Area App: posizione, aperture, sessione, nome cliccabile, filtri dei vini

**Stato**: ✅ fatto e accettato il 2026-12-13. In produzione con `152e9f2`; il difetto dei fogli dei Piatti emerso nella prova su iPhone è stato corretto nella 6.12, accettata insieme («ok tutto», 2026-12-13). Durata della sessione da osservare nell'uso, non bloccante. Eseguita con Codex in Orca secondo `esecuzione-6.11-rifiniture-app.md`.

**Dipende da**: 6.10 (righe e fogli attuali). Nessuna migrazione, nessuna nuova dipendenza, nessuna variabile d'ambiente.

### Specifica

**R1 — Posizione mantenuta dopo un'azione** (segnalato da Mirko su telefono).
- *Oggi*, dal codice: dopo interruttore, occhio, «Salva» o «Elimina» la pagina richiama `reload`, che mette la lista nello stato di caricamento: lo scheletro sostituisce le righe, la pagina si accorcia e il browser torna in cima.
- *Desiderato*: `docs/design/decisioni-layout-app.md` **D17**, secondo punto.

**R2 — Aperture «scattose» di fogli e menu** (segnalato da Mirko su telefono).
- *Oggi*, dal codice: ogni foglio di modifica delle sette liste si apre solo dopo una richiesta al server (`await load…FormAction`). Su Cloud Run il tempo di andata e ritorno, più un eventuale avvio a freddo, è il ritardo percepito. A questo si somma il salto di R1.
- *Desiderato*: D17, terzo punto: il foglio si apre subito. Il menu laterale si apre senza attese di rete; se la misura mostra una causa di codice, si corregge entro i confini.
- *Diagnosi*: misure prima e dopo, tocco → inizio dell'apertura, in locale su build di produzione, telefono emulato con CPU rallentata. Tempi di risposta di `/app/login` sull'indirizzo pubblico, senza sessione, per capire se ci sono avvii a freddo. Se la causa residua è Cloud Run (istanze minime, CPU), il rapporto lo dice e la decisione viene dopo: nessuna modifica a Cloud Run in questo incarico.

**R3 — Sessione dell'App che si rinnova finché la si usa** (decisione di Mirko del 2026-12-13, opzione «a»).
- *Problema*: la sessione dura 2 ore fisse dal login (`tokenExpiration` predefinito di Payload, 7200 s; cookie `payload-token`, `useSessions: false`) e l'App non la rinnova: dopo 2 ore chiede l'accesso anche durante il lavoro. Le build non c'entrano, perché il segreto di firma non cambia. In navigazione privata Safari cancella i cookie alla chiusura della scheda: non è correggibile e non fa parte dell'incarico.
- *Scelta*: mentre l'utente usa l'App (navigazione o interazione, scheda visibile), il client rinnova la sessione con l'endpoint nativo di Payload `POST /api/users/refresh-token`, al massimo una volta ogni 10 minuti. La sessione scade dopo 2 ore senza uso. Alternative scartate da Mirko: durata fissa più lunga, che vale anche per l'Admin e allunga la validità di un cookie rubato; 2 ore lasciate così.
- *Vincoli*: invarianti di `.cursor/rules/auth/01-autenticazione-invarianti.mdc`, flussi di login SSO e locale invariati, Admin invariato, `tokenExpiration` invariato. Un utente disattivato non deve restare dentro grazie al rinnovo: l'App continua a rifiutarlo con `isActiveUser` e `canAccessSection`. Dopo «Esci» il rinnovo non riporta dentro. Nessun dato di sessione in `localStorage`.
- *Dove*: un componente client della shell `(app)` e, se serve, un helper in `lib/app/`. Nessuna modifica a `collections/Users.ts`, a `payload.config.ts` o ai flussi di login.

**R4 — Nome cliccabile su notebook**: D17, primo punto.

**R5 — Segnaposto dei filtri dei vini**: in Vini › Filtri, Regione disabilitata senza paese mostra «Scegli prima il paese», con un paese senza regioni «Nessuna regione per questo paese»; Denominazione disabilitata mostra «Scegli prima la regione». Con il campo abilitato e nessuna scelta resta «Tutte le regioni» / «Tutte le denominazioni», mai il valore interno. Sono i testi di `docs/design/schermate/vini/spec.md` §6 e le costanti già in `lib/menu/wines/copy.ts`; il controllo è `vini-filtri-origine`.

### Confini

- **Dentro**: le sette liste del Menù e i loro fogli (R1, R2, R4); shell `(app)` per il rinnovo della sessione (R3) e per il menu laterale solo se la misura lo richiede (R2); foglio filtri dei vini (R5); test, documenti di stato e CHANGELOG.
- **Fuori**: `components/ui/**`, `collections/Users.ts`, flussi di login e logout, Admin, menù pubblico, Home, Orari, Prenotazioni, schema, dati, permessi, dipendenze, configurazione di Cloud Run; i due rilievi dei Giorni speciali rimandati dalla 6.10 (sottotitolo lungo e «Solo pranzo ·»).
- **Ruoli e permessi**: invariati.

### Criteri di accettazione e prove

Le prove sono divise per rischio nel mandato (`esecuzione-6.11-rifiniture-app.md` §3). Sintesi: obbligatorie e automatiche per la sessione (R3); mirate per R1, R4 e R5 su due schermate rappresentative; R2 solo misure nel rapporto; giro breve di Mirko su iPhone dopo il push.

**Checklist di chiusura sottofase**:
- [x] R1: posizione mantenuta dopo un'azione (prova automatica su Piatti e Vini a 390 px OK; iPhone OK).
- [x] R2: fogli aperti subito con stato di caricamento (codice e screenshot; test automatico interrotto per errore del test, coperto dalla prova su iPhone); tempi dell'indirizzo pubblico nel rapporto, misure locali prima e dopo non eseguite.
- [x] R3: rinnovo durante l'uso, nessun rinnovo senza uso, utente disattivato rifiutato, «Esci» definitivo (prova automatica OK nella 6.12 con l'attesa 401/403).
- [x] R4: clic sul nome apre il foglio a 1280 px (Piatti e Vini).
- [x] R5: `vini-filtri-origine` OK.
- [x] L0 e build; consegna secondo il mandato.
- [x] OK di Mirko al push, push e `pnpm online:smoke` OK (T2).
- [x] Giro su iPhone e accettazione di Mirko (T3, insieme alla 6.12).
- [x] CHANGELOG.

---

## 6.12 — Correzione dei moduli del Menù: valori dei piatti, «Salva» durante il caricamento, nome su più righe

**Stato**: ✅ fatto e accettato il 2026-12-13. Eseguita con Codex in Orca secondo `esecuzione-6.12-correzioni-moduli.md`; push di `900af78` con l'OK di Mirko; prova su iPhone «ok tutto».

**Dipende da**: 6.11 (fogli che si aprono subito). Nessuna migrazione, nessuna nuova dipendenza, nessuna variabile d'ambiente.

### Specifica

**C1 — I fogli dei Piatti mostrano i valori del piatto** (difetto trovato da Mirko su iPhone, in produzione dalla 6.11).
- *Oggi*, dal codice: con la 6.11 il foglio si apre subito con valori vuoti; il modulo (`DishFormSheet`) legge `initialValues` una sola volta alla creazione e la sua chiave (`dishes-page.tsx`, `key={`${formMode}-${editDishId}`}`) non cambia quando i dati arrivano, quindi resta vuoto. Le altre sei liste ricreano il modulo all'arrivo dei dati (`setFormSessionKey`). **Rischio dati**: compilando i campi obbligatori e salvando, descrizione, traduzione, allergeni e caratteristiche verrebbero sovrascritti con valori vuoti.
- *Desiderato*: all'arrivo dei dati il modulo dei piatti mostra i valori attuali, come gli altri. Nessun salvataggio può partire da un modulo non ancora caricato.

**C2 — «Salva» disattivato durante il caricamento** (rilievo A della 6.11, D17): nei sette fogli «Salva» è disattivato finché i dati non sono arrivati; con errore di caricamento resta disattivato.

**C3 — Campo nome su più righe**: `docs/design/decisioni-layout-app.md` **D18**.

### Confini

- **Dentro**: i sette moduli del Menù e le pagine che li aprono; un componente di composizione in `components/app/form/`; test, documenti di stato e CHANGELOG.
- **Fuori**: `components/ui/**`, schema, dati, permessi, Admin, menù pubblico, sessione (salvo la correzione di un'attesa del test 6.11, vedi mandato), le altre rifiniture rimandate.

### Criteri di accettazione e prove

Nel mandato (`esecuzione-6.12-correzioni-moduli.md` §3), divise per rischio. Cuore della correzione: per ognuna delle sette liste, il foglio aperto su una voce esistente mostra i valori del database; per i Piatti, cambiare solo il prezzo e salvare non tocca gli altri campi.

**Checklist di chiusura sottofase**:
- [x] C1: valori presenti nei fogli; Piatti: salvataggio del solo prezzo senza perdite (codice verificato; prova automatica interrotta per un selettore del test, coperta dalla prova di Mirko su iPhone).
- [x] C2: «Salva» disattivato durante il caricamento.
- [x] C3: nome su più righe nei sette moduli (390, 1280 e WebKit), valore su una riga.
- [x] L0 e build; test della sessione 6.11 rieseguito con l'attesa corretta.
- [x] OK di Mirko al push, push e `pnpm online:smoke` OK (T2).
- [x] Prova su iPhone e accettazione di Mirko (T3, «ok tutto»).
- [x] CHANGELOG.

---

## Variabili d'ambiente introdotte dalla Fase 6

| Variabile | Dove | Uso | Sottofase |
|---|---|---|---|
| `SCHEDULER_SECRET_AVAILABILITY` | Cloud Run (da Secret Manager, `scheduler-secret-availability`) | secret dell'endpoint di reset e riscrittura della disponibilità, chiamato da Cloud Scheduler | 6.0, usata in 6.4 |
| `SCHEDULER_SECRET_ANONYMIZATION` | Cloud Run (da Secret Manager, `scheduler-secret-anonymization`) | secret dell'endpoint di anonimizzazione GDPR, chiamato da Cloud Scheduler | 6.0, usata in 5.3 |
| `MENU_AVAILABILITY_GCS_BUCKET` | Cloud Run | nome del bucket di `disponibilita.json` (prod: `vma-vd-menu-availability`) | 6.4 |
| `MENU_CMS_URL`, `NEXT_PUBLIC_MENU_AVAILABILITY_URL` | repository del menù (non questo repo): ambiente locale e valori predefiniti nel `cloudbuild.yaml` del repository del menù (scostamento 1 della 6.5; non duplicati sui trigger) | `ADR-112` §6; usate dallo scaffold di 6.9. URL pubblici, non segreti; la seconda è incorporata nel JavaScript alla build | 6.9, 6.5 |
| `MENU_REBUILD_TRIGGER_NAME` | Cloud Run | Nome completo della risorsa del trigger Cloud Build manuale avviato dal pulsante (es. `projects/vma-vd/locations/europe-west1/triggers/menu-rebuild-manuale`) | 6.5 |

Un nome per variabile, nessun alias.

## Decisioni prese alla validazione (2026-10-04)

1. **Tipologie di vino e di bevanda**: due tassonomie (`wine-types`, `drink-types`), gestite dall'admin, obbligatorie su vini e bevande, nate vuote e popolate dall'import (terzo emendamento ad `ADR-108`).
2. **Birra**: nessuna collection; è una bevanda con tipologia «Birre», con `abv`, `volume` e `allergens` facoltativi sulle bevande. Sostituisce il §6 di `ADR-108`.
3. **`soloMenuFissi`**: non si porta. Le sole due voci con quel flag nello snapshot sono le varianti «2 Nem», che non si importano (decisione sulle varianti del 2026-09-12, `ADR-108` §4). Se un giorno un piatto fosse solo di un menu fisso, si aggiunge una checkbox con una migrazione.
4. **Global «Generali»**: un solo campo, `globalMessage`.
5. **Nomi**: slug e campi in inglese (come `ADR-112`), con `winery` e `volume`; si congelano alla chiusura di 6.2.

## Decisioni del 2026-10-12 (scaffold del frontend del menù)

1. **Sottofase 6.9**, prima della 6.5: repository separato, creato da zero (non dal prototipo), con le stesse caratteristiche tecniche del frontend finale; fino alla 6.7 ha solo una pagina di prova con controlli OK/KO. Sostituisce l'«app Next minimale usa e getta» della 6.5 Parte B.
2. **Tecnologia**: Next.js con export statico su Firebase Hosting; ultime versioni stabili di Node e di pnpm, verificate all'esecuzione.
3. **Lingue**: italiano e inglese come pagine statiche distinte fin dall'inizio, anche se la prima release ha contenuti solo in italiano.
4. **Variabili d'ambiente**: `MENU_CMS_URL` e `NEXT_PUBLIC_MENU_AVAILABILITY_URL` (`ADR-112` §6), invariate.
5. **Build e deploy**: su Cloud Build, con un solo `cloudbuild.yaml` e **due trigger** (manuale per il pulsante, al push su `main` per il codice). Nessuna GitHub Actions: per Firebase Hosting l'integrazione ufficiale con GitHub passa da una GitHub Action (documentazione ufficiale, consultata il 2026-10-12). Firebase App Hosting non si usa: è un servizio con server (Cloud Run) per il rendering lato server, che a un sito statico non serve. Nota di chiarimento ad `ADR-105`.

## Incoerenze note e punti aperti

- **Valori di tipologia da verificare sullo snapshot** (vino e distillato vengono dalla documentazione del prototipo). «Vietnamite» è una tipologia di bevanda per origine e si sovrappone a «Calde» e «Fredde»: l'import la porta com'è (una tipologia per bevanda); da rivedere con il ristorante dopo l'import.
- **`descrizione` degli allergeni**: `ADR-108` §3 la elenca tra i campi del piatto, ma nel vecchio schema è un campo dell'allergene. Qui è `allergens.description`, facoltativo.
- **Categorie dei menu fissi, giorni speciali e servizi** sono assegnati al manager (come «Menù (CRUD)» di `ADR-108` §9): assunzione, **confermata da Mirko il 2026-10-14**; con la cancellazione fisica del manager su servizi e giorni speciali, e senza cancellazione sulle categorie (`ADR-113`, emendamento del 2026-10-14).
- **`sigla` di `Nazione`** non si porta (non è nel modello di `ADR-108`). Se serve al frontend, si aggiunge prima del congelamento.
- **Allergeni sui vini** (solfiti): non previsti; `ADR-108` li cita solo per i piatti e per le birre. Non si decide qui.
- **Non verificati**: contenuto dello snapshot; permessi minimi esatti su GCS e Firebase (verifica nelle prove di 6.0 e 6.5); regione del trigger Cloud Build; listino di Cloud Scheduler; comportamento di `admin.hidden` per ruolo a runtime.
- **Nome del repository del menù e ID del progetto Firebase**: risolti in 6.9 (2026-11-16): `mirkomante/vma-vd-menu`, progetto `vma-vd-menu` (progetto GCP distinto da `vma-vd`, `po-07`).
- **Dati per la pagina di prova (6.9)**: risolto dalla sequenza di 6.8 (2026-10-12): l'import di produzione precede la 6.9. Se la 6.9 si anticipa prima della 6.6, serve almeno un piatto creato a mano.
- **Routing per lingua senza l'i18n di Next (6.9)**: nel repo menù le lingue sono segmenti statici `/it/` e `/en/` (README e route diagnostiche; non si usa l'integrazione i18n di Next sull'export statico), coerente con la scelta del 2026-10-12.
