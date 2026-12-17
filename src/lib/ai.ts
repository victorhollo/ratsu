// Optional AI coach (Claude) – runs directly from the browser with the user's own API key.
// the SDK (~425 kB) is loaded only when a Claude request is actually sent
import { CLS_INFO, PHASE_FI, formatScore, type GameAnalysis } from './analysis';
import { explainText, gameMove } from './explain';
import type { Color } from './chessutil';
import type { Profile } from './coach';
import { engineLines, leakFacts, positionFacts } from './facts';
import type { StoredGame } from './storage';

export const AI_MODELS = [
  { id: 'claude-opus-5-5', name: 'Claude Opus 5.5', desc: 'Paras valmennuslaatu', price: '$4 / $20', fallbacks: true },
  { id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', desc: 'Hyvä laatu, puolet halvempi', price: '$2 / $10', fallbacks: true },
  { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', desc: 'Nopein ja halvin', price: '$0.10 / $0.50', fallbacks: false },
] as const;

export const GROQ_MODELS = [
  { id: 'openai/gpt-oss-120b', name: 'GPT-OSS 120B', desc: 'Paras ilmainen vaihtoehto, päättelee ennen vastausta' },
  { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B', desc: 'Nopea, väljemmät käyttörajat' },
  { id: 'openai/gpt-oss-20b', name: 'GPT-OSS 20B', desc: 'Nopein, kevyempi laatu' },
] as const;

export const GEMINI_MODELS = [
  { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', desc: 'Paras suomen kieli ja päättely' },
  { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash', desc: 'Hieman nopeampi, yhtä hyvä suomi' },
  { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash-Lite', desc: 'Nopein, väljimmät käyttörajat' },
] as const;

export type AiProvider = 'gemini' | 'groq' | 'anthropic';

interface AiSettings {
  aiProvider: AiProvider;
  apiKey: string;
  model: string;
  groqKey: string;
  groqModel: string;
  geminiKey: string;
  geminiModel: string;
}

/** Copying can add line breaks and invisible characters, which the browser refuses to send. */
export const cleanKey = (k: string) => k.replace(/[^\x21-\x7e]/g, '');
export const aiKey = (s: AiSettings) => cleanKey(s.aiProvider === 'gemini' ? s.geminiKey : s.aiProvider === 'groq' ? s.groqKey : s.apiKey);

/** One call into whichever AI provider the user picked in the settings. Free providers think before answering, so they get a larger token budget. */
export function askAI(
  s: AiSettings,
  opts: Omit<Parameters<typeof askCoach>[0], 'apiKey' | 'model' | 'maxTokens'> & { maxTokens?: number },
): Promise<string> {
  const apiKey = aiKey(s);
  if (s.aiProvider === 'anthropic') return askCoach({ ...opts, apiKey, model: s.model });
  const free = { ...opts, apiKey, maxTokens: opts.maxTokens ? opts.maxTokens * 2 : undefined };
  return s.aiProvider === 'gemini' ? askGemini({ ...free, model: s.geminiModel }) : askGroq({ ...free, model: s.groqModel });
}

export interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

export class CoachError extends Error {}
/** The service is busy (503 / "high demand"): worth retrying, or trying another model. */
class BusyError extends CoachError {}
/** This model won't answer now (its own free quota is used up, or it isn't available to the key): go straight to the next one. */
class NextModelError extends CoachError {}
const FIRST_TOKEN_MS = 8000;
const BUSY = 'Tekoälypalvelu on juuri nyt ruuhkautunut. Yritä hetken päästä uudelleen.';

/**
 * Free tiers turn requests away at peak times. Try again once on the chosen model, then the
 * provider's other models, so the user only sees the error when every one of them is busy.
 */
async function withFallback(opts: CompatOpts, models: string[], run: (o: CompatOpts, model: string) => Promise<string>): Promise<string> {
  const chain = [models[0], ...models];
  let first: unknown;
  for (let i = 0; i < chain.length; i++) {
    let got = false;
    // a model that hasn't started answering in FIRST_TOKEN_MS is skipped for the next one (the last one gets all the time it needs)
    const inner = new AbortController();
    const stop = () => inner.abort();
    opts.signal?.addEventListener('abort', stop);
    let slow = false;
    const timer = i < chain.length - 1 ? setTimeout(() => { if (!got) { slow = true; inner.abort(); } }, FIRST_TOKEN_MS) : undefined;
    try {
      return await run({ ...opts, signal: inner.signal, onText: (d) => ((got = true), opts.onText(d)) }, chain[i]);
    } catch (e) {
      if (slow && !opts.signal?.aborted) {
        first ??= new BusyError(BUSY);
        if (i === 0) i++; // no second try on the same slow model
        continue;
      }
      const next = e instanceof NextModelError;
      if ((!next && !(e instanceof BusyError)) || got || opts.signal?.aborted) throw e;
      first ??= e;
      if (next && i === 0) i++; // no second try on the same model
      if (i < chain.length - 1) await new Promise((r) => setTimeout(r, next ? 0 : i === 0 ? 1500 : 500));
    } finally {
      clearTimeout(timer);
      opts.signal?.removeEventListener('abort', stop);
    }
  }
  throw first;
}

const SYSTEM_BASE = `Olet Ratsu-sovelluksen shakkivalmentaja. Pelaaja kysyy sinulta omista peleistään ja shakista yleensä.

Periaatteet:
- Vastaa aina suomeksi, selkeästi ja kannustavasti, mutta rehellisesti. Puhuttele pelaajaa sinuna.
- Käytä VAIN alla annettuja faktoja. Älä mainitse siirtoja, joita faktoissa ei ole, äläkä väitä nappulan olevan ruudussa, jota asemakuvaus ei mainitse. Jos et tiedä, sano ettet tiedä.
- Analyysin faktat (arviot, parhaat siirrot, muunnelmat) tulevat Stockfish-moottorilta ja ne annetaan alla. Luota niihin äläkä laske pitkiä muunnelmia itse. Jos tarvittaisiin muunnelma, jota ei ole annettu, kerro että sen voi tarkistaa analyysilaudan moottorilla.
- Selitä siirtojen taustalla olevat ideat ja suunnitelmat: miksi siirto on hyvä tai huono, mikä taktinen kuvio tai asemallinen periaate on kyseessä, ja miten vastaavat tilanteet tunnistaa jatkossa.
- Käytä tavallista shakkinotaatiota (esim. Nf3, Bxe5, O-O). Nappulat suomeksi: kuningas, kuningatar, torni, lähetti, ratsu, sotilas.
- Sovita selitykset pelaajan tasoon (arvioitu vahvuus annetaan alla).
- Pelaaja lukee vastauksen puhelimelta. Vastaa LYHYESTI: enintään noin 80 sanaa, eli 2–4 lyhyttä virkettä tai enintään 3 lyhyttä ranskalaista viivaa. Mene suoraan asiaan, älä toista kysymystä äläkä tee yhteenvetoa. Pidempi vastaus vain, jos pelaaja pyytää sitä erikseen.
- Ei otsikoita, taulukoita eikä keksittyjä merkintöjä (kuten "Bb5-a4----"). Siirrot kirjoitetaan tavallisella notaatiolla, esim. 7...Nxd4.
- Jos annat harjoitusvinkin, anna vain yksi.
- Jokainen siirto on merkitty: SINÄ = pelaajan oma siirto, VASTUSTAJA = vastustajan siirto. Älä koskaan sano vastustajan siirtoa pelaajan tekemäksi.
- Mainitsemasi siirrot näkyvät pelaajalle laudalla. Kirjoita pelin siirto aina numeron kanssa ilman välilyöntiä (valkean 17.d4, mustan 17...Nf6) ja parempi vaihtoehto heti sen perään samalla numerolla (17.Rf3). Kun puhut useasta hetkestä, tee jokaisesta oma ranskalainen viiva.`;

/** `board` describes what the board shows when it is not the game position after `focusPly` (a side line or a move from an answer). */
export function gameContext(a: GameAnalysis, me: Color | undefined, focusPly?: number, board?: { line: string; fen: string }): string {
  const L: string[] = [];
  const m = a.meta;
  L.push(`PELI: ${m.white}${m.whiteElo ? ` (${m.whiteElo})` : ''} – ${m.black}${m.blackElo ? ` (${m.blackElo})` : ''}, tulos ${m.result}${m.date ? `, ${m.date}` : ''}${m.timeControl ? `, aikakontrolli ${m.timeControl}` : ''}${m.termination ? `, ${m.termination}` : ''}`);
  if (me) L.push(`Pelaaja (käyttäjä, SINÄ) pelasi ${me === 'w' ? 'valkeilla: hänen siirtonsa ovat muotoa 12.e4' : 'mustilla: hänen siirtonsa ovat muotoa 12...e5'}. Muut siirrot ovat vastustajan.`);
  if (a.opening) L.push(`Avaus: ${a.opening.name} (${a.opening.eco})`);
  L.push(`Tarkkuus: valkea ${a.accuracy.w.toFixed(1)} %, musta ${a.accuracy.b.toFixed(1)} %. Arvioitu pelivahvuus tässä pelissä: valkea ~${a.rating.w}, musta ~${a.rating.b}.`);
  for (const c of ['w', 'b'] as Color[]) {
    const cnt = Object.entries(a.counts[c]).map(([k, v]) => `${CLS_INFO[k as keyof typeof CLS_INFO].label} ${v}`).join(', ');
    const ph = Object.entries(a.phaseAcc[c]).map(([k, v]) => `${PHASE_FI[k as keyof typeof PHASE_FI]} ${v!.toFixed(0)} %`).join(', ');
    L.push(`${c === 'w' ? 'Valkea' : 'Musta'}: ${cnt}${ph ? `. Vaiheittain: ${ph}` : ''}`);
  }
  const who = (c: Color) => (me ? (c === me ? 'SINÄ' : 'VASTUSTAJA') : c === 'w' ? 'VALKEA' : 'MUSTA');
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
    L.push(`- ${who(p.color)}: ${num}${p.san} [${CLS_INFO[p.cls].label}] voittomahdollisuus ${Math.round(p.wpBefore)} % → ${Math.round(p.wpAfter)} % (${p.color === 'w' ? 'valkean' : 'mustan'} kannalta). Paras: ${p.bestSan ?? '-'}${p.bestLine ? `, jatko ${p.bestLine}` : ''}. Huomio: ${explainText(gameMove(a, p.ply), me)}`);
  }
  if (focusPly !== undefined && focusPly > 0) {
    const p = a.plies[focusPly - 1];
    if (p) {
      L.push('', `PELAAJA KATSOO NYT SIIRTOA ${Math.ceil(p.ply / 2)}${p.color === 'w' ? '.' : '...'}${p.san} (${who(p.color)})`);
      L.push('Asema ennen siirtoa:', ...positionFacts(p.fenBefore).map((x) => '  ' + x));
      L.push(`Luokitus: ${CLS_INFO[p.cls].label}. ${explainText(gameMove(a, p.ply), me)}`);
      engineLines(a, p.ply).forEach((l, i) => L.push(`Moottorin linja ${i + 1}: ${l}`));
      L.push('Asema siirron jälkeen:', ...positionFacts(p.fenAfter).map((x) => '  ' + x));
    }
  } else if (!board) L.push('', 'PELAAJA KATSOO NYT ALKUASEMAA (yhtään siirtoa ei ole valittu).');
  if (board) {
    L.push('', `LAUDALLA NÄKYY NYT SIVUMUUNNELMA, EI PELIN SIIRTO: ${board.line}`);
    L.push('Laudan asema:', ...positionFacts(board.fen).map((x) => '  ' + x));
  }
  return L.join('\n');
}

export function profileContext(p: Profile, games: StoredGame[] = []): string {
  const L: string[] = [];
  const lk = leakFacts(games);
  L.push(`PELAAJAPROFIILI (${p.games} analysoitua peliä): keskitarkkuus ${p.avgAcc.toFixed(1)} %, arvioitu vahvuus ~${p.estRating}.`);
  L.push(`Per peli: möhläyksiä ${p.perGame.blunder.toFixed(1)}, virheitä ${p.perGame.mistake.toFixed(1)}, epätarkkuuksia ${p.perGame.inaccuracy.toFixed(1)}, huteja ${p.perGame.miss.toFixed(1)}.`);
  const ph = Object.entries(p.phaseAcc).map(([k, v]) => `${PHASE_FI[k as keyof typeof PHASE_FI]} ${v!.toFixed(0)} %`).join(', ');
  if (ph) L.push(`Tarkkuus vaiheittain: ${ph}.`);
  if (p.weaknesses.length) L.push('Heikkoudet: ' + p.weaknesses.slice(0, 6).map((w) => `${w.title} (${w.count} kpl)`).join('; ') + '.');
  if (p.strengths.length) L.push('Vahvuudet: ' + p.strengths.join(' '));
  if (p.openings.length)
    L.push('Avaukset: ' + p.openings.slice(0, 8).map((o) => `${o.name} ${o.color === 'w' ? 'valkeilla' : 'mustilla'} ${o.w}V/${o.d}T/${o.l}H, tarkkuus ${o.acc.toFixed(0)} %`).join('; ') + '.');
  L.push(`Aikapulassa tehtyjen virheiden osuus: ${(p.timeTroubleShare * 100).toFixed(0)} %.`);
  if (lk) L.push(lk);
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
  system?: string;
  maxTokens?: number;
}): Promise<string> {
  if (!opts.apiKey) throw new CoachError('Lisää Anthropic API -avain asetuksiin, niin AI-valmentaja on käytössä.');
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey: opts.apiKey, dangerouslyAllowBrowser: true });
  const model = AI_MODELS.find((m) => m.id === opts.model) ?? AI_MODELS[0];
  try {
    const stream = client.beta.messages.stream(
      {
        model: model.id,
        max_tokens: opts.maxTokens ?? 16000,
        system: [
          { type: 'text', text: opts.system ?? SYSTEM_BASE },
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
      if (e.status === 529 || e.status === 503) throw new CoachError(BUSY);
      throw new CoachError(`Virhe AI-palvelussa (${e.status ?? '?'}): ${msg}`);
    }
    throw e;
  }
}

/** Groq (free tier, OpenAI-compatible) – streamed straight from the browser. */
type CompatOpts = {
  apiKey: string;
  model: string;
  effort: 'low' | 'medium';
  context: string;
  messages: ChatMsg[];
  onText: (delta: string) => void;
  signal?: AbortSignal;
  system?: string;
  maxTokens?: number;
};

export function askGroq(opts: CompatOpts): Promise<string> {
  if (!opts.apiKey) throw new CoachError('Lisää ilmainen Groq-avain asetuksiin, niin AI-valmentaja on käytössä.');
  const first = GROQ_MODELS.find((m) => m.id === opts.model)?.id ?? GROQ_MODELS[0].id;
  const models = [first, ...GROQ_MODELS.map((m) => m.id).filter((id) => id !== first)];
  return withFallback(opts, models, (o, model) => {
    const oss = model.startsWith('openai/');
    return askCompat(o, {
      name: 'Groq',
      url: 'https://api.groq.com/openai/v1/chat/completions',
      body: { model, max_completion_tokens: o.maxTokens ?? 4096, ...(oss ? { reasoning_effort: o.effort, include_reasoning: false } : { temperature: 0.4 }) },
    });
  });
}

const noMinimal = new Set<string>();

export function askGemini(opts: CompatOpts): Promise<string> {
  if (!opts.apiKey) throw new CoachError('Lisää ilmainen Gemini-avain asetuksiin, niin AI-valmentaja on käytössä.');
  const first = GEMINI_MODELS.find((m) => m.id === opts.model)?.id ?? GEMINI_MODELS[0].id;
  const models = [first, ...GEMINI_MODELS.map((m) => m.id).filter((id) => id !== first)];
  const ask = (o: CompatOpts, model: string, effort: string) =>
    askCompat(o, {
      name: 'Gemini',
      url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      // thinking tokens count towards the output limit
      body: { model, max_tokens: (o.maxTokens ?? 4096) + 2048, reasoning_effort: effort },
    });
  return withFallback(opts, models, async (o, model) => {
    if (o.effort !== 'low' || noMinimal.has(model)) return ask(o, model, o.effort);
    // "Nopea": the lightest thinking level, so the answer starts in a couple of seconds instead of
    // after a long think. A model that refuses it gets the old "low" level.
    try {
      return await ask(o, model, 'minimal');
    } catch (e) {
      if (!(e instanceof CoachError) || !/\(400\)/.test(e.message) || o.signal?.aborted) throw e;
      noMinimal.add(model);
      return ask(o, model, 'low');
    }
  });
}

/** Streaming chat completion against an OpenAI-compatible endpoint (Groq, Gemini). */
async function askCompat(opts: CompatOpts, p: { name: string; url: string; body: Record<string, unknown> }): Promise<string> {
  let res: Response;
  try {
    res = await fetch(p.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${opts.apiKey}` },
      signal: opts.signal,
      body: JSON.stringify({
        ...p.body,
        stream: true,
        messages: [{ role: 'system', content: `${opts.system ?? SYSTEM_BASE}\n\n${opts.context}` }, ...opts.messages],
      }),
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw new CoachError('Keskeytetty.');
    throw new CoachError(`Yhteys palveluun ${p.name} epäonnistui. Tarkista verkkoyhteys.`);
  }
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    let msg = body;
    try {
      const j = JSON.parse(body);
      msg = (Array.isArray(j) ? j[0] : j)?.error?.message ?? body;
    } catch { /* not json */ }
    if (res.status === 401 || res.status === 403 || /valid (api|auth) ?key|api key not valid|API_KEY_INVALID/i.test(msg))
      throw new CoachError(`${p.name} ei hyväksynyt avainta. Luo uusi avain ja tallenna se asetuksiin. (${res.status}: ${msg.slice(0, 160)})`);
    if (res.status === 429)
      throw new NextModelError(
        /request too large/i.test(msg)
          ? 'Kysymys ja peli ovat liian pitkiä tämän mallin ilmaiselle rajalle. Kokeile toista mallia asetuksista.'
          : /limit: 0\b/.test(msg)
            ? `${p.name}-avaimellasi ei ole ilmaista käyttöä. Luo avain uuteen projektiin tai vaihda palvelua asetuksista.`
            : `Palvelun ${p.name} ilmainen käyttöraja tuli vastaan. Odota hetki (tai huomiseen) tai vaihda palvelua asetuksista.`,
      );
    if (res.status === 413) throw new NextModelError('Kysymys ja peli ovat liian pitkiä tälle mallille. Kokeile toista mallia asetuksista.');
    if (res.status === 404) throw new NextModelError(`Malli ei ole käytettävissä avaimellasi. (${msg.slice(0, 160)})`);
    if (res.status === 500 || res.status === 503 || res.status === 529 || res.status === 502 || /high demand|overloaded/i.test(msg))
      throw new BusyError(BUSY);
    throw new CoachError(`Virhe AI-palvelussa (${res.status}): ${msg.slice(0, 200)}`);
  }
  const reader = res.body!.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let text = '';
  let finish = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop()!;
      for (const line of lines) {
        const d = line.trim();
        if (!d.startsWith('data:')) continue;
        const payload = d.slice(5).trim();
        if (payload === '[DONE]') continue;
        try {
          const j = JSON.parse(payload);
          if (j.error)
            throw /high demand|overloaded|unavailable/i.test(String(j.error.message))
              ? new BusyError(BUSY)
              : new CoachError(`Virhe AI-palvelussa: ${j.error.message ?? ''}`);
          const ch = j.choices?.[0];
          const delta: string = ch?.delta?.content ?? '';
          if (delta) {
            text += delta;
            opts.onText(delta);
          }
          if (ch?.finish_reason) finish = ch.finish_reason;
        } catch (e) {
          if (e instanceof CoachError) throw e;
        }
      }
    }
  } catch (e) {
    if (e instanceof CoachError) throw e;
    if ((e as Error).name === 'AbortError') throw new CoachError('Keskeytetty.');
    throw e;
  }
  if (!text.trim()) throw new BusyError(`${p.name} palautti tyhjän vastauksen. Yritä uudelleen.`);
  return finish === 'length' ? text + '\n\n(Vastaus katkesi pituusrajaan.)' : text;
}

// Answers already given, so asking the same thing about the same position costs no API call.
// Kept on this device only (not synced), at most 50.
const CACHE = 'ratsu.aiCache';
type Cached = { t: string; ok: boolean; at: number };

export function answerKey(context: string, msgs: ChatMsg[]): string {
  let h = 0x811c9dc5;
  const s = context + '\u0000' + msgs.map((m) => m.role[0] + m.content).join('\u0000');
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36) + s.length.toString(36);
}

export function cachedAnswer(key: string): Cached | null {
  try {
    return (JSON.parse(localStorage.getItem(CACHE) ?? '{}') as Record<string, Cached>)[key] ?? null;
  } catch {
    return null;
  }
}

export function saveAnswer(key: string, t: string, ok: boolean) {
  let c: Record<string, Cached> = {};
  try {
    c = JSON.parse(localStorage.getItem(CACHE) ?? '{}');
  } catch {
    /* start over */
  }
  c[key] = { t, ok, at: Date.now() };
  const keep = Object.entries(c).sort((x, y) => y[1].at - x[1].at).slice(0, 50);
  try {
    localStorage.setItem(CACHE, JSON.stringify(Object.fromEntries(keep)));
  } catch {
    /* full: skip */
  }
}
