# VaultWatch · com'è fatto (dettagli tecnici)

Spostato qui da `CLAUDE.md` il 22/12/2026: `CLAUDE.md` ora è un indice corto che si legge a ogni sessione, questo file solo quando serve.
Il testo è quello di prima. Le note tecniche nuove vanno qui, nella parte giusta; in `CLAUDE.md` solo una riga se serve un rimando.
**Se due voci si contraddicono vince la più recente** (guarda la data); per lo stile il più recente è il Kit Ellecci 3.

## Stile Ellecci Studio (riusalo anche negli altri progetti)
- Sfondo nero, stile futuristico ma minimale. Colori (`:root`): `--bg #000000`, `--card #0B0D12`,
  `--ink #E9ECF1`, `--ink-soft #8A93A1`, `--line #1A1E27`, `--teal #4EDB9C`, `--gold #E8B04B`,
  `--red #FF6A5C`, `--blue #8FD3FF`, `--purple #B79BEB`.
- Font: Unbounded (titoli), IBM Plex Sans (testo), IBM Plex Mono (numeri).
- Logo: `icona-192.png` / `icona-512.png` (anche incorporato in `index.html` come immagine base64).
  Ogni app, pagina o file deve portare nome e logo "Ellecci Studio".
- Luigi preferisce i **grafici nel tempo** ai soli numeri e tabelle.

## Se diventerà un prodotto da vendere
Servirà ripensare: account multipli e onboarding, pagamenti (su iPhone di norma acquisti in-app Apple),
privacy/GDPR per dati finanziari di altre persone, backup e supporto. Per la pubblicazione sugli store
Luigi ha salvato come riferimento un corso su React Native + Expo + Supabase.

## Stile "kit Ellecci" (nell'app dal 15/11/2026)
Luigi ha rinominato l'app **VaultWatch** e il 15/11/2026 ha messo il nuovo stile al posto di quello vecchio ("anche se ci sono modifiche da fare,
le vediamo nei prossimi giorni"). Segue `DESIGN.md`: solo vetro scuro, colore principale verde, angoli 16/24 px, alone verde dietro il patrimonio,
pulsanti attivi bianchi, pulsante principale verde; sul telefono barra in basso a pillola con Dashboard / Transazioni / + (apre Transazioni sul
campo Importo) / Conti / Altro (pannello con tutte le sezioni), sul computer barra laterale; nei grafici a linea punto evidenziato sull'ultimo
valore con fumetto chiaro.
- Il kit è già dentro `index.html` (blocco `<style id="vw-kit">` e script della barra): **i ritocchi si fanno direttamente in `index.html`**.
  Non rilanciare `strumenti/kit-ellecci/genera.py` su `index.html` (applicherebbe il kit due volte): quello script e `kit.css` restano come
  riferimento per portare lo stesso stile nelle altre app (Trading Studio, Embrix, BandPilot, AltSonar).
- **Movimento** (16/11/2026, regole in `DESIGN.md` > Movimento): blocco "MOVIMENTO" in fondo allo script principale di `index.html` + CSS `vw-entra`/`vw-cerchio`.
  Ogni volta che si apre una sezione (scelta di Luigi, 16/11/2026; non quando i dati si aggiornano nella sezione aperta): schede a cascata, numeri `.hero-val`/`.kpi-val`/`.disp` che contano da 0, grafici a linea che si disegnano quando
  arrivano sullo schermo; cambio pagina a cerchio (View Transitions) dal punto toccato; schede che si sollevano col mouse. `renderAll` è avvolta per far
  continuare l'animazione se i dati arrivano a metà. Con "riduci movimento" del sistema non parte nulla.
- **Movimento "dal vivo"** (17/11/2026, riferimento scelto da Luigi, nel secondo cervello): quando un dato cambia nella sezione aperta (`vwFoto()` prima del ridisegno,
  `vwDalVivo()` dopo, dentro la `renderAll` avvolta) il numero scorre dal valore di prima a quello nuovo, il riquadro fa un lampo verde/rosso, la riga nuova
  delle transazioni (`tr[data-tx]`) si illumina e dei puntini (`vwPuntini`) volano dal punto toccato all'icona Dashboard.
- **Tema chiaro** (16/11/2026, richiesta di Luigi per quando le app saranno in vendita): predefinito **scuro**; pulsante luna/sole accanto a "Esci"
  (`#vw-tema`), scelta salvata in `localStorage` `vw_tema` e applicata da uno script in `<head>` prima del disegno. Colori in `<style id="vw-chiaro">`
  (`html[data-tema="chiaro"]`), grafici con `COLORS_SCURO`/`COLORS_CHIARO` + `vwApplicaTemaGrafici()`. Ogni nuovo colore scritto a mano va previsto anche lì.
- **Tema "vetro"** (19/11/2026, da riferimenti salvati nel secondo cervello):
  terzo tema a scelta, il pulsante gira scuro → vetro → chiaro (icona goccia). Seconda versione dello stesso giorno, chiesta da Luigi ("un misto tra il design
  di ora e quello di prima", diverso in ogni app): in VaultWatch è l'"aurora": fondo nero, luce verde/oro sfocata che scende dall'alto (`vwAurora`), solo la scheda
  del patrimonio in vetro colorato, le altre schede scure come nel tema scuro (smerigliate dove passa la luce, filo verde sul bordo alto). Blocco `<style id="vw-vetro">`.
  I grafici usano i colori del tema scuro. Con "riduci trasparenza" o "riduci movimento" del sistema le schede tornano piene e la luce sta ferma.
- La versione prima del kit è nel commit precedente a quello del 15/11/2026 ("VaultWatch: nuovo stile…"), se servisse tornare indietro.

- **Revisione del 17/11/2026**: tutti gli importi passano da `numIt()`/`fmt()` (punto delle migliaia anche a 4 cifre: 4.380,00 €; prima Intl it-IT scriveva 4380,00),
  assi dei grafici con `fmtAsse()` (3.600 €); sul telefono (≤700 px) transazioni (`#tx-list-wrap`, celle `c-*`) e patrimonio (`.tab-patr`, `data-l`) diventano schede.

- **Traguardi del patrimonio** (20/11/2026, richiesta di Luigi): `CFG.traguardi` = `[{id, nome, data:'AAAA-MM-GG', importo}]` (predefinito vuoto: niente obiettivi personali
  nel codice pubblico; i valori di Luigi stanno solo su Supabase). Scheda Patrimonio: riquadro «Traguardi» (percentuale, quanto manca, mesi, «circa X al mese» = divisione
  semplice senza rendimenti), linea tratteggiata oro sul grafico «Crescita nel tempo» dall'ultimo anno salvato ai traguardi; in Dashboard, sotto il patrimonio, il prossimo traguardo.

## Sistema di design
Prima di toccare l'interfaccia leggi `DESIGN.md` (sistema di design comune di Ellecci Studio, 15/11/2026; stesso testo della skill personale
`ellecci-design-system`). Se una regola di questo CLAUDE.md è diversa, vince questo file.

- **Due temi** (20/11/2026, scelta di Luigi): il vetro ("aurora") è diventato il tema scuro predefinito e il chiaro è la sua versione chiara (stessa aurora più tenue,
  patrimonio in vetro colorato chiaro, schede bianche smerigliate; CSS in fondo a `<style id="vw-vetro">`). Il vecchio scuro non c'è più: lo script in `<head>`
  mette sempre `data-tema` = `vetro` (anche con `vw_tema` = "scuro" salvato) oppure `chiaro`; il pulsante passa solo tra i due.

- **Kit Ellecci 2** (21/11/2026 sera, confermato da Luigi su CycleDial e portato qui): blocco `<style id="vw-kit2">` subito prima di `#ft-root` (vince su tutto quello sopra).
  Fondo quasi nero tinto di verde `#080C0A` (chiaro `#F1F5F3`) con grana fine ferma (`body::before`, al posto dell'aurora, che non c'è più); fascia verde in cima
  `.vw-banda` (primo elemento del `body`, `z-index:-2`; il `body` deve restare trasparente) con la C fatta di archi; vetro solo sulla prima scheda di ogni sezione
  (`.tab-panel > :first-child`), sulla barra laterale del computer e sulla barra del telefono; schede piene; etichette in testo normale (niente maiuscole spaziate né Plex Mono
  sulle scritte); niente numeri «01, 02» davanti alle sezioni; niente bagliori; nessuna scheda che si solleva se non si clicca; cambio sezione a cerchio dal centro della C, 1,1 s.

- **Stile «vetro satinato»** (29/11/2026, design confermato da Luigi nella tela «VaultWatch vetro satinato»): dal 29/11/2026 sera è **l'unico stile** (niente interruttore:
  lo script in `<head>` mette sempre `html[data-stile="nuovo"]`; `nsCambiaStile` e `vw_stile` restano solo per compatibilità). CSS in `<style id="vw-nuovo">` subito dopo
  il Kit Ellecci 2 (vince su tutto): variabili `--ns-*` scure e chiare, font **Outfit** sottile ovunque (anche sopra gli stili scritti nelle righe: grassetti 600 → 400)
  e **Doto** a puntini solo per alcuni numeri (`.ns-puntini`, con punto e virgola in Outfit); schede di vetro con bordo di luce, pulsanti a pillola, principale in gel menta;
  barra del telefono nuova (`.barra-basso` con `.ns-pill` di 4 icone e il + separato in un cerchio). Grafici con colori smorzati (`COLORS_SCURO`/`COLORS_CHIARO`) e font Outfit.
  Dashboard = `renderDashboardNuovo()`: titolo del mese; patrimonio sottile che si sfoca verso il basso con i **centesimi esatti** (mai arrotondare: `nsSoldi`);
  capsula del traguardo (gel al livello di `statoTraguardo`); fusi dell'andamento (5 mesi passati da `nsPatrimonioAlMese` + mese in corso + mesi di `computePrevisione`);
  Entrate e Uscite in tessere di gel («sotto/sopra il solito» = media dei 3 mesi prima); «I tuoi soldi» (6 pulsanti che aprono la loro sezione: conto, contanti, fondo,
  investimenti, crediti, debiti); «Debiti da restituire»; i grafici di prima (`ft-chart-monthly` barre, `ft-chart-saldo` linea). Sul computer griglia a 2 colonne su tutta
  la larghezza (`.ns-griglia`, da 960 px). Movimento ogni volta che si apre la Dashboard (`window.nsVisto = false` al cambio sezione).
  **Transazioni** (`renderLog`, stato in `NS_TX`: ricerca, Tutte/Entrate/Uscite, mese; di partenza il mese in corso): capsula a scomparti delle uscite per categoria
  (`nsCapsula`, 4 più «Altro»), righe raggruppate per giorno (Oggi, Ieri, data) con icona dalla categoria (`nsIconaTx`) e importo con il segno (`nsSegnoTx`);
  toccando una riga compaiono Modifica ed Elimina (`nsApriRiga`). Il modulo «Aggiungi transazione» tiene gli stessi id di prima (`tx-*`). Sul computer: capsula e modulo a sinistra, elenco a destra.
  **Conti** (`renderConti`): totale «In tutto» (conto + contanti + fondo + investimenti) con le entrate meno le uscite degli ultimi 7 giorni, anello a lente con i 4 conti,
  schede dei conti (conto e contanti aprono «Correggi un saldo», fondo e investimenti la loro sezione), pulsanti «Sposta soldi» e «Correggi un saldo» che aprono i moduli di prima (`NS_CONTI`).
  **Patrimonio**: in alto `nsPatrimonioTesta()` (patrimonio di oggi e differenza con l'ultima fotografia annuale, fusi anno per anno dalle fotografie + oggi + obiettivo,
  provetta a strati che è piena quando si arriva al traguardo, barra del traguardo); sotto restano «Modifica i traguardi», «Fotografia di ogni anno» e il grafico.
  Movimento: `NS_APRI[sezione]` = true al cambio sezione → `nsAnima()` mette `.ns.anima`. `nsEtichette()` (in `safeRender`) collega etichette e campi per i lettori di schermo.
  Le altre sezioni (debiti, crediti, fondo, investimenti, previsione, ETF, backup) hanno lo stile generale.
  **Rifinitura** (29/11/2026 sera, richiesta di Luigi): blocco «rifinitura» in fondo a `vw-nuovo`: schede in **vetro grigio satinato opaco** (`--ns-vetro` = grana + grigio verde chiaro,
  sfocatura 30 px, poca saturazione: non lascia vedere il nero sotto), sfondo verde scuro più chiaro in alto con **retino a puntini** (`html::before`, mascherato in alto a destra)
  e luci sfocate (`html::after`); il `body` resta trasparente. Colori più vivi (salvia `#6FD0A4`, corallo `#EE8F7E`, lilla `#A996E8`, pesca `#E6B866`, azzurro `#7FB8E6`).
  Gel menta con **testo scuro** (`--ns-gel-testo`). Grafici: plugin `nsGrafici` (barre a capsula con sfumatura di gel, ciambelle con spazi e angoli tondi, linee morbide,
  griglia tratteggiata, al massimo 5 valori sull'asse). Non scrivere opzioni di `chart.options` dentro i plugin: Chart.js va in ricorsione; i colori di assi e griglia si cambiano in `VW_TEMA`.
  **Vetro spesso** (29/11/2026 sera): `--ns-spessore` / `--ns-spessore-piccolo` (spigolo chiaro in alto, bordo scuro in basso, ombre dentro e ombra portata profonda) e `--ns-luce`
  (riflesso in alto a sinistra) su schede, pulsanti, barre e campi incassati.
  **Semplice e pulito** (29/11/2026 notte, sui riferimenti mandati da Luigi; ultimo blocco di `vw-nuovo`, vince sui due sopra): sfondo liscio ardesia (chiaro in alto, quasi nero in basso),
  puntini solo in un angolo in alto, niente grana; vetro quasi trasparente (`--ns-fondo-vetro`) con un anello sottile di luce iridescente (`--ns-bordo-vetro`, disegnato in `::before`
  con la maschera, mai come bordo di sfondo: si vedrebbe attraverso il vetro), ombre leggere; pulsanti secondari solo col bordo, principale in gel opaco menta-azzurro;
  numeri `.ns-num` in Outfit 100 che sfumano e si sfocano molto verso il basso. Sul telefono `.lato` è `display:contents`: niente `::before` lì (solo da 960 px).
  **Ultima scelta di Luigi** (29/11/2026 notte, blocco finale di `vw-nuovo`): **niente numeri sfumati** (in `.ns-num` resta solo `.s0`, senza maschere; nessuna sfocatura su `.hero-val`/`.disp`),
  sfondo quasi nero (`#1A2225` in alto → `#040506`), finestre più trasparenti (`--ns-fondo-vetro` bianco al 2-6%).
  **Sfondo in uno strato fisso** (29/11/2026 notte): su iPhone `background-attachment: fixed` non funziona e nelle sezioni lunghe (Investimenti) la sfumatura si allungava
  e lo sfondo sembrava più chiaro: ora `html` è tinta unita, la sfumatura sta in `html::before` (fisso) e i puntini in `html::after`. Le `.note` sono vetro neutro (non più dorate).
  **Controllo di usabilità** (29/11/2026, rubrica di critica del metodo Impeccable applicata a mano; il suo programma di controllo non è stato eseguito):
  tocchi di almeno 40 px (anche «Elimina» e i campi nelle tabelle), etichette dei campi a 13 px, scritte mai sotto 12 px (i centesimi mai sotto 11 px),
  ogni «Elimina» chiede un secondo tocco entro 4 secondi («Tocca ancora per eliminare», blocco prima di `safeRender`). Collaudo con axe su tutte le 11 sezioni, 390 e 1440 px, due temi: nessun problema.

- **Piano di prelievo** (08/12/2026, richiesta di Luigi; idea della scheda 144 del secondo cervello): nella scheda ETF, sotto la crescita, `renderPrelievo()` in `#prelievo-box`.
  Dati in `CFG.prelievo` (capitale, prelievo al mese, anni di prelievi tenuti da parte, rendimento degli investimenti e della riserva, anni, scenario; in `defaultCfg()` solo valori di esempio).
  `simulaPrelievo()` confronta mese per mese il capitale **senza riserva** (si vende sempre) e **con riserva** (nei cali si preleva dalla riserva, al massimo del mercato si preleva dagli investimenti e si ricostruisce la riserva)
  in 4 scenari (`SCENARI_PRELIEVO`: nessun crollo, breve −30% 8 mesi/recupero 1 anno, lungo −30% 2 anni/5 anni, grave −60% 40 mesi/10 anni; il crollo parte subito). Prelievo fisso, niente inflazione né tasse.

- **Quanto mettere da parte** (17/12/2026, richiesta di Luigi; idea della scheda 184 del secondo cervello): nella scheda ETF, prima del piano di prelievo, `renderRisparmio()` in `#risparmio-box`.
  Dati in `CFG.risparmio` (`traguardo` = id di un traguardo o '' per la cifra scritta a mano, `importo`, `data`, `partenza`, `rendimento`; in `defaultCfg()` solo esempi). Con un traguardo scelto
  cifra e data vengono dal traguardo e la partenza è il patrimonio netto di oggi. `versamentoNecessario(obiettivo, partenza, mesi, r)` = versamento a fine mese con rendimento composto mensile
  (mesi esatti come `statoTraguardo`); 4 numeri (al mese con il rendimento, senza rendimento, messo in tutto, aggiunto dalla crescita), grafico del valore con la parte messa e l'obiettivo,
  barre del versamento al mese con 0/3/5/7/10%. Nella scheda Patrimonio ogni traguardo mostra anche «Investendo al X% l'anno: circa … al mese» (stesso rendimento).

## Investimenti con prezzi automatici (25/12/2026)
- Le crypto restano in `CFG.crypto.coins` con due campi in più: `ex` (exchange, `altro` = prezzo di riserva) e `sym` (sigla). Tutto il resto (ETF, azioni, oro, obbligazioni, fondi, opzioni,
  conti deposito) sta in `CFG.titoli`: `{id, tipo, name, sym, borsa, qty, buyPrice, currentPrice, valuta, cambio, dividendi:[{id,d,importo,tx}]}`. Tipi in `TIPI_INV` (obbligazioni ×0,01, opzioni ×100).
- `calcCoin()` / `calcTitolo()` danno investito, valore e guadagno di una posizione; `computeAll()` li somma. **L'investito in euro usa il cambio di quando si è comprato** (`cambio`, altrimenti
  `CFG.crypto.usdtEurRate`), il valore usa il cambio di adesso: così l'investito non cambia ogni giorno. Le quote di altre persone valgono solo per le crypto.
- Prezzi: `aggiornaPrezzi()` chiama la funzione Edge `prezzi` (codice in `supabase/functions/prezzi/index.ts`, si pubblica a parte su Supabase con `verify_jwt` attivo). Riceve **solo sigle**, mai quantità.
  Risponde solo a chi ha fatto l'accesso. Ogni 20 secondi se la sezione è aperta, altrimenti all'avvio e al ritorno sull'app. Se un exchange non risponde usa gli altri; se nessuno risponde restano gli ultimi salvati.
- Gli ultimi prezzi stanno in `CFG.prezzi` e il valore di ogni giorno in `CFG.invStoria`: chiavi separate apposta, perché `unisci()` lavora per chiave e non deve coprire una modifica fatta su un altro dispositivo.
  Si salvano al massimo ogni 6 ore (`invFotografia`).
- `invValori()` aggiorna solo i numeri, senza ridisegnare i moduli aperti. Prima di vendere l'app vanno ricontrollate le condizioni d'uso delle fonti dei prezzi.

## Importa dalla banca (25/12/2026)
- Funzioni `imp…` in `index.html`, bottone in cima a Transazioni. Il file si legge sul dispositivo; per Excel si carica solo in quel momento `lib/xlsx.full.min.js` (0.20.3, licenza accanto).
- Passi: `impCsv` / libreria → `impCapisci` (quale colonna è cosa; se resta un dubbio lo chiede e ricorda la risposta in `CFG.banca.modelli`) → `impMovimenti` → `impConfronta` → anteprima → `impConferma`.
- **Tutte le banche finiscono in «Conto Corrente»** (scelta di Luigi). Ogni transazione importata ha `banca`, `rif` (impronta per riconoscerla se si ricarica il file) e `lotto` (per annullare l'ultima importazione).
- Doppioni: stesso importo entro 3 giorni. Giri tra le proprie banche: importo opposto in un'altra banca entro 4 giorni e una parola da trasferimento; non si contano e restano in `CFG.banca.saltati`.
- Le categorie si imparano dalle scelte e dalle transazioni scritte a mano (`CFG.banca.regole`). I movimenti di prima di `CFG.conti.corrente.dal` non cambiano il patrimonio di oggi (`impPassato`).

## Ricorrenti (25/12/2026)
- `CFG.ricorrenti`: `{id, nome, tipo, importo, ogni, giorno, prossima, category, account, attivo}`. `ricRegistra()` parte dopo ogni lettura dei dati e scrive le scadenze arrivate; l'`id` della transazione nasce
  da ricorrente + data, così due dispositivi non la scrivono due volte. Se la spesa c'è già (a mano o dalla banca) la collega con `ric` invece di aggiungerla (`ricCombacia`).
- `ricTrova()` propone i pagamenti che si ripetono; i «No» stanno in `CFG.ricNo`.

## Account cifrati, inviti e recupero (25/12/2026)
- Le iscrizioni pubbliche su Supabase restano chiuse: gli account nascono solo dalla funzione Edge `conto` (`supabase/functions/conto/`), con un codice di invito usabile una volta (tabella `inviti`, li crea solo chi è in `amministratori`).
- Dalla password (PBKDF2, 600.000 giri, poi HKDF) nascono il **segreto** (è la password per Supabase) e la **chiave** che apre la chiave dei dati. Password e chiave non lasciano mai il dispositivo.
  Tabella `chiavi`: `kp` = chiave dei dati chiusa con la password (le ultime due), `kr` = chiusa con il codice di recupero. Tabella `recuperi`: solo l'impronta della verifica.
- Riga cifrata in `tracker_data`: `transactions` vuoto e `settings = {cifrato, kr, iv, dati}` (AES-GCM legato all'utente). `rigaChiusa()` / `rigaAperta()` sono gli unici punti di passaggio; anche la copia locale è cifrata.
- `TIPO` vale `vecchio` (l'account di prima, non cifrato) o `cifrato`: finché non è noto non si salva niente.
- Senza password e senza codice di recupero i dati sono persi: nessuno può riaprirli.
