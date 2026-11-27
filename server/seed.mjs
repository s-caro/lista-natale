/**
 * seed.mjs — the FIRST presents of each list, loaded the first time the site starts
 * (only for people whose list does not exist yet in the database).
 * After the first start, everyone edits their own list from the site: changing this
 * file no longer changes lists that already exist.
 * Items with `example: true` show an "Esempio" badge and can be removed in one tap
 * from the admin page. Set FEATURES.seedInitialItems = false in public/config.js to start empty.
 */
export const INITIAL_ITEMS = {
  giorgia: [
    { title: 'Spazzolino elettrico Oral-B iO 3, nero', url: 'https://amzn.eu/d/0elFnEw8', price: '60 €', note: 'Con custodia da viaggio, una testina di ricambio e dentifricio' },
  ],
  susanna: [
    { title: 'Borsa da serbatoio Kappa Tanklock 9 litri', note: 'Usata: nuova non vale la pena. Da cercare su Vinted o Subito.' },
  ],
  stella: [
    { title: 'Pistola a vapore Ariete 4137 Vaporì Jet', url: 'https://amzn.eu/d/078JJzok', price: '34 €', note: 'Bianca, con kit di accessori' },
  ],
  michele: [],
  leonardo: [],
  alessandra: [],
  stefano: [
    { title: 'Batteria DeWalt DCB184 18V XR 5Ah', url: 'https://amzn.eu/d/0bfyx1DL', note: 'Batteria agli ioni di litio con indicatore di carica a LED' },
  ],
  silvia: [],
  ludovica: [
    { title: 'Borraccia Care Bears da 1 litro', url: 'https://onelink.shein.com/62/69fjdg3ugsy3?shc=2_RFRlOOp7uOE', note: 'Rosa e blu, con manico' },
    { title: 'Federe Care Bears (2 pezzi)', url: 'https://onelink.shein.com/62/69fjehlg3ekb?shc=2_RFRlUFniCdd', note: 'Viola e rosa, in raso' },
    { title: 'Coperta in pile Care Bears con cuori', url: 'https://onelink.shein.com/62/69fjkeos8mja?shc=2_RFRRs7uhbGt' },
    { title: 'Pochette per trucchi Care Bears', url: 'https://onelink.shein.com/62/69fjpq2s58ul?shc=2_RFRRGf0a7sA', note: 'Grande, con cerniera e manico' },
    { title: 'Portafoglio Care Bears con nuvola arcobaleno', url: 'https://onelink.shein.com/62/69fjv3fsqgyy?shc=2_RFRqcIyeKdd', note: 'Corto, con cerniera' },
  ],
};
