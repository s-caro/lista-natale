# 🎄 Mamma, ho perso la lista! · La lista di Natale della famiglia

Un piccolo sito pensato per il telefono, per la famiglia: 9 fratelli e sorelle, più Marco e il piccolo Valentino. La homepage spiega le
regole; ogni persona ha la sua pagina con la sua lista dei desideri. Chiunque abbia il link
può leggere tutte le liste, ma solo il proprietario può modificare la propria. Gli altri possono
prenotare in segreto un regalo con «Lo compro io!», così nessuno compra due volte la stessa
cosa, e il proprietario non lo scopre mai.

- **Sito:** HTML, CSS e JavaScript semplici, nella cartella `public/`. Non serve nessuna compilazione e la homepage pesa circa 200 KB.
- **Server:** una sola Netlify Function (`netlify/functions/api.mjs`) che applica le regole scritte in `server/core.mjs`.
- **Database:** Netlify Blobs, gratuito e già incluso in Netlify. Non c'è niente da configurare.
- **Costo:** 0 € con il piano gratuito di Netlify. Una famiglia di 11 persone ne usa una parte minuscola.

Gli screenshot a 390 px sono in `docs/screenshots/`.

---

## GitHub e database: cosa si aggiorna da solo?

- **GitHub contiene solo il codice** del sito. Quando carichi una modifica al codice su GitHub, Netlify ripubblica il sito da solo in circa un minuto.
- **I dati non sono su GitHub.** Le liste, le prenotazioni e le foto stanno in Netlify Blobs. Si aggiornano **subito**, ogni volta che qualcuno salva dal telefono, e tutti vedono le modifiche al successivo caricamento della pagina.
- Ripubblicare il codice **non cancella e non tocca i dati**.

---

## Perché Netlify (breve confronto)

| Opzione | Gratis | Configurazione per chi non è sviluppatore | Dove sono applicate le regole | Giudizio |
|---|---|---|---|---|
| Sito statico + **Supabase** | sì (il progetto va in pausa dopo 1 settimana senza uso) | 2 account, tabelle SQL, regole di sicurezza per riga | in regole SQL, difficili da scrivere bene per «nascosto al proprietario» | buono, ma più da imparare |
| Sito statico + **Firebase** | sì | 2 account, linguaggio delle regole di Firestore | nelle regole, nel loro linguaggio | come sopra |
| Piccolo **server Node/Python + SQLite** | quasi mai (i server gratis si addormentano o perdono il disco) | serve un server o un container | nel proprio codice | codice semplice, hosting scomodo |
| **Netlify: sito statico + Functions + Blobs** ✅ | sì | **1 account (accedi con GitHub)**, nessuna variabile obbligatoria | nel proprio codice, sul server | **consigliato** |

---

## 1. Provarlo sul tuo computer (facoltativo)

Serve [Node.js](https://nodejs.org) versione 20.12 o successiva.

```bash
npm install
cp .env.example .env        # su Windows: copy .env.example .env
npm run dev                 # apri http://localhost:8888
npm test                    # test: chi può modificare, prenotazioni nascoste, validazione...
```

In locale i dati finiscono in `data/local-db.json`, e il codice di esempio è nel file `.env`.

Esiste anche un'**anteprima senza server**. Esegui `npm run preview` e apri la cartella `preview-dist/` con un qualsiasi server statico. Le regole girano dentro il browser con dati di esempio, e niente viene salvato.

## 2. Pubblicarlo su Netlify, passo per passo

1. **Metti il codice su GitHub.** Su github.com clicca **New repository**, chiamalo per esempio `lista-natale` e scegli **Private**. Poi clicca **uploading an existing file** e trascina *il contenuto* di questa cartella: tutto tranne `node_modules`, `data`, `preview-dist` e `.env`. Clicca **Commit changes**.
2. **Crea il sito su Netlify.** Vai su [app.netlify.com](https://app.netlify.com) e clicca **Sign up with GitHub**. Poi scegli **Add new project → Import an existing project → GitHub** e seleziona `lista-natale`. Netlify legge da solo `netlify.toml`, quindi non toccare le impostazioni. Clicca **Deploy**.
3. **Variabili: non serve nessuna.** Il sito funziona così com'è. Solo se un giorno vuoi un codice d'ingresso per la famiglia, vai in **Project configuration → Environment variables → Add a variable** e aggiungi:

   | Nome | Valore | Esempio |
   |---|---|---|
   | `FAMILY_PASSCODE` | il codice che tutti scrivono per entrare | `24122026` |
   | `SESSION_SECRET` | un testo lungo e casuale, almeno 32 caratteri (obbligatorio insieme al codice) | `k3J9...` (premi tasti a caso) |

4. Se hai aggiunto variabili, **ripubblica**: **Deploys → Trigger deploy → Deploy project**.
5. Apri l'indirizzo che ti dà Netlify, per esempio `https://lista-natale.netlify.app`. Puoi cambiarlo in **Project configuration → Change project name**.
6. **Anteprime dei link:** in `public/index.html` sostituisci `content="og-image.png"` con l'indirizzo completo, `https://<tuo-sito>.netlify.app/og-image.png`. WhatsApp e Telegram vogliono l'indirizzo completo.

Da quel momento, ogni modifica al codice che carichi su GitHub viene pubblicata da sola.

> Se usi il codice d'ingresso, sta **solo** nelle variabili d'ambiente di Netlify: mai nel codice né nelle pagine che il browser scarica.

## 3. Chi può fare cosa

- **Leggere:** chiunque abbia il link legge tutte le liste. Le pagine chiedono ai motori di ricerca di non indicizzarle. Se un giorno vuoi un codice d'ingresso, aggiungi `FAMILY_PASSCODE` (vedi §2): comparirà la schermata «Chi bussa?» e nelle regole la voce sul codice.
- **«Chi sei?»:** ognuno tocca «Chi sei?» e sceglie la sua faccia, una volta sola: il telefono se lo ricorda per un anno. Niente PIN: si gioca sulla fiducia. Si cambia persona con il pulsante «Cambia persona» in fondo alle liste.
- **Modificare:** solo la persona scelta in «Chi sei?» può aggiungere, modificare, riordinare ed eliminare i desideri della **propria** lista. Eccezione: la lista di Valentino la curano anche Giorgia e Stefano (vedi §5).
- **Prenotare:** «Lo compro io!» è disponibile dopo aver scelto chi sei, sulle liste degli altri. Si possono annullare solo le proprie prenotazioni.
- **Prenotazioni:** si spengono mettendo `reservations: false` in `public/config.js`.

## 4. Avatar (i personaggi dei cartoni)

Ogni persona ha un personaggio natalizio disegnato apposta (originale, in SVG):

| Persona | Personaggio |
|---|---|
| Giorgia | il soldatino di legno |
| Susanna | la renna in sciarpa |
| Stella | il bimbo col berretto |
| Michele | l'elfo pasticcione |
| Leonardo | il pupazzo di neve |
| Alessandra | l'orso polare coi paraorecchie |
| Stefano | il pinguino freddoloso |
| Silvia | l'omino di pan di zenzero |
| Ludovica | la nonna che sferruzza |
| Marco | il boscaiolo barbuto |
| Valentino | il bebè col ciuccio |

- **Scambiare i personaggi:** in `public/config.js` cambia `character:` della persona. Le chiavi sono `soldatino, renna, bimbo, elfo, pupazzo, orso, pinguino, zenzero, nonna, boscaiolo, bebe`. I disegni sono in `public/js/characters.js`.
- **Usare una foto al posto del disegno:** mettila in `public/avatars/` con il nome esatto (`giorgia.png`, `susanna.png`, `stella.png`, `michele.png`, `leonardo.png`, `alessandra.png`, `stefano.png`, `silvia.png`, `ludovica.png`, `marco.png`, `valentino.png`). Meglio se quadrata, circa **256×256 px** e **sotto i 60 KB**. La foto vince sempre sul disegno; se il file manca, torna il disegno. Non serve cambiare il codice.
- Dopo aver cambiato avatar o personaggi, cambia `VERSION` in `public/sw.js` (per esempio `'v4'`), così i telefoni con il sito installato si aggiornano.

## 5. Aggiungere o rinominare una persona, cambiare i testi

- **Persone:** modifica l'elenco `MEMBERS` in `public/config.js`, l'unico punto in cui sono definite. L'`id` va scritto in minuscolo, senza spazi né accenti, ed è anche il nome del file dell'avatar.
- **Chi cura la lista di un altro:** con `editors` una lista può essere modificata anche da altre persone. Valentino, che è piccolo, ha `editors: ['giorgia', 'stefano']`: la sua lista la possono modificare lui, Giorgia e Stefano. Il controllo avviene sul server. Gli «editor» vedono le prenotazioni sulla lista che curano, il che è comodo per i genitori.
- **Testi:** tutte le parole del sito, comprese le regole della homepage, sono in `public/js/texts.js`.
- **Primi regali:** i regali iniziali di ogni lista sono in `server/seed.mjs` e vengono caricati solo la prima volta che il sito parte. Dopo, ognuno modifica la propria lista dal sito. Per partire con le liste vuote metti `seedInitialItems: false` in `public/config.js`. Chi non ha ancora regali vede il messaggio «Ancora nessun desiderio».

## 5b. Musica

- Il sito suona un carillon con due canti natalizi di **pubblico dominio**: «Carol of the Bells» (Leontovych, 1916) e «Jingle Bells» (Pierpont, 1857). La musica è sintetizzata nel browser (`public/js/music.js`), quindi non c'è nessun file audio da scaricare.
- I browser non permettono di far partire un suono da solo: la musica parte al **primo tocco** sulla pagina.
- Il pulsante **«Musica sì / Musica no»** nella barra in basso la spegne o la riaccende. Il telefono ricorda la scelta, e la musica si ferma quando chiudi o nascondi la pagina.
- Per spegnerla per tutti di default: in `public/js/app.js` cambia `!== 'off'` in `=== 'on'` nella riga `musicWanted`.

## 6. Installarlo sulla schermata Home del telefono

- **iPhone (Safari):** apri il sito, tocca **Condividi** (il quadrato con la freccia), poi **Aggiungi alla schermata Home**, poi **Aggiungi**.
- **Android (Chrome):** apri il sito, tocca **⋮**, poi **Aggiungi a schermata Home** (oppure **Installa app**), poi **Installa**.

Il sito si apre a tutto schermo come un'app. Le ultime liste aperte restano leggibili anche senza connessione. Per modificare serve la connessione, e il sito lo dice chiaramente.

## 7. Fare il backup dei dati

- **Il modo più semplice:** in fondo alla homepage tocca **Scarica un backup delle liste**. Scarica un file JSON con tutte le liste e le frasi. Le prenotazioni sono escluse di proposito, così non ti rovini la sorpresa.
- **Backup completo**, comprese prenotazioni e foto, con la riga di comando di Netlify:
  ```bash
  npx netlify-cli login
  npx netlify-cli link
  npx netlify-cli blobs:list wishlist
  npx netlify-cli blobs:get wishlist member/giorgia > giorgia.json   # uno per ogni chiave
  ```

## 8. Ricominciare da zero (per esempio il prossimo Natale)

- **Tutto:** nel pannello di Netlify apri **Blobs** (nel menu a sinistra del progetto), apri l'archivio `wishlist` ed elimina tutte le voci. Da riga di comando, esegui `npx netlify-cli blobs:delete wishlist <chiave>` per ogni chiave elencata da `blobs:list`. Il sito riparte come nuovo, con i regali di `server/seed.mjs` se `seedInitialItems` è `true`.

## 9. Quanto è sicuro? (risposta onesta)

Questo sistema **mantiene onesti i familiari onesti**. **Non** è fatto per resistere a un attaccante determinato.

- Cosa fa: tutti i controlli (modifiche solo del proprietario, prenotazioni nascoste al festeggiato) avvengono **sul server**, mai solo nel browser: il server non manda mai le prenotazioni al proprietario della lista. Le sessioni sono cookie non leggibili dagli script. Tutti i testi scritti dagli utenti vengono resi innocui (niente XSS). I link devono essere `http(s)`. Delle foto caricate si controllano il tipo reale e la dimensione. Le richieste da altri siti vengono rifiutate, ed è attiva una Content-Security-Policy rigida. Le prenotazioni si vedono solo dopo aver scelto chi sei, e mai sulla propria lista.
- Cosa non fa: senza codice di famiglia **le liste sono leggibili da chiunque abbia il link**. Senza PIN, **chiunque può dire di essere chiunque**: un fratello potrebbe fingersi un altro per modificare una lista non sua, o per sbirciare le prenotazioni sulla propria. Il sito si fida della famiglia. **Non salvare qui niente di privato.**
- Il riempimento automatico del titolo da un link legge solo pagine pubbliche `http(s)`, rifiuta indirizzi locali o privati e rinuncia dopo 4 secondi. Molti grandi negozi lo bloccano: in quel caso si scrive il titolo a mano.

## Struttura delle cartelle

```
public/                  ← il sito (Netlify pubblica questa cartella)
  index.html             ← struttura della pagina, anteprime dei link, tag per l'app
  config.js              ← LE PERSONE + opzioni + limiti (usato anche dal server)
  css/style.css          ← tutti gli stili, pensati prima per il telefono
  js/app.js              ← pagine: home con le regole, pagina persona, modulo, menu
  js/texts.js            ← TUTTI I TESTI (italiano)
  js/hero.js             ← il disegno SVG della casa
  js/avatar.js           ← avatar (foto, personaggio o segnaposto)
  js/characters.js       ← gli 11 personaggi disegnati
  js/sheet.js            ← pannelli dal basso e a tutto schermo
  js/image.js            ← rimpicciolisce le foto sul telefono prima di caricarle
  js/api.js, util.js, icons.js, demo-api.js
  sw.js, manifest.webmanifest, icons/, fonts/, avatars/
server/                  ← le regole (eseguite dalla Netlify Function)
  core.mjs               ← percorsi, permessi, prenotazioni nascoste, backup
  validate.mjs           ← controllo dei dati in ingresso
  crypto.mjs             ← sessioni firmate
  store-*.mjs            ← Netlify Blobs (produzione), file (locale), memoria (test e anteprima)
  unfurl.mjs             ← legge il titolo della pagina di un negozio
  seed.mjs               ← desideri di esempio
netlify/functions/api.mjs← punto d'ingresso Netlify per /api/*
dev-server.mjs           ← server locale (npm run dev)
tests/                   ← npm test
scripts/                 ← anteprima, icone, screenshot (strumenti per lo sviluppo)
```

Caratteri: Fredoka e Mountains of Christmas (SIL Open Font License), ospitati nel sito stesso.
Tutti i disegni sono originali, in SVG e CSS.
