# EllecciStudio-tracker-finanziario

Tracker delle finanze personali di Luigi (Ellecci Studio): entrate e uscite, conti, debiti,
crediti, fondo emergenza, investimenti, patrimonio, previsione, simulatore ETF.
È una PWA pubblicata con **GitHub Pages** da questo repository (pubblico) e si installa sull'iPhone
da Safari → Condividi → Aggiungi a Home.

Luigi la sta **testando su se stesso**; l'obiettivo a lungo termine è renderla abbastanza completa
da **venderla**. Luigi non è uno sviluppatore: spiega le modifiche in italiano semplice.

**Questo file è un indice** (22/12/2026). Stile, grafici, movimento e funzionamento di ogni sezione sono in `docs/STRUTTURA.md`:
leggi la voce giusta prima di modificare una parte (cerca il nome della sezione o della funzione) e aggiorna quella, non questo file.

## Regole
- Il repository è **pubblico**: niente dati personali, esportazioni, backup o CSV di transazioni qui dentro.
- In `index.html` stanno solo l'URL Supabase e la chiave *publishable* (pubbliche per progettazione).
  La chiave `service_role`/`secret` **non deve mai** finire nel codice o nel repository.
- Nessun passaggio di build: tutto è in `index.html` (HTML, CSS e JS insieme). Librerie incluse in `lib/`
  (Supabase JS 2.117.2, Chart.js 4.4.1), per non dipendere da CDN.
- Quando cambi i file del "guscio" (index.html, icone, lib), **aumenta `VERSIONE` in `sw.js`**
  (oggi `tracker-v34`), altrimenti il telefono può continuare a mostrare la versione vecchia.
- Prima di un push controlla l'app a larghezza telefono (circa 390 px) e il funzionamento offline.
- Aggiornamenti (16/11/2026): il service worker chiede sempre la pagina alla rete con `cache: 'no-cache'` (GitHub Pages la terrebbe in cache 10 minuti)
  e controlla nuove versioni all'apertura, al ritorno sulla scheda e ogni 30 minuti; quando una nuova versione prende il controllo compare l'avviso
  `#vw-nuova` con "Aggiorna" (niente ricarica automatica, per non perdere un modulo a metà).
- **Niente nomi di persone o fonti esterne** (regola di Luigi del 21/11/2026, vale per tutte le app): nel codice e nei testi non si scrivono nomi di persone,
  né i siti, video o profili da cui sono nate idee di design. Le quote crypto di altre persone hanno chiavi generiche (`CFG.crypto.nomeSocio`/`nomeSocio2`,
  `quotaSocioEUR`/`quotaSocio2EUR`, `CFG.previsione.rimborsoSocioMensile`): i nomi veri stanno solo nei dati di Luigi su Supabase. `migraSoci()` sposta da sola
  le chiavi delle versioni vecchie (anche dai backup) senza scrivere nomi nel codice.

## Dati e sincronizzazione
- Supabase, progetto `EllecciStudio-tracker-finanziario` (regione Frankfurt), organizzazione "Ellecci Studio".
- Tabella `tracker_data`: **una riga per utente** (`user_id`, `transactions` JSON, `settings` JSON,
  `updated_at`), protetta da login (email + password) e Row Level Security. L'account di Luigi non è cifrato; quelli di chi entra con un invito
  sono **cifrati sul dispositivo** (26/12/2026): né Luigi né Claude possono leggerli. Vedi «Account cifrati, inviti e recupero» in `docs/STRUTTURA.md`.
- **Funzione Edge `conto`**: iscrizione con invito, recupero, cancellazione. Le iscrizioni pubbliche su Supabase restano chiuse. Prove con account finti: mai in questo repository, che è pubblico.
- `unisci()` fonde le modifiche locali con la versione del server: aggiunte, modifiche e cancellazioni
  locali vincono, il resto arriva dal server. Ogni transazione ha un `id`: non cambiarne il formato.
- Copia locale in `localStorage` (`ellecci_tracker_cache_<user_id>`) per aprire l'app senza rete;
  il service worker non mette mai in cache le risposte di Supabase.
- **Copia settimanale automatica** (dal 28/11/2026): la funzione Edge `backup-settimanale` di Supabase (nessuna chiave condivisa: risponde solo al lavoro
  `backup.yml` del repository privato EllecciStudio-trading-studio, con il token OIDC di GitHub) legge `tracker_data` (per questo `service_role` ha il permesso SELECT)
  e la copia va ogni domenica sul ramo privato `backup-dati` di quel repository. Se cambi nome o colonne di `tracker_data`, controlla anche la copia.
- Backup/esportazione in JSON dalla scheda "Backup" (`versione: 1`): se cambi la struttura dei dati,
  gestisci la migrazione dei backup e delle righe esistenti.

- **Valori di partenza generici** (29/11/2026): `defaultCfg()` contiene solo esempi (niente transazioni, obiettivi, fotografie o importi personali; `birthYear` 0 = età non mostrata).
  La rata della carta in Previsione è `rataCartaMensile()`: quella scritta nel campo «Rata della carta al mese», altrimenti l'ultima rata della carta nelle transazioni.
  La nota sulla strategia degli investimenti è un campo libero (`CFG.crypto.nota`). Le chiavi mancanti nei dati salvati prendono i valori di `defaultCfg()`: prima di cambiarli
  controlla su Supabase (solo i nomi delle chiavi) che i dati di Luigi le abbiano già.

- **Funzione Edge `prezzi`** (25/12/2026): prezzi pubblici di crypto, ETF e azioni per la sezione Investimenti; codice in `supabase/functions/prezzi/`. Riceve solo sigle, risponde solo a chi ha fatto l'accesso.
- Chiavi nuove in `settings`: `titoli`, `prezzi`, `invStoria`, `banca`, `ricorrenti`, `ricNo` (vedi `docs/STRUTTURA.md`).

## Schede
dashboard · conti · log · ricorrenti · debiti · crediti · fondo · investimenti · patrimonio · previsione · etf · backup

## Stile e interfaccia, in breve
- L'unico stile è il **vetro satinato** (Kit Ellecci 3, verde menta): CSS in `<style id="vw-nuovo">`, che vince su tutti i blocchi sopra; vale il **blocco finale** («ultima scelta di Luigi»): niente numeri sfumati, sfondo quasi nero, vetro molto trasparente.
  Font Outfit sottile, Doto a puntini solo per alcuni numeri. Due temi: vetro scuro predefinito e chiaro.
- I ritocchi si fanno direttamente in `index.html`; **non rilanciare `strumenti/kit-ellecci/genera.py`** (applicherebbe il kit due volte).
- `DESIGN.md` è fermo a novembre 2026, prima del Kit 3: se non coincide con `docs/STRUTTURA.md` o con la skill `ellecci-design-system`, vincono questi ultimi.
- Importi sempre con `numIt()`/`fmt()`, assi con `fmtAsse()`; il patrimonio con i **centesimi esatti**, mai arrotondato (`nsSoldi`). Ogni «Elimina» chiede un secondo tocco.
- Non scrivere opzioni di `chart.options` dentro i plugin di Chart.js (va in ricorsione): i colori di assi e griglia si cambiano in `VW_TEMA`.
- Tocchi di almeno 40 px, scritte mai sotto 12 px (i centesimi mai sotto 11). Collaudo con axe su tutte le sezioni a 390 e 1440 px, due temi.
- Luigi preferisce i **grafici nel tempo** ai soli numeri e tabelle. Se diventerà un prodotto da vendere: vedi la voce in `docs/STRUTTURA.md`.
