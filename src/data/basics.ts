// "Perusteet": the rules of chess in 8 short lessons, each ending in 3 tasks on the board.
// A task accepts the listed SAN moves; the tokens '#', '+' and 'x' accept any mate, check or capture.
// check-content plays every task through chess.js, so a typo in a position fails the build.

export interface BasicTask {
  q: string;
  fen: string;
  ok: string[];
  hint: string;
}

export interface BasicLesson {
  id: string;
  title: string;
  points: string[];
  tasks: BasicTask[];
}

export const BASICS: BasicLesson[] = [
  {
    id: 'lauta',
    title: 'Lauta ja koordinaatit',
    points: [
      'Laudalla on 64 ruutua. Pystyrivit ovat a–h ja vaakarivit 1–8.',
      'Ruudun nimi on kirjain ja numero, esimerkiksi e4.',
      'Valkea aloittaa aina. Valkean puoli on rivit 1 ja 2.',
    ],
    tasks: [
      { q: 'Siirrä sotilas ruutuun e4.', fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', ok: ['e4'], hint: 'e-rivi, neljäs ruutu alhaalta.' },
      { q: 'Siirrä ratsu ruutuun c3.', fen: '4k3/8/8/8/8/8/8/1N2K3 w - - 0 1', ok: ['Nc3'], hint: 'c-rivi, kolmas ruutu alhaalta.' },
      { q: 'Siirrä torni ruutuun a5.', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', ok: ['Ra5'], hint: 'Torni kulkee suoraan ylös a-riviä.' },
    ],
  },
  {
    id: 'torni',
    title: 'Torni',
    points: [
      'Torni liikkuu suoraan: ylös, alas tai sivuille niin pitkälle kuin haluaa.',
      'Se ei hyppää nappuloiden yli.',
      'Nappula lyödään siirtymällä sen ruutuun.',
    ],
    tasks: [
      { q: 'Lyö musta ratsu tornilla.', fen: '4k3/8/8/8/3n4/8/8/3RK3 w - - 0 1', ok: ['Rxd4'], hint: 'Ratsu on samalla pystyrivillä kuin torni.' },
      { q: 'Siirrä torni seitsemännelle riville.', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', ok: ['Ra7'], hint: 'Ylös a-riviä ruutuun a7.' },
      { q: 'Anna shakki tornilla.', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', ok: ['+'], hint: 'Shakki tarkoittaa, että hyökkäät kuninkaaseen.' },
    ],
  },
  {
    id: 'lahetti',
    title: 'Lähetti ja kuningatar',
    points: [
      'Lähetti liikkuu vinottain ja pysyy aina samanvärisillä ruuduilla.',
      'Kuningatar liikkuu kuin torni ja lähetti yhdessä. Se on vahvin nappula.',
    ],
    tasks: [
      { q: 'Lyö ratsu lähetillä.', fen: '4k3/8/8/8/8/2n5/8/B3K3 w - - 0 1', ok: ['Bxc3'], hint: 'Lähetti kulkee vinottain kohti c3:a.' },
      { q: 'Lyö torni kuningattarella.', fen: '4k2r/8/8/8/8/8/8/Q3K3 w - - 0 1', ok: ['Qxh8+'], hint: 'Pitkä vinolinja a1–h8.' },
      { q: 'Anna shakki lähetillä.', fen: '4k3/8/8/8/8/8/8/3BK3 w - - 0 1', ok: ['+'], hint: 'Etsi vinolinja, joka päättyy kuninkaaseen.' },
    ],
  },
  {
    id: 'ratsu',
    title: 'Ratsu',
    points: [
      'Ratsu liikkuu L-kirjaimen muotoisesti: kaksi ruutua yhteen suuntaan ja yksi sivulle.',
      'Ratsu on ainoa nappula, joka hyppää muiden yli.',
    ],
    tasks: [
      { q: 'Siirrä ratsu ruutuun f3.', fen: '4k3/8/8/8/8/8/8/4K1N1 w - - 0 1', ok: ['Nf3'], hint: 'Kaksi ylös ja yksi vasemmalle.' },
      { q: 'Lyö sotilas ratsulla.', fen: '4k3/8/8/4p3/8/5N2/8/4K3 w - - 0 1', ok: ['Nxe5'], hint: 'Kaksi ylös ja yksi vasemmalle.' },
      { q: 'Hyökkää yhtä aikaa kuninkaaseen ja torniin.', fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', ok: ['Nc7+'], hint: 'Ruudusta c7 ratsu hyökkää sekä a8:aan että e8:aan.' },
    ],
  },
  {
    id: 'sotilas',
    title: 'Sotilas ja kuningas',
    points: [
      'Sotilas kulkee yhden ruudun eteenpäin. Ensimmäisellä siirrollaan se voi kulkea kaksi.',
      'Sotilas lyö vinottain eteenpäin, ei suoraan.',
      'Kuningas liikkuu yhden ruudun mihin suuntaan tahansa.',
    ],
    tasks: [
      { q: 'Siirrä d-sotilas kaksi ruutua.', fen: '4k3/8/8/8/8/8/3P4/4K3 w - - 0 1', ok: ['d4'], hint: 'Ensimmäinen siirto saa olla kaksi ruutua.' },
      { q: 'Lyö ratsu sotilaalla.', fen: '4k3/8/8/2n1p3/3P4/8/8/4K3 w - - 0 1', ok: ['dxc5'], hint: 'Sotilas lyö vinottain.' },
      { q: 'Lyö sotilas kuninkaalla.', fen: '4k3/8/8/8/8/8/3p4/4K3 w - - 0 1', ok: ['Kxd2'], hint: 'Kuningas liikkuu yhden ruudun, myös vinottain.' },
    ],
  },
  {
    id: 'matti',
    title: 'Shakki ja matti',
    points: [
      'Shakissa kuningas on uhattuna. Silloin uhka on poistettava heti.',
      'Matti on shakki, josta ei pääse pois. Matti voittaa pelin.',
    ],
    tasks: [
      { q: 'Kuningas on shakissa. Lyö uhkaaja.', fen: '4k3/8/8/8/8/8/4r3/4K3 w - - 0 1', ok: ['Kxe2'], hint: 'Torni on kuninkaan vieressä eikä kukaan puolusta sitä.' },
      { q: 'Anna matti yhdellä siirrolla.', fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', ok: ['#'], hint: 'Mustan kuninkaan omat sotilaat sulkevat sen takariville.' },
      { q: 'Anna matti kuningattarella.', fen: '7k/8/6K1/8/8/8/8/Q7 w - - 0 1', ok: ['#'], hint: 'Oma kuningas vartioi g7:ää ja h7:ää.' },
    ],
  },
  {
    id: 'erikoiset',
    title: 'Linnoitus, ohestalyönti ja korotus',
    points: [
      'Linnoituksessa kuningas siirtyy kaksi ruutua tornia kohti ja torni hyppää sen yli. Kumpikaan ei saa olla liikkunut.',
      'Ohestalyönti: kun sotilas kulkee kaksi ruutua vastustajan sotilaan viereen, sen voi lyödä heti kuin se olisi kulkenut yhden.',
      'Sotilas, joka pääsee viimeiselle riville, korotetaan, yleensä kuningattareksi.',
    ],
    tasks: [
      { q: 'Linnoittaudu.', fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', ok: ['O-O', 'O-O-O'], hint: 'Siirrä kuningasta kaksi ruutua tornia kohti.' },
      { q: 'Musta siirsi d-sotilasta kaksi ruutua. Lyö se ohestalyönnillä.', fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', ok: ['exd6'], hint: 'Siirrä e5-sotilas ruutuun d6.' },
      { q: 'Korota sotilas kuningattareksi.', fen: '4k3/P7/8/8/8/8/8/4K3 w - - 0 1', ok: ['a8=Q+'], hint: 'Siirrä sotilas ruutuun a8 ja valitse kuningatar.' },
    ],
  },
  {
    id: 'tasapeli',
    title: 'Tasapeli',
    points: [
      'Patti: vuorossa olevalla ei ole yhtään laillista siirtoa, eikä se ole shakissa. Peli päättyy tasan.',
      'Tasan päättyy myös, jos kummallakaan ei ole tarpeeksi nappuloita mattiin, tai sama asema toistuu kolme kertaa.',
      'Kun olet voitolla, anna aina vastustajalle siirto. Varo pattia.',
    ],
    tasks: [
      { q: 'Anna matti, älä pattia.', fen: 'k7/8/2K5/8/8/8/8/1Q6 w - - 0 1', ok: ['#'], hint: 'Oma kuningas suojaa b7:ää.' },
      { q: 'Lyö viimeinen sotilas, niin peli on tasan.', fen: '4k3/8/8/8/8/8/4p3/4K3 w - - 0 1', ok: ['Kxe2'], hint: 'Pelkät kuninkaat eivät voi antaa mattia.' },
      { q: 'Anna matti, älä pattia.', fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1', ok: ['#'], hint: 'Kuningatar g7:ään oman kuninkaan suojassa.' },
    ],
  },
];

export const basicsDone = (p: Record<string, true>) => BASICS.filter((l) => p[l.id]).length;
export const nextBasic = (p: Record<string, true>) => BASICS.find((l) => !p[l.id]);

/** Does a played SAN answer the task? */
export function answers(t: BasicTask, san: string) {
  return t.ok.some((o) => (o === '#' ? san.endsWith('#') : o === '+' ? /[+#]$/.test(san) : o === 'x' ? san.includes('x') : o === san));
}
