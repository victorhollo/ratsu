// Endgame drills: the user plays the position out against full-strength Stockfish.
// Every position is checked with the Lichess tablebase (win = forced win, draw = holds with best play).

export interface Endgame {
  id: string;
  name: string;
  level: 'Aloittelija' | 'Keskitaso' | 'Edistynyt';
  fen: string;
  side: 'w' | 'b';
  goal: 'win' | 'draw';
  tip: string;
}

export const ENDGAMES: Endgame[] = [
  {
    id: 'kuningatar', name: 'Kuningatarmatti', level: 'Aloittelija', side: 'w', goal: 'win',
    fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1',
    tip: 'Kavenna kuninkaan laatikkoa ratsun hypyn päästä. Tuo oma kuningas avuksi ja varo pattia.',
  },
  {
    id: 'torni', name: 'Tornimatti', level: 'Aloittelija', side: 'w', goal: 'win',
    fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1',
    tip: 'Torni katkaisee rivin, kuningas ottaa opposition. Työnnä kuningas reunaan rivi kerrallaan.',
  },
  {
    id: 'sotilas', name: 'Sotilas läpi', level: 'Aloittelija', side: 'w', goal: 'win',
    fen: '8/8/8/3k4/8/3K4/3P4/8 b - - 0 1',
    tip: 'Kuningas sotilaan eteen ja oppositio. Säästä sotilaan siirto, kun tarvitset odotussiirron.',
  },
  {
    id: 'oppositio', name: 'Pidä tasapeli', level: 'Aloittelija', side: 'b', goal: 'draw',
    fen: '8/3k4/8/8/2KP4/8/8/8 b - - 0 1',
    tip: 'Pysy sotilaan edessä. Kun valkea kuningas tulee eteen, ota oppositio vastapäätä.',
  },
  {
    id: 'kuningatar-sotilas', name: 'Kuningatar vastaan sotilas', level: 'Keskitaso', side: 'w', goal: 'win',
    fen: '8/8/8/8/1K6/8/1pk5/6Q1 w - - 0 1',
    tip: 'Shakkaa ja pakota kuningas sotilaan eteen. Joka kerta saat siirron tuoda omaa kuningasta lähemmäs.',
  },
  {
    id: 'lucena', name: 'Lucenan asema', level: 'Keskitaso', side: 'w', goal: 'win',
    fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
    tip: 'Rakenna silta: shakki, torni neljännelle riville ja kuningas ulos. Torni suojaa sivushakeilta.',
  },
  {
    id: 'philidor', name: 'Philidorin puolustus', level: 'Keskitaso', side: 'b', goal: 'draw',
    fen: '4k3/7R/r7/4PK2/8/8/8/8 b - - 0 1',
    tip: 'Pidä torni kolmannella rivillä. Kun sotilas etenee, vie torni taakse ja shakkaa.',
  },
  {
    id: 'lahetit', name: 'Kahden lähetin matti', level: 'Edistynyt', side: 'w', goal: 'win',
    fen: '8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1',
    tip: 'Lähetit rinnakkain muodostavat seinän. Ajakaa kuningas nurkkaan kuninkaan kanssa yhdessä.',
  },
];

export const endgameById = (id: string) => ENDGAMES.find((e) => e.id === id);
