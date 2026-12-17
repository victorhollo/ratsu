import { expect, test, vi } from 'vitest';
import { askGemini } from '../src/lib/ai';

const sse = (t: string) => new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ choices: [{ delta: { content: t }, finish_reason: 'stop' }] })}\n\ndata: [DONE]\n`)); c.close(); } }), { status: 200 });

test('slow model is skipped after 8 s, reasoning_effort minimal', async () => {
  const seen: string[] = [];
  vi.stubGlobal('fetch', (_u: string, init: RequestInit) => {
    const b = JSON.parse(String(init.body));
    seen.push(`${b.model}:${b.reasoning_effort}`);
    if (b.model === 'gemini-3.8-flash')
      return new Promise((_, rej) => init.signal!.addEventListener('abort', () => rej(Object.assign(new Error('a'), { name: 'AbortError' }))));
    return Promise.resolve(sse('vastaus'));
  });
  const t0 = Date.now();
  const r = await askGemini({ apiKey: 'k', model: 'gemini-3.8-flash', effort: 'low', context: '', messages: [{ role: 'user', content: 'q' }], onText: () => {} });
  expect(r).toBe('vastaus');
  expect(Date.now() - t0).toBeLessThan(9500);
  expect(seen).toEqual(['gemini-3.8-flash:minimal', 'gemini-3.6-flash:minimal']);
}, 15000);
