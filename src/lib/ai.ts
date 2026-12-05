// Optional AI coach (Claude) – runs directly from the browser with the user's own API key.
import Anthropic from '@anthropic-ai/sdk';
import { CLS_INFO, PHASE_FI, formatScore, type GameAnalysis } from './analysis';
import type { Color } from './chessutil';
import type { Profile } from './coach';
import { formatLine, uciLineToSan } from './chessutil';

export const AI_MODELS = [
  { id: 'claude-opus-5-5', name: 'Claude Opus 5.5', desc: 'Paras valmennuslaatu', price: '$4 / $20', fallbacks: true },
  { id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', desc: 'Hyvä laatu, puolet halvempi', price: '$2 / $10', fallbacks: true },
  { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', desc: 'Nopein ja halvin', price: '$0.10 / $0.50', fallbacks: false },
] as const;

export interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

export class CoachError extends Error {}

const SYSTEM_BASE = `Olet Ratsu-sovelluksen shakkivalmentaja. Pelaaja kysyy sinulta omista peleistään ja shakista yleensä.

Periaatteet:
- Vastaa aina suomeksi, selkeästi ja kannustavasti, mutta rehellisesti. Puhuttele pelaajaa sinuna.
- Analyysin faktat (arviot, parhaat siirrot, muunnelmat) tulevat Stockfish-moottorilta ja ne annetaan alla. Luota niihin äläkä laske pitkiä muunnelmia itse. Jos tarvittaisiin muunnelma, jota ei ole annettu, kerro että sen voi tarkistaa analyysilaudan moottorilla.
- Selitä siirtojen taustalla olevat ideat ja suunnitelmat: miksi siirto on hyvä tai huono, mikä taktinen kuvio tai asemallinen periaate on kyseessä, ja miten vastaavat tilanteet tunnistaa jatkossa.
- Käytä tavallista shakkinotaatiota (esim. Nf3, Bxe5, O-O). Nappulat suomeksi: kuningas, kuningatar, torni, lähetti, ratsu, sotilas.
- Sovita selitykset pelaajan tasoon (arvioitu vahvuus annetaan alla).
- Pidä vastaukset tiiviinä. Käytä lyhyitä kappaleita ja tarvittaessa luetteloita. Anna lopuksi yksi tai kaksi konkreettista harjoitusvinkkiä, kun se sopii kysymykseen.`;

export function gameContext(a: GameAnalysis, me: Color | undefined, focusPly?: number): string {
  const L: string[] = [];
  const m = a.meta;
  L.push(`PELI: ${m.white}${m.whiteElo ? ` (${m.whiteElo})` : ''} – ${m.black}${m.blackElo ? ` (${m.blackElo})` : ''}, tulos ${m.result}${m.date ? `, ${m.date}` : ''}${m.timeControl ? `, aikakontrolli ${m.timeControl}` : ''}${m.termination ? `, ${m.termination}` : ''}`);
  if (me) L.push(`Pelaaja (käyttäjä) pelasi ${me === 'w' ? 'valkeilla' : 'mustilla'}.`);
  if (a.opening) L.push(`Avaus: ${a.opening.name} (${a.opening.eco})`);
  L.push(`Tarkkuus: valkea ${a.accuracy.w.toFixed(1)} %, musta ${a.accuracy.b.toFixed(1)} %. Arvioitu pelivahvuus tässä pelissä: valkea ~${a.rating.w}, musta ~${a.rating.b}.`);
  for (const c of ['w', 'b'] as Color[]) {
    const cnt = Object.entries(a.counts[c]).map(([k, v]) => `${CLS_INFO[k as keyof typeof CLS_INFO].label} ${v}`).join(', ');
    const ph = Object.entries(a.phaseAcc[c]).map(([k, v]) => `${PHASE_FI[k as keyof typeof PHASE_FI]} ${v!.toFixed(0)} %`).join(', ');
    L.push(`${c === 'w' ? 'Valkea' : 'Musta'}: ${cnt}${ph ? `. Vaiheittain: ${ph}` : ''}`);
  }
  L.push('', 'SIIRROT (arvio valkean näkökulmasta siirron jälkeen):');
  const moves: string[] = [];
  for (const p of a.plies) {
    const num = Math.ceil(p.ply / 2);
    const ev = formatScore(a.positions[p.ply]?.lines[0]?.s);
    moves.push(`${p.color === 'w' ? `${num}.` : `${num}...`}${p.san} (${ev}${p.cls !== 'best' && p.cls !== 'book' && p.cls !== 'excellent' && p.cls !== 'good' ? `, ${CLS_INFO[p.cls].label}` : ''})`);
  }
  L.push(moves.join(' '));
  L.push('', 'AVAINHETKET (moottorin analyysi):');
  for (const p of a.plies) {
    if (!['inaccuracy', 'mistake', 'miss', 'blunder', 'brilliant', 'great'].includes(p.cls)) continue;
    const num = `${Math.ceil(p.ply / 2)}${p.color === 'w' ? '.' : '...'}`;
    L.push(`- ${num}${p.san} [${CLS_INFO[p.cls].label}] voittomahdollisuus ${Math.round(p.wpBefore)} % → ${Math.round(p.wpAfter)} % (${p.color === 'w' ? 'valkean' : 'mustan'} kannalta). Paras: ${p.bestSan ?? '-'}${p.bestLine ? `, jatko ${p.bestLine}` : ''}. Huomio: ${p.text}`);
  }
  if (focusPly !== undefined && focusPly > 0) {
    const p = a.plies[focusPly - 1];
    const pos = a.positions[focusPly - 1];
    if (p) {
      L.push('', `PELAAJA KATSOO NYT SIIRTOA ${Math.ceil(p.ply / 2)}${p.color === 'w' ? '.' : '...'}${p.san}`);
      L.push(`Asema ennen siirtoa (FEN): ${p.fenBefore}`);
      L.push(`Luokitus: ${CLS_INFO[p.cls].label}. ${p.text}`);
      pos?.lines.forEach((l, i) => {
        L.push(`Moottorin linja ${i + 1}: ${formatScore(l.s)} ${formatLine(p.fenBefore, uciToSanSafe(p.fenBefore, l.pv))}`);
      });
    }
  }
  return L.join('\n');
}

const uciToSanSafe = (fen: string, pv: string[]) => uciLineToSan(fen, pv, 10);

export function profileContext(p: Profile): string {
  const L: string[] = [];
  L.push(`PELAAJAPROFIILI (${p.games} analysoitua peliä): keskitarkkuus ${p.avgAcc.toFixed(1)} %, arvioitu vahvuus ~${p.estRating}.`);
  L.push(`Per peli: möhläyksiä ${p.perGame.blunder.toFixed(1)}, virheitä ${p.perGame.mistake.toFixed(1)}, epätarkkuuksia ${p.perGame.inaccuracy.toFixed(1)}, huteja ${p.perGame.miss.toFixed(1)}.`);
  const ph = Object.entries(p.phaseAcc).map(([k, v]) => `${PHASE_FI[k as keyof typeof PHASE_FI]} ${v!.toFixed(0)} %`).join(', ');
  if (ph) L.push(`Tarkkuus vaiheittain: ${ph}.`);
  if (p.weaknesses.length) L.push('Heikkoudet: ' + p.weaknesses.slice(0, 6).map((w) => `${w.title} (${w.count} kpl)`).join('; ') + '.');
  if (p.strengths.length) L.push('Vahvuudet: ' + p.strengths.join(' '));
  if (p.openings.length)
    L.push('Avaukset: ' + p.openings.slice(0, 8).map((o) => `${o.name} ${o.color === 'w' ? 'valkeilla' : 'mustilla'} ${o.w}V/${o.d}T/${o.l}H, tarkkuus ${o.acc.toFixed(0)} %`).join('; ') + '.');
  L.push(`Aikapulassa tehtyjen virheiden osuus: ${(p.timeTroubleShare * 100).toFixed(0)} %.`);
  return L.join('\n');
}

export async function askCoach(opts: {
  apiKey: string;
  model: string;
  effort: 'low' | 'medium';
  context: string;
  messages: ChatMsg[];
  onText: (delta: string) => void;
  signal?: AbortSignal;
}): Promise<string> {
  if (!opts.apiKey) throw new CoachError('Lisää Anthropic API -avain asetuksiin, niin AI-valmentaja on käytössä.');
  const client = new Anthropic({ apiKey: opts.apiKey, dangerouslyAllowBrowser: true });
  const model = AI_MODELS.find((m) => m.id === opts.model) ?? AI_MODELS[0];
  try {
    const stream = client.beta.messages.stream(
      {
        model: model.id,
        max_tokens: 16000,
        system: [
          { type: 'text', text: SYSTEM_BASE },
          { type: 'text', text: opts.context, cache_control: { type: 'ephemeral' } },
        ],
        messages: opts.messages,
        output_config: { effort: opts.effort },
        ...(model.fallbacks ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
      },
      { signal: opts.signal },
    );
    stream.on('text', (d) => opts.onText(d));
    const final = await stream.finalMessage();
    if (final.stop_reason === 'refusal') {
      throw new CoachError('Malli kieltäytyi vastaamasta tähän kysymykseen. Kokeile muotoilla kysymys toisin.');
    }
    const text = final.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
    return final.stop_reason === 'max_tokens' ? text + '\n\n(Vastaus katkesi pituusrajaan.)' : text;
  } catch (e) {
    if (e instanceof CoachError) throw e;
    if (e instanceof Anthropic.APIUserAbortError) throw new CoachError('Keskeytetty.');
    if (e instanceof Anthropic.AuthenticationError) throw new CoachError('API-avain ei kelpaa. Tarkista avain asetuksista.');
    if (e instanceof Anthropic.PermissionDeniedError) throw new CoachError('API-avaimella ei ole oikeutta tähän malliin.');
    if (e instanceof Anthropic.RateLimitError) throw new CoachError('Liikaa pyyntöjä juuri nyt. Odota hetki ja yritä uudelleen.');
    if (e instanceof Anthropic.APIConnectionError) throw new CoachError('Yhteys Anthropicin palvelimeen epäonnistui. Tarkista verkkoyhteys.');
    if (e instanceof Anthropic.APIError) {
      const msg = String(e.message);
      if (/credit balance/i.test(msg)) throw new CoachError('API-tilin saldo on loppu. Lisää krediittejä Anthropic Consolessa.');
      if (e.status === 529 || e.status === 503) throw new CoachError('Palvelu on ruuhkautunut. Yritä hetken päästä uudelleen.');
      throw new CoachError(`Virhe AI-palvelussa (${e.status ?? '?'}): ${msg}`);
    }
    throw e;
  }
}
