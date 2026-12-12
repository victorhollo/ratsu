import { EN_READY, LANG, setLang, T } from '../lib/i18n';
import { useState } from 'react';
import { BOARD_THEMES, PIECE_SETS, pieceUrl } from '../components/Board';
import { Card, HubItem, PageHead } from '../components/ui';
import { navigate } from '../lib/router';
import { AI_MODELS, GEMINI_MODELS, GROQ_MODELS, aiKey, askAI, cleanKey, type AiProvider } from '../lib/ai';
import { GOOGLE_CLIENT_ID, signOut, syncNow, syncState } from '../lib/sync';
import { clearAllGames, exportBackup, getSettings, importBackup, saveSettings, useSettings } from '../lib/storage';
import { download } from '../lib/share';
import { DEPTHS } from './Analyze';
import type { Settings } from '../lib/storage';

const POWERS: { v: Settings['power']; label: string }[] = [
  { v: 'auto', label: 'Auto' },
  { v: 'saasto', label: T('Säästö') },
  { v: 'normaali', label: T('Normaali') },
  { v: 'taysi', label: T('Täysi') },
];
const POWER_NOTE: Record<Settings['power'], string> = {
  auto: T('Puhelimella Säästö, koneella Normaali.'),
  saasto: T('Säästää akkua: yksi jatko, enintään 4 s per asema.'),
  normaali: T('Kolme jatkoa, enintään 10 s per asema.'),
  taysi: 'Syvin analyysi. Kuluttaa eniten akkua.',
};
import { clearErrors, errorReport, errors } from '../lib/errorLog';

const REPO = 'https://github.com/victorhollo/ratsu';
/** Donation page (GitHub Sponsors / Ko-fi). The row stays hidden until this is set. */
const DONATE = '';

/** Opens a pre-filled GitHub issue. Nothing is sent before the user presses Submit on GitHub, and they see the text first. */
function sendFeedback() {
  const errs = errors().slice(-3).map((e) => `- ${e.t} ${e.at}: ${e.msg}`).join('\n');
  const body = T`Mitä tapahtui tai mitä toivot?\n\n\n---\nSelain: ${navigator.userAgent}\nNäyttö: ${innerWidth}×${innerHeight}${errs ? T`\n\nViimeisimmät virheet:\n${errs}` : ''}`;
  window.open(`${REPO}/issues/new?body=${encodeURIComponent(body)}`, '_blank', 'noopener');
}

function ErrorLogCard() {
  const [n, setN] = useState(() => errors().length);
  const [copied, setCopied] = useState(false);
  return (
    <Card title={T('Virheloki')}>
      <p className="muted small">{n ? (n === 1 ? T('1 virhe tallessa tällä laitteella.') : T`${n} virhettä tallessa tällä laitteella.`) : T('Ei virheitä.')} {T('Loki ei lähde mihinkään itsestään.')}</p>
      {n > 0 && (
        <div className="row wrap">
          <button
            className="btn"
            onClick={() =>
              navigator.clipboard.writeText(errorReport()).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              })
            }
          >
            {copied ? T('Kopioitu') : T('Kopioi virheraportti')}
          </button>
          <button className="btn ghost" onClick={() => (clearErrors(), setN(0))}>
            {T('Tyhjennä loki')}
          </button>
        </div>
      )}
    </Card>
  );
}

export function Settings() {
  const s = useSettings();
  const prov = s.aiProvider;
  const groq = prov === 'groq';
  const gemini = prov === 'gemini';
  const free = prov !== 'anthropic';
  const curKey = aiKey(s);
  const [keys, setKeys] = useState<Record<AiProvider, string>>({ gemini: s.geminiKey, groq: s.groqKey, anthropic: s.apiKey });
  const key = keys[prov];
  const setKey = (v: string) => setKeys((k) => ({ ...k, [prov]: v }));
  const keyPatch = (v: string) => (gemini ? { geminiKey: v } : groq ? { groqKey: v } : { apiKey: v });
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState(false);

  const saveKey = () => {
    saveSettings(keyPatch(cleanKey(key)));
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  // one small question to the chosen service with the key in the field, saved or not
  const [test, setTest] = useState<{ prov: AiProvider; key: string; ok?: boolean; text: string } | null>(null);
  const shown = test?.prov === prov && test.key === cleanKey(key) ? test : null;
  const runTest = async () => {
    const t = { prov, key: cleanKey(key) };
    const done = (ok: boolean, text: string) => setTest((o) => (o?.prov === t.prov && o.key === t.key ? { ...t, ok, text } : o));
    setTest({ ...t, text: T('Testataan…') });
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30000);
    try {
      await askAI({ ...getSettings(), ...keyPatch(t.key) }, { effort: 'low', context: '', system: T('Vastaa yhdellä sanalla.'), messages: [{ role: 'user', content: 'Sano: toimii' }], signal: ctrl.signal, onText: () => {} });
      done(true, T('Avain toimii.'));
    } catch (e) {
      done(false, ctrl.signal.aborted ? T('Palvelu ei vastannut 30 sekunnissa. Yritä hetken päästä uudelleen.') : e instanceof Error ? e.message : String(e));
    } finally {
      clearTimeout(timer);
    }
  };

  const reset = async () => {
    if (!confirm(T('Poistetaanko kaikki analysoidut pelit, tehtävähistoria ja edistyminen? Tätä ei voi perua.'))) return;
    await clearAllGames();
    for (const k of Object.keys(localStorage)) if (k.startsWith('ratsu.') && k !== 'ratsu.settings') localStorage.removeItem(k);
    location.reload();
  };

  const [bk, setBk] = useState('');
  const backup = async () => {
    const b = await exportBackup();
    download(`ratsu-varmuuskopio-${b.at.slice(0, 10)}.json`, JSON.stringify(b), 'application/json');
    setBk(T`Varmuuskopio ladattu (${b.games.filter(([k]) => String(k).startsWith('game:')).length} peliä).`);
  };
  const restore = async (f?: File) => {
    if (!f) return;
    try {
      const b = JSON.parse(await f.text());
      if (!confirm(T('Palautetaanko varmuuskopio? Nykyiset pelit ja edistyminen korvataan.'))) return;
      await importBackup(b);
      location.reload();
    } catch (e) {
      setBk(e instanceof Error && !(e instanceof SyntaxError) ? e.message : T('Tiedostoa ei voitu lukea.'));
    }
  };

  return (
    <div className="page narrow settings">
      <PageHead title={T('Asetukset.')} grey={T('Ratsu sinun tapaasi.')} />

      <Card title={T('Ulkoasu')}>
        <div className="seg" role="radiogroup" aria-label={T('Teema')}>
          {([['auto', T('Järjestelmä')], ['light', T('Vaalea')], ['dark', T('Tumma')]] as const).map(([v, l]) => (
            <button key={v} role="radio" aria-checked={s.theme === v} className={s.theme === v ? "on" : ""} onClick={() => saveSettings({ theme: v })}>
              {l}
            </button>
          ))}
        </div>
        {(EN_READY || LANG === 'en') && (
          <>
            <div className="pick-label">Kieli · Language</div>
            <div className="seg" role="radiogroup" aria-label={T('Kieli')}>
              {([['fi', T('Suomi')], ['en', T('English')]] as const).map(([v, l]) => (
                <button key={v} role="radio" aria-checked={LANG === v} className={LANG === v ? 'on' : ''} onClick={() => LANG !== v && setLang(v)}>
                  {l}
                </button>
              ))}
            </div>
          </>
        )}
      </Card>

      <Card title={T('Lauta ja nappulat')}>
        <div className="pick-label">{T('Laudan väri')}</div>
        <div className="pick-row">
          {Object.entries(BOARD_THEMES).map(([id, t]) => (
            <button key={id} className={`pick ${s.boardTheme === id ? 'on' : ''}`} onClick={() => saveSettings({ boardTheme: id })}>
              <span className="mini-board" style={{ ['--l' as string]: t.light, ['--d' as string]: t.dark }}>
                <img src={pieceUrl(s.pieceSet, 'wN')} alt="" />
              </span>
              {t.label}
            </button>
          ))}
        </div>
        <div className="pick-label">{T('Nappulat')}</div>
        <div className="pick-row">
          {PIECE_SETS.map((p) => {
            const t = BOARD_THEMES[s.boardTheme] ?? BOARD_THEMES.kivi;
            return (
              <button key={p.id} className={`pick ${s.pieceSet === p.id ? 'on' : ''}`} onClick={() => saveSettings({ pieceSet: p.id })}>
                <span className="mini-pieces" style={{ background: t.light }}>
                  <img src={pieceUrl(p.id, 'wK')} alt="" />
                  <img src={pieceUrl(p.id, 'bN')} alt="" />
                </span>
                {p.label}
              </button>
            );
          })}
        </div>
        <label className="check-row">
          <input type="checkbox" checked={s.coords} onChange={(e) => saveSettings({ coords: e.target.checked })} />
          {T('Näytä koordinaatit laudalla')}
        </label>
      </Card>

      <Card title={T('Käyttäjätunnukset')}>
        <p className="muted small">{T('Näillä haetaan pelisi ja tunnistetaan, kummalla värillä pelasit.')}</p>
        <div className="form-grid">
          <label>
            {T('Chess.com')}
            <input value={s.chesscom} onChange={(e) => saveSettings({ chesscom: e.target.value.trim() })} placeholder={T('käyttäjänimi')} autoCapitalize="off" />
          </label>
          <label>
            {T('Lichess')}
            <input value={s.lichess} onChange={(e) => saveSettings({ lichess: e.target.value.trim() })} placeholder={T('käyttäjänimi')} autoCapitalize="off" />
          </label>
        </div>
      </Card>

      <Card title={T('Analyysi')}>
        <div className="depth-row">
          <span>{T('Oletussyvyys')}</span>
          <div className="seg">
            {DEPTHS.map((d) => (
              <button key={d.d} className={s.depth === d.d ? 'on' : ''} onClick={() => saveSettings({ depth: d.d })}>
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <div className="depth-row">
          <span>{T('Moottorin teho')}</span>
          <div className="seg" role="radiogroup" aria-label={T('Moottorin teho')}>
            {POWERS.map((p) => (
              <button key={p.v} role="radio" aria-checked={s.power === p.v} className={s.power === p.v ? 'on' : ''} onClick={() => saveSettings({ power: p.v })}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <p className="muted small">{POWER_NOTE[s.power]}</p>
        <label className="row">
          <input type="checkbox" checked={s.sound} onChange={(e) => saveSettings({ sound: e.target.checked })} /> {T('Siirtoäänet')}
        </label>
        <label className="row">
          <input type="checkbox" checked={s.vibrate} onChange={(e) => saveSettings({ vibrate: e.target.checked })} /> {T('Värinä oikeasta ja väärästä siirrosta')}
        </label>
      </Card>

      <Card title={T('AI-valmentaja (valinnainen)')}>
        <p className="small">
          {T('Sääntöpohjainen valmentaja, analyysi, tehtävät ja avauskurssit toimivat ilman avainta. Tekoälyvalmentajan kanssa voit keskustella peleistäsi, kun lisäät avaimen.')}
        </p>
        <div className="seg">
          <button className={gemini ? 'on' : ''} onClick={() => saveSettings({ aiProvider: 'gemini' })}>{T('Gemini')}</button>
          <button className={groq ? 'on' : ''} onClick={() => saveSettings({ aiProvider: 'groq' })}>{T('Groq')}</button>
          <button className={!free ? 'on' : ''} onClick={() => saveSettings({ aiProvider: 'anthropic' })}>{T('Claude')}</button>
        </div>
        {gemini ? (
          <ol className="small steps">
            <li>
              {T('Avaa')} <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">{T('aistudio.google.com/apikey')}</a> {T('ja kirjaudu Google-tilillä. Ilmainen, luottokorttia ei tarvita. Gemini puhuu ilmaisista vaihtoehdoista selvästi parhaiten suomea.')}
            </li>
            <li>{T('Paina')} <strong>{T('Create API key')}</strong> {T('ja kopioi avain.')}</li>
            <li>{T('Liitä avain alle ja paina Tallenna.')}</li>
          </ol>
        ) : groq ? (
          <ol className="small steps">
            <li>
              {T('Avaa')} <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer">{T('console.groq.com/keys')}</a> {T('ja kirjaudu (esim. Google-tilillä). Ilmainen, luottokorttia ei tarvita.')}
            </li>
            <li>{T('Paina')} <strong>{T('Create API Key')}</strong>{T(', anna sille nimi (esim. Ratsu) ja kopioi avain.')}</li>
            <li>{T('Liitä avain alle ja paina Tallenna.')}</li>
          </ol>
        ) : (
          <p className="small">
            {T('Claude on maksullinen. Lisää oma')}{' '}
            <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">{T('Anthropic API -avain')}</a>{T('. Maksat vain käytöstä, tyypillisesti senttejä kysymykseltä. Paras valmennuslaatu.')}
          </p>
        )}
        <p className="muted small">
          {T('Avain tallennetaan vain tämän selaimen paikalliseen muistiin ja lähetetään ainoastaan')} {gemini ? T('Googlelle') : groq ? T('Groqille') : T('Anthropicille')}.
        </p>
        <div className="row">
          <input
            className="grow mono"
            type={show ? 'text' : 'password'}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder={gemini ? T('AQ... tai AIza...') : groq ? T('gsk_...') : T('sk-ant-...')}
            autoComplete="off"
          />
          <button className="btn small ghost" onClick={() => setShow(!show)}>{show ? T('Piilota') : T('Näytä')}</button>
          <button className="btn small primary" onClick={saveKey} disabled={cleanKey(key) === curKey}>{T('Tallenna')}</button>
        </div>
        {(curKey || cleanKey(key)) && (
          <div className="row wrap key-btns">
            <button className="btn small" onClick={runTest} disabled={!cleanKey(key) || (!!shown && shown.ok === undefined)}>{T('Testaa avain')}</button>
            {curKey && <button className="btn small ghost" onClick={() => { setKey(''); setTest(null); saveSettings(keyPatch('')); }}>{T('Poista avain')}</button>}
          </div>
        )}
        {saved && <p className="ok-text small">{T('Tallennettu.')}</p>}
        {shown && <p className={`small ${shown.ok ? 'ok-text' : shown.ok === false ? 'error-text' : 'muted'}`} role="status">{shown.text}{shown.ok && shown.key !== curKey ? T(' Paina vielä Tallenna.') : ''}</p>}

        <h3>{T('Malli')}</h3>
        <div className="model-list">
          {free
            ? (gemini ? GEMINI_MODELS : GROQ_MODELS).map((m) => {
                const cur = gemini ? s.geminiModel : s.groqModel;
                return (
                <label key={m.id} className={`model ${cur === m.id ? 'on' : ''}`}>
                  <input type="radio" name="gmodel" checked={cur === m.id} onChange={() => saveSettings(gemini ? { geminiModel: m.id } : { groqModel: m.id })} />
                  <span className="grow">
                    <strong>{m.name}</strong>
                    <span className="muted small block">{m.desc}</span>
                  </span>
                  <span className="muted small">{T('Ilmainen')}</span>
                </label>
                );
              })
            : AI_MODELS.map((m) => (
                <label key={m.id} className={`model ${s.model === m.id ? 'on' : ''}`}>
                  <input type="radio" name="model" checked={s.model === m.id} onChange={() => saveSettings({ model: m.id })} />
                  <span className="grow">
                    <strong>{m.name}</strong>
                    <span className="muted small block">{m.desc}</span>
                  </span>
                  <span className="muted small">{T`${m.price} / milj. tok.`}</span>
                </label>
              ))}
        </div>
        <p className="muted small">
          {free
            ? T('Ilmaisessa tasossa on minuutti- ja päiväkohtaiset käyttörajat. Jos raja tulee vastaan, odota hetki tai vaihda mallia.')
            : T('Jos valittu malli on ruuhkautunut, Opus ja Sonnet vaihtavat automaattisesti varamalliin, jotta vastaus tulee silti.')}
        </p>

        <h3>{T('Vastausten perusteellisuus')}</h3>
        <div className="seg">
          <button className={s.coachEffort === 'low' ? 'on' : ''} onClick={() => saveSettings({ coachEffort: 'low' })}>{T('Nopea')}</button>
          <button className={s.coachEffort === 'medium' ? 'on' : ''} onClick={() => saveSettings({ coachEffort: 'medium' })}>{T('Perusteellinen')}</button>
        </div>
      </Card>

      {GOOGLE_CLIENT_ID && <SyncCard />}

      <Card title={T('Tiedot')}>
        <p className="muted small">{T('Kaikki tiedot (pelit, analyysit, edistyminen) säilyvät vain tässä selaimessa. Varmuuskopiolla siirrät ne toiselle laitteelle. AI-avaimet eivät tule mukaan.')}</p>
        <div className="row wrap">
          <button className="btn" onClick={backup}>{T('Lataa varmuuskopio')}</button>
          <label className="btn">
            {T('Palauta varmuuskopio')}
            <input type="file" accept=".json,application/json" hidden onChange={(e) => { restore(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
          <button className="btn ghost danger" onClick={reset}>{T('Tyhjennä kaikki tiedot')}</button>
        </div>
        {bk && <p className="small">{bk}</p>}
      </Card>

      <ErrorLogCard />

      <Card title={T('Pikanäppäimet')}>
        <p className="small">{T('Paina')} <kbd>?</kbd> {T('missä tahansa nähdäksesi näppäimet. Esimerkiksi')} <kbd>T</kbd> {T('vie etusivulle ja')} <kbd>A</kbd> {T('analyysiin.')}</p>
        <button className="btn" onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }))}>{T('Näytä pikanäppäimet')}</button>
      </Card>

      <Card title={T('Ratsu')}>
        <HubItem title={T('Tietoja')} sub={T('Lisenssit ja lähdekoodi')} onClick={() => navigate('tietoja')} />
        <HubItem title={T('Tietosuoja')} sub={T('Mitä lähtee laitteelta')} onClick={() => navigate('tietosuoja')} />
        <HubItem title={T('Anna palautetta')} sub={T('GitHubissa, valmis pohja')} onClick={sendFeedback} />
        {DONATE && <HubItem title={T('Tue Ratsua')} sub={T('Ratsu on ilmainen ja ilman mainoksia')} onClick={() => window.open(DONATE, '_blank', 'noopener')} />}
      </Card>
    </div>
  );
}

function SyncCard() {
  const st = syncState.use();
  const run = async () => {
    if (await syncNow(true)) location.reload();
  };
  const when = st.last ? new Date(st.last).toLocaleString('fi-FI', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
  return (
    <Card title={T('Synkronointi')}>
      <p className="muted small">
        {st.on
          ? T`Tiedot kulkevat Google Driven kautta kaikille laitteillesi, joilla olet kirjautunut. ${when ? T`Viimeksi ${when}.` : ''}`
          : T('Kirjaudu samalla Google-tilillä Macilla ja puhelimella, niin pelit ja edistyminen ovat molemmissa. AI-avaimet eivät siirry.')}
      </p>
      <div className="row wrap">
        <button className="btn" onClick={run} disabled={st.busy}>
          {st.busy ? T('Synkronoidaan…') : st.on ? T('Synkronoi nyt') : T('Kirjaudu Googlella')}
        </button>
        {st.on && <button className="btn ghost" onClick={signOut}>{T('Kirjaudu ulos')}</button>}
      </div>
      {st.error && <p className="small danger">{st.error}</p>}
    </Card>
  );
}
