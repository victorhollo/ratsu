// Stroke icons, 24 px grid.
const P: Record<string, string> = {
 "house": "<path d=\"M3 10.5 12 3l9 7.5\"/><path d=\"M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5\"/>",
 "games": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"3\"/><path d=\"M7 15l3-4 3 2.5L17 8\"/>",
 "book": "<path d=\"M2 5.5C4 4.3 7.5 4 12 6c4.5-2 8-1.7 10-.5V19c-2-1.2-5.5-1.5-10 .5-4.5-2-8-1.7-10-.5z\"/><path d=\"M12 6v13.5\"/>",
 "play": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M10 8.5v7l5.5-3.5z\" fill=\"currentColor\"/>",
 "person": "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1-4.5 4.3-6.5 8-6.5s7 2 8 6.5\"/>",
 "chev": "<path d=\"M9 5l7 7-7 7\"/>",
 "back": "<path d=\"M15 5l-7 7 7 7\"/>",
 "search": "<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"M20 20l-4-4\"/>",
 "flame": "<path d=\"M12 22c4 0 7-2.7 7-7 0-4-3-6.5-4.5-10C13 7 12 8 11 9.5 10 8 9.5 6.5 9.5 5 6.5 7.5 5 11 5 15c0 4.3 3 7 7 7z\"/>",
 "target": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1\" fill=\"currentColor\"/>",
 "bolt": "<path d=\"M13 2 4 14h7l-1 8 9-12h-7z\"/>",
 "puzzle": "<path d=\"M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3z\"/>",
 "spark": "<path d=\"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z\"/><path d=\"M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z\"/>",
 "gear": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z\"/>",
 "plus": "<path d=\"M12 5v14M5 12h14\"/>",
 "more": "<circle cx=\"5\" cy=\"12\" r=\"1.3\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"12\" r=\"1.3\" fill=\"currentColor\"/><circle cx=\"19\" cy=\"12\" r=\"1.3\" fill=\"currentColor\"/>",
 "prev": "<path d=\"M15 6l-6 6 6 6\"/>",
 "next": "<path d=\"M9 6l6 6-6 6\"/>",
  "retry": "<path d=\"M4 12a8 8 0 1 0 2.4-5.7\"/><path d=\"M4 4v4.5h4.5\"/>",
 "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>",
 "flip": "<path d=\"M7 4v16M7 20l-3-3M7 4l3 3\"/><path d=\"M17 20V4M17 4l-3 3M17 20l3-3\"/>",
 "msg": "<path d=\"M4 5h16v11H9l-5 4z\"/>",
 "cal": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/>",
 "side": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M9 4v16\"/>",
 "cpu": "<rect x=\"6\" y=\"6\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4\"/>",
 "board": "<rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"3\"/><path d=\"M3.5 12h17M12 3.5v17\"/>",
 "first": "<path d=\"M6 5v14M18 6l-7 6 7 6\"/>",
 "last": "<path d=\"M18 5v14M6 6l7 6-7 6\"/>",
 "close": "<path d=\"M6 6l12 12M18 6L6 18\"/>",
 "trash": "<path d=\"M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13\"/>",
 "download": "<path d=\"M12 4v11M7 10.5l5 5 5-5M5 19.5h14\"/>",
 "engine": "<path d=\"M4 18l5-6 4 3 7-9\"/><path d=\"M15 6h5v5\"/>",
 "bulb": "<path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z\"/>",
 "check": "<path d=\"M5 12.5l4.5 4.5L19 7.5\"/>",
 "arrow": "<path d=\"M7 17 17 7M8.5 7H17v8.5\"/>",
 "star": "<path d=\"M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z\"/>",
 "half": "<circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 4a8 8 0 0 1 0 16z\" fill=\"currentColor\"/>",
 "up": "<path d=\"M6 15l6-6 6 6\"/>",
 "down": "<path d=\"M6 9l6 6 6-6\"/>",
 "import": "<path d=\"M12 3v12M7 10l5 5 5-5\"/><path d=\"M4 15v4.5h16V15\"/>"
};

export type IconName = keyof typeof P;

export function Icon({ name, size, className = '' }: { name: string; size?: number; className?: string }) {
  return (
    <svg className={`ic ${className}`} viewBox="0 0 24 24" width={size ?? '1em'} height={size ?? '1em'} aria-hidden="true" dangerouslySetInnerHTML={{ __html: P[name] ?? '' }} />
  );
}
