# Guida rapida al backoffice del menù

Aggiornata al 12 dicembre 2026. Versione condivisibile (Word/PDF) esportata dallo stesso testo.

Guida per chi gestisce il menù del ristorante dall'Area App: cosa si imposta una volta, cosa si fa ogni giorno e quando le modifiche arrivano ai clienti.

## Indice

1. [Come funziona il menù digitale](#1-come-funziona-il-menù-digitale)
2. [Accesso e impostazioni generali](#2-accesso-e-impostazioni-generali)
3. [Attività giornaliere: aggiungere e modificare i contenuti](#3-attività-giornaliere-aggiungere-e-modificare-i-contenuti)
4. [Disponibilità: terminato, disponibile, disabilitato](#4-disponibilità-terminato-disponibile-disabilitato)
5. [Quando le modifiche arrivano al menù pubblico](#5-quando-le-modifiche-arrivano-al-menù-pubblico)

## 1. Come funziona il menù digitale

Il menù è fatto di due parti: l'**Area App**, dove lo staff gestisce i contenuti, e il **menù pubblico**, la pagina che i clienti aprono dal QR o dal sito.

I due canali di aggiornamento sono diversi:

- **Contenuti** (piatti, vini, prezzi, descrizioni, menù fissi, servizi, giorni speciali, orari): il menù pubblico è una pagina già pronta, rigenerata solo quando qualcuno preme **«Ricompila il menù pubblico»**. Fino ad allora i clienti vedono la versione precedente.
- **Disponibilità e messaggio globale** (terminato, disponibile, disabilitato, avviso in testa al menù): passano da un piccolo file che il menù pubblico rilegge da solo circa ogni cinque minuti. Non serve ricompilare.

In breve: **ciò che si scrive** si pubblica con «Ricompila»; **ciò che si accende o spegne** arriva da solo in pochi minuti.

Il menù resta sempre consultabile, anche a ristorante chiuso: in testa mostra se il locale è aperto e quando riapre.

Stato attuale (12 dicembre 2026): il nuovo menù pubblico è in anteprima su vma-vd-menu.web.app; menu.vietnamonamour.com mostra ancora il menù precedente finché non si fa il passaggio del dominio.

## 2. Accesso e impostazioni generali

Si entra da /app con **«Accedi con Google»** (l'accesso principale) o con email e password; «Password dimenticata?» sta sotto la scheda di accesso. Gli account li crea un amministratore nell'Admin.

### Muoversi nell'Area App

- **Home «Oggi»**: una scheda per sezione (Prenotazioni, Menù, Orari). Sulla scheda Menù c'è il numero di piatti terminati in quel momento.
- **Menu laterale**: tre gruppi. Menù (Piatti, Vini, Bevande, Distillati, Menù fissi, Servizi, Giorni speciali, Messaggio globale), Orari, Prenotazioni. Su telefono si apre con il pulsante in alto a sinistra.
- **Menu utente** (in fondo, sulla propria email): tema Chiaro, Scuro o Sistema (vale per quel dispositivo), «Vai all'Admin» (solo per gli amministratori, si apre in una nuova scheda) ed «Esci».
- Tutto si fa sia da telefono sia da notebook: cambia solo la forma della pagina.

### Impostazioni da fare una volta e rivedere di rado

| Impostazione | Dove | Chi | Cosa serve sapere |
| --- | --- | --- | --- |
| Orari di pranzo e cena, giorni di riposo, chiusure annuali, check-in e check-out del B&B | Orari | Manager | Si salva tutto con la barra «Salva modifiche». Il pulsante delle festività aggiunge le 13 festività dell'anno. Gli orari di inizio dei servizi decidono anche quando i piatti «terminati» tornano disponibili |
| Servizi (coperto, diritto di dolce, diritto di tappo) | Menù › Servizi | Manager | Nome e prezzo; si collegano ai menù fissi |
| Categorie dei menù fissi (per esempio Degustazione, Business lunch) | Menù › Menù fissi › scheda Categorie | Manager | Si creano e disabilitano, non si eliminano. La visibilità (sempre, solo pranzo, solo cena) si propone ai menù della categoria |
| Messaggio globale | Menù › Messaggio globale | Manager | Avviso breve in testa al menù pubblico (per esempio «oggi cucina chiusa»). Vuoto = nessun messaggio |
| Elenchi di riferimento: categorie dei piatti, allergeni, tipologie di vino e distillato, paesi, regioni, denominazioni, classificazioni | Admin | Amministratore | Il manager li sceglie dai menu a tendina ma non li modifica. Un paese o una regione nuovi vanno chiesti all'amministratore |

Le chiusure per una singola data (eccezioni giorno) stanno in Prenotazioni, non in Orari.

## 3. Attività giornaliere: aggiungere e modificare i contenuti

Tutti gli elenchi del Menù funzionano allo stesso modo, e ogni azione si salva subito: non c'è un pulsante «Salva» generale.

### Come è fatto un elenco

- **In alto**: «Nuovo …» per aggiungere e «Ricompila il menù pubblico».
- **Ricerca e «Filtri»**: su telefono i filtri si aprono in un foglio dal basso con «Applica» e «Azzera». I filtri attivi restano visibili come etichette che si tolgono con un tocco.
- **Su ogni riga**: la **matita** apre il modulo di modifica, l'**interruttore** cambia la disponibilità (sezione 4), il **cestino** elimina.

### Aggiungere o modificare

1. Tocca «Nuovo …» oppure la matita sulla riga.
2. Compila i campi italiani: sono sempre in vista. La traduzione inglese è facoltativa e si apre dalla riga «Traduzione inglese»; se resta vuota, il menù pubblico mostra l'italiano.
3. Tocca «Salva». Un campo sbagliato si colora di rosso con il suo messaggio.
4. Quando hai finito tutte le modifiche, tocca «Ricompila il menù pubblico» (sezione 5).

### Cosa si compila per ogni contenuto

| Contenuto | Campi principali | Da sapere |
| --- | --- | --- |
| Piatti | Nome, descrizione, prezzo, categoria, allergeni, caratteristiche (senza glutine, senza latticini, vegano, senza uova) | Raggruppati per categoria |
| Vini | Nome, cantina, tipologia, paese › regione › denominazione, classificazione, annata (o «Senza annata (NV)»), capacità, grado, prezzo, prezzo al calice facoltativo | Regione e denominazione si attivano dopo il livello sopra. Filtri: tipologia, origine, stato |
| Distillati | Nome, descrizione, tipologia, paese, invecchiamento, grado, prezzo al bicchiere | Un solo prezzo |
| Bevande | Nome e descrizione (anche in inglese), paese facoltativo, capacità, grado, prezzo | — |
| Menù fissi | Nome, descrizione, prezzo, categoria, visibilità (sempre, solo pranzo, solo cena), piatti in ordine con la porzione, servizi | L'ordine dei piatti è quello mostrato ai clienti. «Solo giorni speciali» lo nasconde dalle pagine normali |
| Giorni speciali | Data, ambito (giornata intera, solo pranzo, solo cena), almeno un menù fisso, messaggio facoltativo | Sostituisce del tutto l'offerta normale in quella data e in quel servizio. Elenco diviso in Prossimi e Passati |

### Eliminare

Il cestino chiede conferma («Non si può annullare»). Se una voce potrebbe tornare, conviene disabilitarla invece di eliminarla.

- Un **piatto** usato in un menù fisso non si elimina: va prima tolto da quel menù.
- Un **servizio** eliminato sparisce dai menù fissi che lo usano; un **menù fisso** eliminato sparisce dai giorni speciali. La conferma lo dice prima.
- Le **categorie dei menù fissi** e gli elenchi di riferimento non si eliminano dall'App.

## 4. Disponibilità: terminato, disponibile, disabilitato

La disponibilità si cambia con un tocco dall'elenco e arriva al menù pubblico entro pochi minuti, senza ricompilare. Unica eccezione: i giorni speciali.

| Stato | Dove | Come | Quanto dura |
| --- | --- | --- | --- |
| **Terminato** | Solo piatti | Interruttore «Terminato» sulla riga | Fino all'inizio del servizio successivo, poi torna disponibile da solo. Sotto il piatto si legge fino a quando (per esempio «fino all'apertura della cena») |
| **Disabilitato** (piatti) | Piatti | Occhio barrato sulla riga; occhio aperto per riabilitare | Finché non lo riabiliti. Il piatto non compare nel menù |
| **Disponibile** acceso o spento | Vini, distillati, bevande, servizi, menù fissi | Interruttore «Disponibile» sulla riga | Spento = la voce non compare nel menù, finché non la riaccendi |
| **Attiva** / **Attivo** | Categorie dei menù fissi / giorni speciali | Interruttore sulla riga | Finché non lo cambi |

Da sapere:

- **«Terminato» è per stasera, «disabilitato» è per un periodo.** Un piatto finito durante il servizio va segnato terminato; un piatto tolto dalla carta per settimane va disabilitato.
- Il reset di «terminato» segue gli orari di inizio di pranzo e cena impostati in Orari. Un piatto segnato terminato la mattina, prima del pranzo, torna disponibile all'apertura del pranzo.
- Terminato e disabilitato valgono **ovunque** compaia il piatto, anche dentro i menù fissi.
- I vini non hanno «terminato»: solo disponibile o no.
- La scheda Menù della home conta i piatti terminati in quel momento; i disabilitati non contano.
- **Giorni speciali**: attivarli o disattivarli si vede sul menù pubblico solo dopo «Ricompila il menù pubblico».

## 5. Quando le modifiche arrivano al menù pubblico

La disponibilità e il messaggio globale arrivano da soli entro circa cinque minuti; tutto il resto serve «Ricompila il menù pubblico» e qualche minuto di pubblicazione.

| Modifica | Come arriva | In quanto tempo |
| --- | --- | --- |
| Terminato, disabilita e abilita, interruttore «Disponibile» | Da sola | Pochi minuti (il menù pubblico ricontrolla circa ogni 5 minuti) |
| Messaggio globale scritto, cambiato o tolto | Da solo | Pochi minuti. La pagina del messaggio mostra «Menù pubblico aggiornato alle …» |
| Ritorno a disponibile dei piatti terminati | Da solo | All'orario di inizio del servizio successivo |
| Voci nuove, modifiche (nomi, descrizioni, prezzi, categorie, allergeni, formati), eliminazioni | «Ricompila il menù pubblico» | Alcuni minuti dopo il tocco |
| Menù fissi, servizi, giorni speciali (anche attivati o disattivati), orari e chiusure | «Ricompila il menù pubblico» | Alcuni minuti dopo il tocco |

### Come ricompilare

1. Fai prima tutte le modifiche della sessione: una sola ricompilazione le pubblica tutte.
2. Tocca «Ricompila il menù pubblico». Il pulsante è in Piatti, Vini, Bevande, Distillati, Menù fissi, Servizi e Giorni speciali; dopo aver cambiato gli Orari usalo da una di queste pagine.
3. Conferma con «Ricompila». Il messaggio «Pubblicazione avviata» vuol dire che è partita: il menù pubblico cambia dopo alcuni minuti.

Da sapere:

- Un secondo tocco entro due minuti dal primo viene ignorato con «Una pubblicazione è già stata avviata da poco». Basta aspettare.
- L'App non dice quando la pubblicazione è finita e non tiene traccia di cosa è ancora da pubblicare: dopo qualche minuto controlla il menù pubblico. Gli avvisi dopo ogni salvataggio ricordano di ricompilare.
- Se la pubblicazione non riesce, i clienti continuano a vedere la versione precedente: nulla si rompe. Se l'errore si ripete, avvisa l'amministratore.
