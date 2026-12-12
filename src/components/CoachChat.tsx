import { useEffect, useRef, useState, type ReactNode } from 'react';
import { aiKey, answerKey, askAI, cachedAnswer, CoachError, saveAnswer, type ChatMsg } from '../lib/ai';
import { stripBad, type Bad } from '../lib/aiGuard';
import { useSettings } from '../lib/storage';
import { navigate } from '../lib/router';
import { Markdown } from './ui';
import { T } from '../lib/i18n';

/** Chat with the optional AI coach. `context` is rebuilt for every question (it changes as the user browses). */
export function CoachChat({
  context, suggestions, resetKey, link, onAnswer, guard, engine,
}: {
  context: (i: number) => string;
  suggestions: string[];
  resetKey?: string;
  /** Turns the moves in an answer into links to the board; `i` is the answer's place in the chat (also for `context`). */
  link?: (i: number) => () => (text: string) => ReactNode;
  onAnswer?: (i: number, text: string) => void;
  /** Checks the moves and piece claims of answer `i` against the engine; `fallback` is the engine's own explanation. */
  guard?: { check: (i: number, text: string) => Bad[]; fallback: (i: number) => string };
  /** Answers "Mitä jos 12.Nf3?" with the engine (no AI key needed); null when the question is something else. */
  engine?: (i: number, q: string) => Promise<string | null>;
}) {
  const s = useSettings();
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  /** answers checked by the engine ('ok') or given by it ('engine') */
  const [badge, setBadge] = useState<Record<number, 'ok' | 'engine'>>({});
  const [checking, setChecking] = useState(false);
  const ctrl = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMsgs([]);
    setBadge({});
    setErr('');
    ctrl.current?.abort();
  }, [resetKey]);
  useEffect(() => () => ctrl.current?.abort(), []);
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [msgs.length]);

  const hasKey = !!aiKey(s);
  if (!hasKey && !engine) {
    return (
      <div className="chat-off">
        <p>
          <strong>{T('AI-valmentaja')}</strong> {T('vastaa vapaisiin kysymyksiin peleistäsi (esim. "Miksi tämä siirto oli virhe?" tai "Mitä minun pitäisi harjoitella?"). Se toimii ilmaisella Gemini-avaimella (tai halutessasi maksullisella Claude-avaimella). Avaimen saa minuutissa.')}
        </p>
        <button className="btn" onClick={() => navigate('asetukset')}>{T('Lisää API-avain asetuksissa')}</button>
      </div>
    );
  }

  const finish = (history: ChatMsg[], i: number, text: string, b?: 'ok' | 'engine') => {
    setMsgs([...history, { role: 'assistant', content: text }]);
    setBadge((o) => {
      const c = { ...o };
      if (b) c[i] = b;
      else delete c[i];
      return c;
    });
    onAnswer?.(i, text);
  };

  async function send(q: string) {
    q = q.trim();
    if (!q || busy) return;
    const history: ChatMsg[] = [...msgs, { role: 'user', content: q }];
    const i = history.length;
    setMsgs([...history, { role: 'assistant', content: '' }]);
    setDraft('');
    setErr('');
    setBusy(true);
    ctrl.current = new AbortController();
    try {
      const ctx = context(i);
      const byEngine = engine && (await engine(i, q));
      if (byEngine) return finish(history, i, byEngine, 'engine');
      if (!hasKey) throw new CoachError('Ilman AI-avainta voit kysyä vain muodossa "Mitä jos 12.Nf3?" tai "Miksi ei Nf3?".');
      const key = answerKey(ctx, history);
      const hit = cachedAnswer(key);
      if (hit) return finish(history, i, hit.t, hit.ok ? 'ok' : undefined);
      const ask = (messages: ChatMsg[], stream: boolean) =>
        askAI(s, {
          effort: s.coachEffort,
          context: ctx,
          messages,
          signal: ctrl.current!.signal,
          onText: stream
            ? (d) =>
                setMsgs((m) => {
                  const c = m.slice();
                  c[c.length - 1] = { role: 'assistant', content: c[c.length - 1].content + d };
                  return c;
                })
            : () => {},
        });
      let full = await ask(history, true);
      if (guard) {
        let bad = guard.check(i, full);
        if (bad.length) {
          // one chance to fix it, then the unbacked sentences go (or the engine's own words replace the answer)
          setChecking(true);
          try {
            const fixed = await ask(
              [...history, { role: 'assistant', content: full }, { role: 'user', content: T`Vastauksessasi oli siirtoja tai väitteitä, joita moottorin faktoissa ei ole: ${bad.map((b) => b.t).join(', ')}. Kirjoita vastaus uudelleen ja käytä vain annettuja faktoja.` }],
              false,
            );
            full = fixed;
            bad = guard.check(i, full);
          } catch (e) {
            if (ctrl.current?.signal.aborted) throw e;
          } finally {
            setChecking(false);
          }
          if (bad.length) {
            const kept = stripBad(full, bad);
            full = kept.length >= 30 ? kept : guard.fallback(i);
          }
        }
      }
      saveAnswer(key, full, !!guard);
      finish(history, i, full, guard ? 'ok' : undefined);
    } catch (e) {
      setErr(e instanceof CoachError ? e.message : `Virhe: ${e instanceof Error ? e.message : String(e)}`);
      // drop the unanswered question so the conversation stays valid
      setMsgs(msgs);
      setDraft(q);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="chat">
      <div className="chat-log">
        {!hasKey && msgs.length === 0 && (
          <p className="muted chat-note">
            {T('Ilman AI-avainta moottori vastaa kysymyksiin "Mitä jos 12.Nf3?".')} <button className="link" onClick={() => navigate('asetukset')}>{T('Lisää avain')}</button>
          </p>
        )}
        {msgs.length === 0 && hasKey && (
          <div className="chat-sugg">
            {suggestions.map((q) => (
              <button key={q} className="chip" onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.role === 'assistant' ? m.content && !(checking && i === msgs.length - 1) ? <Markdown text={m.content} linker={link?.(i)} /> : <span className="typing">{checking ? T('Tarkistetaan moottorilla…') : T('Valmentaja miettii…')}</span> : m.content}
            {badge[i] && <small className="msg-badge">✓ {badge[i] === 'engine' ? T('Moottorin vastaus') : T('Tarkistettu moottorilla')}</small>}
          </div>
        ))}
        {!busy && msgs.length > 0 && msgs[msgs.length - 1].role === 'assistant' && hasKey && (
          <div className="chat-sugg">
            <button className="chip" onClick={() => send(T('Kerro lisää.'))}>{T('Kerro lisää')}</button>
          </div>
        )}
        {err && <div className="msg error">{err}</div>}
        <div ref={end} />
      </div>
      <form
        className="chat-form"
        onSubmit={(e) => {
          e.preventDefault();
          void send(draft);
        }}
      >
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={T('Kysy valmentajalta…')}
          rows={2}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void send(draft);
            }
          }}
        />
        {busy ? (
          <button type="button" className="btn" onClick={() => ctrl.current?.abort()}>{T('Pysäytä')}</button>
        ) : (
          <button className="btn primary" disabled={!draft.trim()}>{T('Lähetä')}</button>
        )}
      </form>
    </div>
  );
}
