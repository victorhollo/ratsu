let db: Record<string, [string, string]> | null = null;
let loading: Promise<Record<string, [string, string]>> | null = null;

export const epd = (fen: string) => fen.split(' ').slice(0, 4).join(' ');

export function loadOpenings() {
  if (db) return Promise.resolve(db);
  if (!loading) {
    loading = fetch(`${import.meta.env.BASE_URL}data/openings.json`)
      .then((r) => r.json())
      .then((j) => (db = j));
  }
  return loading;
}

export function lookupOpening(fen: string): { eco: string; name: string } | null {
  const hit = db?.[epd(fen)];
  return hit ? { eco: hit[0], name: hit[1] } : null;
}

/** Finnish-friendly translation of the most common opening family names. */
const FI: Record<string, string> = {
  'Sicilian Defense': 'Sisilialainen puolustus',
  'French Defense': 'Ranskalainen puolustus',
  'Caro-Kann Defense': 'Caro-Kann',
  'Italian Game': 'Italialainen peli',
  'Ruy Lopez': 'Espanjalainen peli',
  "Queen's Gambit Declined": 'Kuningattaren gambiitti (hylätty)',
  "Queen's Gambit Accepted": 'Kuningattaren gambiitti (vastaanotettu)',
  "Queen's Gambit": 'Kuningattaren gambiitti',
  'Slav Defense': 'Slaavilainen puolustus',
  "King's Indian Defense": 'Kuninkaan-intialainen puolustus',
  'London System': 'Lontoon systeemi',
  'Scandinavian Defense': 'Skandinaavinen puolustus',
  'English Opening': 'Englantilainen avaus',
  'Scotch Game': 'Skotlantilainen peli',
  "King's Gambit": 'Kuninkaan gambiitti',
  'Petrov\'s Defense': 'Petrovin puolustus',
  'Pirc Defense': 'Pirc-puolustus',
  'Modern Defense': 'Moderni puolustus',
  'Dutch Defense': 'Hollantilainen puolustus',
  'Nimzo-Indian Defense': 'Nimzo-intialainen puolustus',
  "Queen's Indian Defense": 'Kuningattaren-intialainen puolustus',
  'Grünfeld Defense': 'Grünfeld-puolustus',
  'Alekhine Defense': 'Aljehinin puolustus',
  'Vienna Game': 'Wienin peli',
  'Four Knights Game': 'Neljän ratsun peli',
  'Philidor Defense': 'Philidorin puolustus',
  'Bishop\'s Opening': 'Lähettiavaus',
  'Two Knights Defense': 'Kahden ratsun puolustus',
};

export function fiOpeningName(name: string): string {
  const [family, rest] = name.split(': ');
  const fi = FI[family];
  if (!fi) return name;
  return rest ? `${fi}: ${rest}` : fi;
}
