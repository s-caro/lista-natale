# 🎄 Mamma, ho perso la lista! · La lista di Natale della famiglia

Un piccolo sito pensato per il telefono, per la famiglia: 9 fratelli e sorelle, più Marco e il piccolo Valentino. La homepage spiega le
regole; ogni persona ha la sua pagina con la sua lista dei desideri. Chiunque abbia il link
può leggere tutte le liste, ma solo il proprietario può modificare la propria. Gli altri possono
prenotare in segreto un regalo con «Lo compro io!», così nessuno compra due volte la stessa
cosa, e il proprietario non lo scopre mai.

- **Sito:** HTML, CSS e JavaScript semplici, nella cartella `public/`. Non serve nessuna compilazione e la homepage pesa circa 200 KB.
- **Server:** un solo Cloudflare Worker (`worker/index.mjs`) che applica le regole scritte in `server/core.mjs`.
- **Database:** Cloudflare KV, gratuito e incluso in Cloudflare. Viene creato da solo al primo deploy.
- **Costo:** 0 € con il piano gratuito di Cloudflare, senza carta di credito. Le pubblicazioni del codice sono illimitate e non consumano niente; il limite giornaliero (100.000 letture e 1.000 salvataggi al giorno) è molto più di quanto serve a 11 persone.

Gli screenshot a 390 px sono in `docs/screenshots/`.

---

## GitHub e database: cosa si aggiorna da solo?

- **GitHub contiene solo il codice** del sito. Quando carichi una modifica al codice su GitHub, Cloudflare ripubblica il sito da solo in circa un minuto.
- **I dati non sono su GitHub.** Le liste, le prenotazioni e le foto stanno in Cloudflare KV. Si aggiornano **subito**, ogni volta che qualcuno salva dal telefono, e tutti vedono le modifiche al successivo caricamento della pagina.
- Ripubblicare il codice **non cancella e non tocca i dati**.

---

## Perché Cloudflare (breve confronto)

Il sito all'inizio era su Netlify. Il piano gratuito di Netlify ora conta dei «crediti»: 300 al mese, e **ogni pubblicazione del codice ne costa 15**. Con una decina di modifiche in tre giorni se n'era già usata metà. Netlify non addebita mai niente sul piano gratuito, ma quando i crediti finiscono **mette in pausa il sito** fino al mese dopo, e il mese di fatturazione finiva il 26 dicembre. Per questo il sito è passato a Cloudflare.

| Opzione | Gratis per sempre | Configurazione | Note |
|---|---|---|---|
| **Cloudflare Workers + KV** ✅ | sì, senza carta | **1 account (collegato a GitHub)**, nessuna variabile | pubblicazioni illimitate e gratuite; **consigliato** |
| Netlify Functions + Blobs | sì, ma 300 crediti al mese e 15 per ogni pubblicazione | 1 account | il sito va in pausa se finiscono i crediti |
| Google Sheets + Apps Script | sì | 1 foglio + script da pubblicare | niente foto (limite di 50.000 caratteri per cella) e chi apre il foglio vede le prenotazioni |
| Supabase / Firebase | sì (Supabase va in pausa dopo 1 settimana senza uso) | 2 account, regole di sicurezza | più da imparare |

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

## 2. Pubblicarlo su Cloudflare, passo per passo

1. **Il codice è già su GitHub** nel repository privato `lista-natale`.
2. **Crea l'account Cloudflare.** Vai su [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) e registrati (gratis, nessuna carta richiesta). Conferma l'email.
3. **Collega il repository.** Nel menu a sinistra apri **Compute (Workers) → Workers & Pages**, clicca **Create** e scegli **Import a repository**. Collega GitHub, autorizza Cloudflare a vedere `lista-natale` e selezionalo.
4. **Non cambiare niente** nella pagina di configurazione: Cloudflare legge da solo `wrangler.jsonc` (comando di deploy `npx wrangler deploy`). Clicca **Create and deploy** / **Deploy**.
5. Dopo circa un minuto il sito è online a un indirizzo come `https://lista-natale.<tuo-nome>.workers.dev`.
6. **Il database (KV) si crea da solo** al primo deploy. Se invece il deploy fallisce con un errore su `WISHLIST` o KV: vai in **Storage & Databases → Workers KV → Create**, chiamalo `lista-natale-db`; poi apri il Worker → **Settings → Bindings → Add → KV namespace**, nome della variabile `WISHLIST`, scegli `lista-natale-db`, salva e ripubblica.
7. **Anteprime dei link:** in `public/index.html` `og:image` e `og:url` devono puntare all'indirizzo completo del sito (WhatsApp e Telegram lo vogliono completo).

Da quel momento, ogni modifica al codice che carichi su GitHub viene pubblicata da sola e gratis.

**Variabili: non serve nessuna.** Solo se un giorno vuoi un codice d'ingresso per la famiglia, nel Worker apri **Settings → Variables and Secrets → Add** e aggiungi `FAMILY_PASSCODE` (il codice) e `SESSION_SECRET` (un testo casuale di almeno 32 caratteri), di tipo **Secret**. Stanno solo lì, mai nel codice.

### Il vecchio sito su Netlify

`netlify.toml` contiene `ignore = "exit 0"`: Netlify non ripubblica più niente e quindi non consuma crediti. Il vecchio sito resta visibile finché non lo elimini (**Project configuration → Delete project**). Fallo solo dopo aver controllato che su Cloudflare ci siano tutte le liste.

### Provare la versione Cloudflare in locale

```bash
npm install
npm run cf:dev              # apri http://localhost:8787
```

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
- **Backup completo**, comprese prenotazioni e foto: nel pannello di Cloudflare apri **Storage & Databases → Workers KV**, apri l'archivio del sito e scarica le voci che ti servono (`member/<nome>`, `img/...`). Da riga di comando: `npx wrangler kv key list --binding WISHLIST --remote` e poi `npx wrangler kv key get "member/giorgia" --binding WISHLIST --remote > giorgia.json`.

## 8. Ricominciare da zero (per esempio il prossimo Natale)

- **Tutto:** nel pannello di Cloudflare apri **Storage & Databases → Workers KV**, apri l'archivio del sito ed elimina tutte le voci. Il sito riparte come nuovo, con i regali di `server/seed.mjs` se `seedInitialItems` è `true`.

## 9. Quanto è sicuro? (risposta onesta)

Questo sistema **mantiene onesti i familiari onesti**. **Non** è fatto per resistere a un attaccante determinato.

- Cosa fa: tutti i controlli (modifiche solo del proprietario, prenotazioni nascoste al festeggiato) avvengono **sul server**, mai solo nel browser: il server non manda mai le prenotazioni al proprietario della lista. Le sessioni sono cookie non leggibili dagli script. Tutti i testi scritti dagli utenti vengono resi innocui (niente XSS). I link devono essere `http(s)`. Delle foto caricate si controllano il tipo reale e la dimensione. Le richieste da altri siti vengono rifiutate, ed è attiva una Content-Security-Policy rigida. Le prenotazioni si vedono solo dopo aver scelto chi sei, e mai sulla propria lista.
- Cosa non fa: senza codice di famiglia **le liste sono leggibili da chiunque abbia il link**. Senza PIN, **chiunque può dire di essere chiunque**: un fratello potrebbe fingersi un altro per modificare una lista non sua, o per sbirciare le prenotazioni sulla propria. Il sito si fida della famiglia. **Non salvare qui niente di privato.**
- Il riempimento automatico del titolo da un link legge solo pagine pubbliche `http(s)`, rifiuta indirizzi locali o privati e rinuncia dopo 4 secondi. Molti grandi negozi lo bloccano: in quel caso si scrive il titolo a mano.

## Struttura delle cartelle

```
public/                  ← il sito (Cloudflare pubblica questa cartella)
  _headers               ← intestazioni di sicurezza per Cloudflare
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
server/                  ← le regole (eseguite dal Cloudflare Worker)
  core.mjs               ← percorsi, permessi, prenotazioni nascoste, backup
  validate.mjs           ← controllo dei dati in ingresso
  crypto.mjs             ← sessioni firmate
  store-*.mjs            ← Cloudflare KV (produzione), Netlify Blobs (vecchio), file (locale), memoria (test e anteprima)
  unfurl-core.mjs, unfurl.mjs ← legge il titolo della pagina di un negozio
  seed.mjs               ← desideri di esempio
worker/index.mjs         ← punto d'ingresso Cloudflare (sito + /api/*)
wrangler.jsonc           ← configurazione Cloudflare (nome, cartella del sito, KV)
netlify/functions/api.mjs, netlify.toml ← vecchia versione Netlify, non più pubblicata
dev-server.mjs           ← server locale (npm run dev)
tests/                   ← npm test
scripts/                 ← anteprima, icone, screenshot (strumenti per lo sviluppo)
```

Caratteri: Fredoka e Mountains of Christmas (SIL Open Font License), ospitati nel sito stesso.
Tutti i disegni sono originali, in SVG e CSS.
