/**
 * texts.js — every text shown on the site, in one place (Italian).
 * Change the words here; never in the other files.
 * {name}, {n}, {days}... are placeholders filled in by the code.
 */
export const T = {
  siteName: 'Mamma, ho perso la lista!',
  siteShort: 'Lista di Natale',
  heroTitle: 'Mamma, ho perso\nla lista!',
  heroSub: 'Soli in casa con le nostre liste dei desideri',
  welcome:
    'Benvenuti nella casa più addobbata del quartiere. Qui ognuno scrive i regali che sogna; gli altri sbirciano e, zitti zitti, prenotano.',
  countdownTitle: 'Mancano a Natale',
  countdownUnits: { d: 'giorni', h: 'ore', m: 'minuti', s: 'secondi' },
  countdownToday: 'È Natale! Aprite i pacchi!',
  rulesTitle: 'Le regole della casa',
  rulesIntro: 'Poche regole, zero trappole (quasi).',
  rules: [
    { icon: 'lock', title: 'Entra con il codice', text: 'Il codice di famiglia apre la porta. Il telefono può ricordarlo per te.', passcode: true },
    { icon: 'gift', title: 'Dicci chi sei', text: 'Tocca «Chi sei?» in basso e scegli la tua faccia. Il telefono se lo ricorda.' },
    { icon: 'edit', title: 'Scrivi la tua lista', text: 'Solo tu puoi aggiungere, modificare, riordinare ed eliminare i tuoi desideri.' },
    { icon: 'family', title: 'Sbircia le liste degli altri', text: 'Apri il menu «Famiglia» in basso e tocca una faccia per vedere la sua lista.' },
    { icon: 'gift', title: 'Prenota in segreto', text: 'Premi «Lo compro io!»: gli altri lo vedono, il festeggiato no. Puoi annullare solo le tue prenotazioni.', reservations: true },
    { icon: 'snow', title: 'Niente sbirciate', text: 'Si gioca sulla fiducia: non fingerti un fratello per spiare chi ti regala cosa. Babbo Natale vede tutto.', reservations: true },
  ],
  rulesCta: 'Apri le liste della famiglia',
  editedBy: (names) => `Questa lista la curano anche ${names}.`,
  itemsCount: (n) => (n === 1 ? '1 desiderio' : `${n} desideri`),
  footer: 'Fatto in casa, con molte lucine e zero trappole vere.',

  // navigation
  navHome: 'Casa',
  navFamily: 'Famiglia',
  navMine: 'La mia lista',
  navLogin: 'Chi sei?',
  navSnowOn: 'Neve sì',
  navSnowOff: 'Neve no',
  navMusicOn: 'Musica sì',
  navMusicOff: 'Musica no',
  menuTitle: 'Dove andiamo?',
  close: 'Chiudi',
  skip: 'Vai al contenuto',

  // gate (family passcode)
  gateTitle: 'Chi bussa?',
  gateText: 'Questa casa è solo per la famiglia. Scrivi il codice di famiglia.',
  gateLabel: 'Codice di famiglia',
  gateButton: 'Entra',
  gateWrong: 'Codice sbagliato. Riprova!',

  // who are you (no PIN: honour system)
  whoTitle: 'Chi sei?',
  whoText: 'Scegli la tua faccia: potrai modificare la tua lista e prenotare i regali degli altri. Il telefono se lo ricorda.',
  hello: (name) => `Ciao ${name}!`,
  switchPerson: (name) => `Non sei ${name}? Cambia persona`,
  tooMany: 'Troppi tentativi. Riprova tra qualche minuto.',

  // person page
  taglineDefault: 'Quest’anno niente marachelle. Quasi.',
  taglineEdit: 'Cambia frase',
  taglineLabel: 'La tua frase di Natale',
  share: 'Condividi',
  shareText: (name) => `La lista di Natale di ${name}`,
  linkCopied: 'Link copiato!',
  add: 'Aggiungi un desiderio',
  addShort: 'Aggiungi',
  sortLabel: 'Ordina',
  sortCustom: 'Predefinito',
  sortPriority: 'Prima gli indispensabili',
  sortPriceAsc: 'Prezzo: dal più basso',
  sortPriceDesc: 'Prezzo: dal più alto',
  filterAll: 'Tutti',
  filterMust: 'Indispensabili',
  filterNice: 'Se capita',
  filterLabel: 'Filtra per priorità',
  priceMaxLabel: 'Prezzo massimo',
  priceAny: 'Qualsiasi',
  emptyOwner: 'La tua lista è vuota come il frigo il 26 dicembre. Aggiungi il primo desiderio!',
  emptyOther: (name) => `Ancora nessun desiderio: ${name} ci sta pensando. O forse vuole solo carbone?`,
  emptyFilter: 'Nessun desiderio con questi filtri.',
  mustHave: 'Indispensabile',
  niceToHave: 'Se capita',
  example: 'Esempio',
  openShop: 'Vedi nel negozio',
  edit: 'Modifica',
  delete: 'Elimina',
  moveUp: 'Sposta su',
  moveDown: 'Sposta giù',
  confirmDelete: 'Eliminare questo desiderio?',
  yesDelete: 'Sì, elimina',
  cancel: 'Annulla',

  // reservations (never shown to the list owner)
  reserve: 'Lo compro io!',
  reservedByMe: 'Lo compri tu',
  reservedBy: (name) => `Lo compra ${name}`,
  unreserve: 'Annulla prenotazione',
  reserveLogin: 'Dicci chi sei per prenotare',
  secretNote: 'Shh! Le prenotazioni sono invisibili al proprietario della lista.',

  // item form
  formAddTitle: 'Nuovo desiderio',
  formEditTitle: 'Modifica desiderio',
  fTitle: 'Cosa desideri?',
  fTitlePh: 'Es. Sciarpa a righe',
  fLink: 'Link al negozio',
  fLinkPh: 'https://…',
  fLinkHint: 'Incolla un link: proviamo a riempire il titolo da soli.',
  fPrice: 'Prezzo o fascia',
  fPricePh: 'Es. 25 oppure 20-30',
  fNote: 'Note (taglia, colore…)',
  fNotePh: 'Es. Taglia M, blu',
  fPriority: 'Priorità',
  fImage: 'Immagine',
  fImagePick: 'Scegli una foto',
  fImageUrl: 'oppure link a un’immagine',
  fImageRemove: 'Togli immagine',
  fImageTooBig: 'Immagine troppo grande anche dopo la compressione.',
  fImageBadType: 'Usa una foto JPG, PNG o WebP.',
  fImageWorking: 'Sto rimpicciolendo la foto…',
  optional: 'facoltativo',
  save: 'Salva',
  saving: 'Salvo…',
  saved: 'Salvato!',
  titleFetched: 'Titolo trovato dal link ✔',

  // errors
  offline: 'Sei offline: puoi leggere le liste, ma per modificare serve la connessione.',
  offlineShort: 'Offline',
  errGeneric: 'Ops, qualcosa è andato storto. Riprova.',
  errForbidden: 'Non puoi modificare questa lista.',
  errValidation: 'Controlla i campi evidenziati.',
  errTitle: 'Serve un titolo.',
  errUrl: 'Il link deve iniziare con https:// o http://',
  errTooLong: 'Testo troppo lungo.',
  errFull: 'La lista è piena!',
  notFound: 'Questa porta non porta da nessuna parte. Torna a casa!',

  // backup
  backup: 'Scarica un backup delle liste',

  // install
  installHint: 'Aggiungi alla schermata Home per aprirla come un’app.',

  // demo preview only
  demoBanner: 'Anteprima: dati di esempio, niente viene salvato.',
  demoViewAs: 'Guarda come',
  demoNobody: 'nessuno',
};
