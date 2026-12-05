import { useState } from 'react';
import { BOARD_THEMES, PIECE_SETS, pieceUrl } from '../components/Board';
import { Card } from '../components/ui';
import { AI_MODELS } from '../lib/ai';
import { clearAllGames, saveSettings, useSettings } from '../lib/storage';
import { DEPTHS } from './Analyze';

export function Settings() {
  const s = useSettings();
  const [key, setKey] = useState(s.apiKey);
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState(false);

  const saveKey = () => {
    saveSettings({ apiKey: key.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const reset = async () => {
    if (!confirm('Poistetaanko kaikki analysoidut pelit, tehtävähistoria ja edistyminen? Tätä ei voi perua.')) return;
    await clearAllGames();
    for (const k of Object.keys(localStorage)) if (k.startsWith('ratsu.') && k !== 'ratsu.settings') localStorage.removeItem(k);
    location.reload();
  };

  return (
    <div className="page narrow">
      <h1 className="large-title">Asetukset</h1>

      <Card title="Lauta ja nappulat">
        <div className="pick-label">Laudan väri</div>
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
        <div className="pick-label">Nappulat</div>
        <div className="pick-row">
          {PIECE_SETS.map((p) => {
            const t = BOARD_THEMES[s.boardTheme] ?? BOARD_THEMES.sini;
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
      </Card>

      <Card title="Käyttäjätunnukset">
        <p className="muted small">Näillä haetaan pelisi ja tunnistetaan, kummalla värillä pelasit.</p>
        <div className="form-grid">
          <label>
            Chess.com
            <input value={s.chesscom} onChange={(e) => saveSettings({ chesscom: e.target.value.trim() })} placeholder="käyttäjänimi" autoCapitalize="off" />
          </label>
          <label>
            Lichess
            <input value={s.lichess} onChange={(e) => saveSettings({ lichess: e.target.value.trim() })} placeholder="käyttäjänimi" autoCapitalize="off" />
          </label>
        </div>
      </Card>

      <Card title="Analyysi">
        <div className="depth-row">
          <span>Oletussyvyys</span>
          <div className="seg">
            {DEPTHS.map((d) => (
              <button key={d.d} className={s.depth === d.d ? 'on' : ''} onClick={() => saveSettings({ depth: d.d })}>
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <label className="row">
          <input type="checkbox" checked={s.sound} onChange={(e) => saveSettings({ sound: e.target.checked })} /> Siirtoäänet
        </label>
      </Card>

      <Card title="AI-valmentaja (valinnainen)">
        <p className="small">
          Sääntöpohjainen valmentaja, analyysi, tehtävät ja avauskurssit toimivat ilmaiseksi ilman avainta. Jos haluat keskustella
          pelistäsi tekoälyvalmentajan kanssa, lisää oma{' '}
          <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">Anthropic API -avain</a>. Maksat
          vain käyttämästäsi määrästä, tyypillisesti senttejä kysymykseltä.
        </p>
        <p className="muted small">
          Avain tallennetaan vain tämän selaimen paikalliseen muistiin ja lähetetään ainoastaan Anthropicille. Älä käytä sovellusta
          jaetulla koneella, jos avain on tallennettuna.
        </p>
        <div className="row">
          <input
            className="grow mono"
            type={show ? 'text' : 'password'}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="sk-ant-..."
            autoComplete="off"
          />
          <button className="btn small ghost" onClick={() => setShow(!show)}>{show ? 'Piilota' : 'Näytä'}</button>
          <button className="btn small primary" onClick={saveKey} disabled={key.trim() === s.apiKey}>Tallenna</button>
        </div>
        {saved && <p className="ok-text small">Tallennettu.</p>}
        {s.apiKey && (
          <button className="btn small ghost" onClick={() => { setKey(''); saveSettings({ apiKey: '' }); }}>Poista avain</button>
        )}

        <h3 className="sec-h">Malli</h3>
        <div className="model-list">
          {AI_MODELS.map((m) => (
            <label key={m.id} className={`model ${s.model === m.id ? 'on' : ''}`}>
              <input type="radio" name="model" checked={s.model === m.id} onChange={() => saveSettings({ model: m.id })} />
              <span className="grow">
                <strong>{m.name}</strong>
                <span className="muted small block">{m.desc}</span>
              </span>
              <span className="muted small">{m.price} / milj. tok.</span>
            </label>
          ))}
        </div>
        <p className="muted small">
          Jos valittu malli on ruuhkautunut, Opus ja Sonnet vaihtavat automaattisesti varamalliin, jotta vastaus tulee silti.
        </p>

        <h3 className="sec-h">Vastausten perusteellisuus</h3>
        <div className="seg">
          <button className={s.coachEffort === 'low' ? 'on' : ''} onClick={() => saveSettings({ coachEffort: 'low' })}>Nopea</button>
          <button className={s.coachEffort === 'medium' ? 'on' : ''} onClick={() => saveSettings({ coachEffort: 'medium' })}>Perusteellinen</button>
        </div>
      </Card>

      <Card title="Tiedot">
        <p className="muted small">Kaikki tiedot (pelit, analyysit, edistyminen) säilyvät vain tässä selaimessa.</p>
        <button className="btn ghost danger" onClick={reset}>Tyhjennä kaikki tiedot</button>
      </Card>
    </div>
  );
}
