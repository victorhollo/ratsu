import { useEffect, useRef, useState, type ReactNode } from 'react';
import { aiKey, askAI, CoachError, type ChatMsg } from '../lib/ai';
import { useSettings } from '../lib/storage';
import { navigate } from '../lib/router';
import { Markdown } from './ui';

/** Chat with the optional AI coach. `context` is rebuilt for every question (it changes as the user browses). */
export function CoachChat({
  context, suggestions, resetKey, link, onAnswer,
}: {
  context: (i: number) => string;
  suggestions: string[];
  resetKey?: string;
  /** Turns the moves in an answer into links to the board; `i` is the answer's place in the chat (also for `context`). */
  link?: (i: number) => () => (text: string) => ReactNode;
  onAnswer?: (i: number, text: string) => void;
}) {
  const s = useSettings();
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const ctrl = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMsgs([]);
    setErr('');
    ctrl.current?.abort();
  }, [resetKey]);
  useEffect(() => () => ctrl.current?.abort(), []);
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [msgs.length]);

  if (!aiKey(s)) {
    return (
      <div className="chat-off">
        <p>
          <strong>AI-valmentaja</strong> vastaa vapaisiin kysymyksiin peleistäsi (esim. "Miksi tämä siirto oli virhe?" tai "Mitä minun pitäisi harjoitella?").
          Se toimii ilmaisella Gemini-avaimella (tai halutessasi maksullisella Claude-avaimella). Avaimen saa minuutissa.
        </p>
        <button className="btn" onClick={() => navigate('asetukset')}>Lisää API-avain asetuksissa</button>
      </div>
    );
  }

  async function send(q: string) {
    q = q.trim();
    if (!q || busy) return;
    const history: ChatMsg[] = [...msgs, { role: 'user', content: q }];
    setMsgs([...history, { role: 'assistant', content: '' }]);
    setDraft('');
    setErr('');
    setBusy(true);
    ctrl.current = new AbortController();
    try {
      const full = await askAI(s, {
        effort: s.coachEffort,
        context: context(history.length),
        messages: history,
        signal: ctrl.current.signal,
        onText: (d) =>
          setMsgs((m) => {
            const c = m.slice();
            c[c.length - 1] = { role: 'assistant', content: c[c.length - 1].content + d };
            return c;
          }),
      });
      setMsgs([...history, { role: 'assistant', content: full }]);
      onAnswer?.(history.length, full);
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
        {msgs.length === 0 && (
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
            {m.role === 'assistant' ? m.content ? <Markdown text={m.content} linker={link?.(i)} /> : <span className="typing">Valmentaja miettii…</span> : m.content}
          </div>
        ))}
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
          placeholder="Kysy valmentajalta…"
          rows={2}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void send(draft);
            }
          }}
        />
        {busy ? (
          <button type="button" className="btn" onClick={() => ctrl.current?.abort()}>Pysäytä</button>
        ) : (
          <button className="btn primary" disabled={!draft.trim()}>Lähetä</button>
        )}
      </form>
    </div>
  );
}
