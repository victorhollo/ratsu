// Beginner glossary: chess words in lesson texts get a dotted underline; pressing one opens a short
// explanation and a small board. `stem` matches the start of a word, so inflected forms work too.
// No imports: check-content loads this file with node and checks every position.

export interface Term {
  stem: string;
  word: string;
  text: string;
  fen: string;
}

export const GLOSSARY: Term[] = [
  { stem: 'haaruk', word: 'Haarukka', text: 'Yksi nappula hyökkää kahteen kohteeseen yhtä aikaa. Vastustaja ehtii pelastaa vain toisen.', fen: 'r3k3/2N5/8/8/8/8/8/4K3 b - - 0 1' },
  { stem: 'kiinnit', word: 'Kiinnitys', text: 'Nappula ei voi liikkua, koska sen takana on arvokkaampi nappula tai kuningas.', fen: '4k3/8/8/1b6/8/3N4/8/5K2 w - - 0 1' },
  { stem: 'vapaasotila', word: 'Vapaasotilas', text: 'Sotilas, jonka edessä tai viereisillä riveillä ei ole vastustajan sotilaita. Se voi edetä korotukseen.', fen: '4k3/8/8/3P4/8/8/8/4K3 w - - 0 1' },
  { stem: 'linnoit', word: 'Linnoitus', text: 'Kuningas siirtyy kaksi ruutua tornia kohti ja torni hyppää sen yli. Kuningas pääsee turvaan.', fen: 'r4rk1/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 w - - 0 1' },
  { stem: 'patti', word: 'Patti', text: 'Vuorossa olevalla ei ole laillista siirtoa, eikä se ole shakissa. Peli päättyy tasan.', fen: 'k7/8/1Q6/8/8/8/8/4K3 b - - 0 1' },
  { stem: 'paljastet', word: 'Paljastettu hyökkäys', text: 'Nappula siirtyy pois linjalta, ja sen takana oleva lähetti, torni tai kuningatar pääsee hyökkäämään.', fen: '4k3/8/8/8/4N3/8/8/4RK2 w - - 0 1' },
  { stem: 'takarivi', word: 'Takarivimatti', text: 'Torni tai kuningatar antaa matin takarivillä, koska kuninkaan omat sotilaat estävät pakenemisen.', fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1' },
  { stem: 'ohestaly', word: 'Ohestalyönti', text: 'Kun sotilas kulkee kaksi ruutua vastustajan sotilaan viereen, sen voi lyödä heti kuin se olisi kulkenut yhden.', fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1' },
  { stem: 'korot', word: 'Korotus', text: 'Sotilas, joka pääsee viimeiselle riville, vaihdetaan toiseksi nappulaksi, yleensä kuningattareksi.', fen: '4k3/P7/8/8/8/8/8/4K3 w - - 0 1' },
  { stem: 'avoi', word: 'Avoin linja', text: 'Pystyrivi, jolla ei ole sotilaita. Torni on siellä vahvimmillaan.', fen: '6k1/pp3ppp/8/8/8/8/PP3PPP/3R2K1 w - - 0 1' },
  { stem: 'kehity', word: 'Kehitys', text: 'Ratsujen ja lähettien siirtäminen pois lähtöruuduistaan avauksessa, jotta ne pääsevät peliin.', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4' },
  { stem: 'vartaa', word: 'Varras', text: 'Hyökkäys arvokkaaseen nappulaan, jonka takana on toinen. Kun etummainen väistää, takana oleva lyödään.', fen: '7q/8/5k2/8/8/8/1B6/4K3 b - - 0 1' },
];
