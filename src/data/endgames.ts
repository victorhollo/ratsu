// Endgame drills: the user plays the position out against full-strength Stockfish.
// Every position is checked with the Lichess tablebase (win = forced win, draw = holds with best play);
// the breakthrough has eight pieces and is a known textbook win.

export const CHAPTERS = ['Perusmatit', 'Sotilasloppupelit', 'Tornit', 'Kevyet upseerit', 'Kuningatar'] as const;
export type Chapter = (typeof CHAPTERS)[number];

export interface Endgame {
  id: string;
  name: string;
  level: 'Aloittelija' | 'Keskitaso' | 'Edistynyt';
  chapter: Chapter;
  fen: string;
  side: 'w' | 'b';
  goal: 'win' | 'draw';
  tip: string;
}

const P = 'Perusmatit', S = 'Sotilasloppupelit', T = 'Tornit', K = 'Kevyet upseerit', Q = 'Kuningatar';

export const ENDGAMES: Endgame[] = [
  {
    id: 'kuningatar', name: 'Kuningatarmatti', chapter: P, level: 'Aloittelija', side: 'w', goal: 'win',
    fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1',
    tip: 'Kavenna kuninkaan laatikkoa ratsun hypyn päästä. Tuo oma kuningas avuksi ja varo pattia.',
  },
  {
    id: 'torni', name: 'Tornimatti', chapter: P, level: 'Aloittelija', side: 'w', goal: 'win',
    fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1',
    tip: 'Torni katkaisee rivin, kuningas ottaa opposition. Työnnä kuningas reunaan rivi kerrallaan.',
  },
  {
    id: 'lahetit', name: 'Kahden lähetin matti', chapter: P, level: 'Edistynyt', side: 'w', goal: 'win',
    fen: '8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1',
    tip: 'Lähetit rinnakkain muodostavat seinän. Ajakaa kuningas nurkkaan kuninkaan kanssa yhdessä.',
  },
  {
    id: 'ratsu-lahetti', name: 'Ratsun ja lähetin matti', chapter: P, level: 'Edistynyt', side: 'w', goal: 'win',
    fen: '8/8/8/4k3/8/8/8/1N2KB2 w - - 0 1',
    tip: 'Matti onnistuu vain lähetin värisessä nurkassa. Aja kuningas reunaan ja sitten W-liikkeellä oikeaan nurkkaan.',
  },
  {
    id: 'sotilas', name: 'Sotilas läpi', chapter: S, level: 'Aloittelija', side: 'w', goal: 'win',
    fen: '8/8/8/3k4/8/3K4/3P4/8 b - - 0 1',
    tip: 'Kuningas sotilaan eteen ja oppositio. Säästä sotilaan siirto, kun tarvitset odotussiirron.',
  },
  {
    id: 'oppositio', name: 'Pidä tasapeli', chapter: S, level: 'Aloittelija', side: 'b', goal: 'draw',
    fen: '8/3k4/8/8/2KP4/8/8/8 b - - 0 1',
    tip: 'Pysy sotilaan edessä. Kun valkea kuningas tulee eteen, ota oppositio vastapäätä.',
  },
  {
    id: 'nelio', name: 'Neliösääntö', chapter: S, level: 'Aloittelija', side: 'b', goal: 'draw',
    fen: '8/8/8/4k3/P7/8/8/7K w - - 0 1',
    tip: 'Piirrä sotilaasta neliö korotusriville asti. Jos kuninkaasi astuu neliöön, saat sotilaan kiinni.',
  },
  {
    id: 'avainruudut', name: 'Avainruudut', chapter: S, level: 'Keskitaso', side: 'w', goal: 'win',
    fen: '8/8/4k3/8/3K4/8/4P3/8 w - - 0 1',
    tip: 'Sotilas voittaa, kun kuningas pääsee kahden rivin päähän sen eteen. Ota oppositio ennen kuin työnnät.',
  },
  {
    id: 'kolmiointi', name: 'Kolmiointi', chapter: S, level: 'Edistynyt', side: 'w', goal: 'win',
    fen: '8/2k5/2p5/2P5/3K4/8/8/8 w - - 0 1',
    tip: 'Kiertämällä kolmion menetät yhden tempon ja jätät vuoron mustalle. Sen kuningas joutuu väistämään.',
  },
  {
    id: 'kaukainen', name: 'Kaukainen vapaasotilas', chapter: S, level: 'Keskitaso', side: 'w', goal: 'win',
    fen: '8/8/3k4/6p1/P2K2P1/8/8/8 w - - 0 1',
    tip: 'Työnnä a-sotilasta: musta kuningas joutuu lähtemään sen perään. Sillä välin syöt toisen sivun sotilaat.',
  },
  {
    id: 'lapimurto', name: 'Läpimurto', chapter: S, level: 'Edistynyt', side: 'w', goal: 'win',
    fen: '6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1',
    tip: 'Keskimmäinen sotilas uhrautuu ensin. Kun musta lyö, toinen reunasotilas murtautuu läpi.',
  },
  {
    id: 'lucena', name: 'Lucenan asema', chapter: T, level: 'Keskitaso', side: 'w', goal: 'win',
    fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
    tip: 'Rakenna silta: shakki, torni neljännelle riville ja kuningas ulos. Torni suojaa sivushakeilta.',
  },
  {
    id: 'philidor', name: 'Philidorin puolustus', chapter: T, level: 'Keskitaso', side: 'b', goal: 'draw',
    fen: '4k3/7R/r7/4PK2/8/8/8/8 b - - 0 1',
    tip: 'Pidä torni kolmannella rivillä. Kun sotilas etenee, vie torni taakse ja shakkaa.',
  },
  {
    id: 'vancura', name: 'Vančuran asema', chapter: T, level: 'Edistynyt', side: 'b', goal: 'draw',
    fen: 'R7/6k1/P4r2/8/8/8/6K1/8 b - - 0 1',
    tip: 'Torni hyökkää sotilaaseen sivulta ja pysyy sen rivillä. Valkea torni on jumissa sotilaan edessä.',
  },
  {
    id: 'katkaise', name: 'Katkaise kuningas', chapter: T, level: 'Keskitaso', side: 'w', goal: 'win',
    fen: '7r/8/5k2/8/2P5/2K5/8/3R4 w - - 0 1',
    tip: 'Pidä musta kuningas linjan takana tornilla. Kuningas ja sotilas etenevät yhdessä.',
  },
  {
    id: 'takana', name: 'Torni sotilaan takana', chapter: T, level: 'Edistynyt', side: 'w', goal: 'win',
    fen: '8/6k1/r7/P7/8/7P/6K1/R7 w - - 0 1',
    tip: 'Torni vapaasotilaan takana on aktiivinen, mustan torni sen edessä passiivinen. Käytä toista sotilasta ja kuningasta.',
  },
  {
    id: 'vaara-lahetti', name: 'Väärän värinen lähetti', chapter: K, level: 'Aloittelija', side: 'b', goal: 'draw',
    fen: '7k/8/8/6KP/8/5B2/8/8 b - - 0 1',
    tip: 'Lähetti ei hallitse korotusruutua. Pysy nurkassa, niin valkea ei pääse eteenpäin ilman pattia.',
  },
  {
    id: 'ratsu-sotilas', name: 'Ratsu pysäyttää sotilaan', chapter: K, level: 'Keskitaso', side: 'w', goal: 'draw',
    fen: '8/8/8/8/2k5/1p6/8/3NK3 w - - 0 1',
    tip: 'Ratsu vartioi ruutua sotilaan edessä. Shakit voittavat aikaa, kunnes oma kuningas ehtii apuun.',
  },
  {
    id: 'kuningatar-sotilas', name: 'Kuningatar vastaan sotilas', chapter: Q, level: 'Keskitaso', side: 'w', goal: 'win',
    fen: '8/8/8/8/1K6/8/1pk5/6Q1 w - - 0 1',
    tip: 'Shakkaa ja pakota kuningas sotilaan eteen. Joka kerta saat siirron tuoda omaa kuningasta lähemmäs.',
  },
  {
    id: 'kuningatar-c', name: 'Pattitemppu', chapter: Q, level: 'Edistynyt', side: 'b', goal: 'draw',
    fen: '7K/8/8/8/8/3Q4/2p5/1k6 w - - 0 1',
    tip: 'C-sotilaan kanssa kuningas menee nurkkaan: jos kuningatar lyö sotilaan, tulee patti.',
  },
];

export const endgameById = (id: string) => ENDGAMES.find((e) => e.id === id);
