/**
 * seed.mjs — the FIRST presents of each list, loaded the first time the site starts
 * (only for people whose list does not exist yet in the database).
 * After the first start, everyone edits their own list from the site: changing this
 * file no longer changes lists that already exist.
 * Items with `example: true` show an "Esempio" badge.
 * Set FEATURES.seedInitialItems = false in public/config.js to start empty.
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
  stefano: [],
  silvia: [],
  ludovica: [],
};
