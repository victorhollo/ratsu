import { lazy, Suspense, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { JobBanner, Analyze } from './pages/Analyze';
import { Home } from './pages/Home';
import { navigate, switchInstantly, useRoute } from './lib/router';
import { Icon } from './components/Icon';
import { Go, PageHead } from './components/ui';
import { Spinner } from './components/ui';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Notices } from './components/Notices';
import { SideGoal, SideRecent } from './components/SideExtras';
import { Shortcuts } from './components/Shortcuts';
import { T } from './lib/i18n';

// Pages load on first visit, so the start is quick on a phone.
const Coach = lazy(() => import('./pages/Coach').then((m) => ({ default: m.Coach })));
const FreeBoard = lazy(() => import('./pages/FreeBoard').then((m) => ({ default: m.FreeBoard })));
const Openings = lazy(() => import('./pages/Openings').then((m) => ({ default: m.Openings })));
const Play = lazy(() => import('./pages/Play').then((m) => ({ default: m.Play })));
const Review = lazy(() => import('./pages/Review').then((m) => ({ default: m.Review })));
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })));
const Tactics = lazy(() => import('./pages/Tactics').then((m) => ({ default: m.Tactics })));
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const Privacy = lazy(() => import('./pages/About').then((m) => ({ default: m.Privacy })));
const Practice = lazy(() => import('./pages/Practice').then((m) => ({ default: m.Practice })));
const Endgames = lazy(() => import('./pages/Endgames').then((m) => ({ default: m.Endgames })));
const Coords = lazy(() => import('./pages/Coords').then((m) => ({ default: m.Coords })));
const Repertoire = lazy(() => import('./pages/Repertoire').then((m) => ({ default: m.Repertoire })));
const Strategy = lazy(() => import('./pages/Strategy').then((m) => ({ default: m.Strategy })));
const Basics = lazy(() => import('./pages/Basics').then((m) => ({ default: m.Basics })));
const Campaign = lazy(() => import('./pages/Campaign').then((m) => ({ default: m.Campaign })));
const Vision = lazy(() => import('./pages/Vision').then((m) => ({ default: m.Vision })));
const Guess = lazy(() => import('./pages/Guess').then((m) => ({ default: m.Guess })));
const Quiz = lazy(() => import('./pages/Quiz').then((m) => ({ default: m.Quiz })));
const Stats = lazy(() => import('./pages/Stats').then((m) => ({ default: m.Stats })));
const Brilliants = lazy(() => import('./pages/Brilliants').then((m) => ({ default: m.Brilliants })));
const Tree = lazy(() => import('./pages/Tree').then((m) => ({ default: m.Tree })));
const Achievements = lazy(() => import('./pages/Achievements').then((m) => ({ default: m.Achievements })));
const PrintSheet = lazy(() => import('./pages/PrintSheet').then((m) => ({ default: m.PrintSheet })));
const Kertaus = lazy(() => import('./pages/Kertaus').then((m) => ({ default: m.Kertaus })));
const Gambits = lazy(() => import('./pages/Gambits').then((m) => ({ default: m.Gambits })));
const Rules = lazy(() => import('./pages/Rules').then((m) => ({ default: m.Rules })));
const RepBuilder = lazy(() => import('./pages/RepBuilder').then((m) => ({ default: m.RepBuilder })));

const NAV: { to: string; label: string; match: string[]; subs?: { to: string; label: string; match: string }[] }[] = [
  { to: '', label: T('Tänään'), match: [''] },
  {
    to: 'analyysi', label: T('Pelit'), match: ['analyysi', 'peli', 'lauta', 'repertuaari', 'tilastot', 'avauspuu', 'nerokkaat'],
    subs: [
      { to: 'analyysi', label: T('Analysoi'), match: 'analyysi' },
      { to: 'lauta', label: T('Analyysilauta'), match: 'lauta' },
      { to: 'repertuaari', label: T('Repertuaari'), match: 'repertuaari' },
      { to: 'tilastot', label: T('Tilastot'), match: 'tilastot' },
      { to: 'nerokkaat', label: T('Nerokkaat'), match: 'nerokkaat' },
    ],
  },
  {
    to: 'harjoittele', label: T('Harjoittele'), match: ['harjoittele', 'kertaus', 'avaukset', 'taktiikka', 'valmentaja', 'pelaa', 'loppupelit', 'koordinaatit', 'nakokyky', 'arvaa', 'avausvisa', 'gambiitit', 'saavutukset', 'tehtavaarkki', 'strategia', 'kampanja', 'perusteet'],
    subs: [
      { to: 'valmentaja', label: T('Valmentaja'), match: 'valmentaja' },
      { to: 'taktiikka', label: T('Taktiikka'), match: 'taktiikka' },
      { to: 'avaukset', label: T('Avaukset'), match: 'avaukset' },
      { to: 'pelaa', label: T('Pelaa'), match: 'pelaa' },
    ],
  },
];

export function App() {
  const { path, query } = useRoute();
  const [p0 = '', p1, p2] = path;
  // fetch the most used pages while the phone is idle, so the first visit opens without a spinner
  useEffect(() => {
    const loads = [() => import('./pages/Practice'), () => import('./pages/Review'), () => import('./pages/Tactics'), () => import('./pages/Openings'), () => import('./pages/Play'), () => import('./pages/Coach'), () => import('./pages/Settings')];
    const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 300));
    let stop = false;
    const next = () => {
      const l = loads.shift();
      if (l && !stop) idle(() => void l().catch(() => {}).finally(next));
    };
    const t = setTimeout(next, 2500);
    return () => {
      stop = true;
      clearTimeout(t);
    };
  }, []);

  // Ctrl+K: search on the practice page
  useEffect(() => {
    if (p0 === 'harjoittele') return;
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        navigate('harjoittele?haku=1');
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [p0]);

  const tab = NAV.findIndex((n) => n.match.includes(p0));
  const [lastTab, setLastTab] = useState(Math.max(0, tab));
  if (tab >= 0 && tab !== lastTab) setLastTab(tab);

  let page: ReactNode;
  switch (p0) {
    case '':
      page = <Home />;
      break;
    case 'analyysi':
      page = <Analyze />;
      break;
    case 'peli':
      page = p1 ? <Review key={p1} id={p1} startPly={Number(query.get('siirto')) || undefined} back={query.get('paluu') === 'kertaus' || query.get('paluu') === 'virheet' ? 'kertaus' : undefined} /> : <Analyze />;
      break;
    case 'lauta':
      page = <FreeBoard key={query.get('fen') ?? ''} initialFen={query.get('fen') ?? undefined} />;
      break;
    case 'avaukset':
      page = <Openings key={`${p1}/${p2}`} id={p1} lineId={p2} />;
      break;
    case 'gambiitit':
      page = <Gambits />;
      break;
    case 'taktiikka':
      page = <Tactics key={`${p1}/${p2}/${query.get('teema') ?? ''}`} sub={p1} arg={p2} query={query} />;
      break;
    case 'valmentaja':
      page = <Coach key={p1 ?? ''} sub={p1} />;
      break;
    case 'pelaa':
      page = <Play key={(query.get('fen') ?? '') + (query.get('loppupeli') ?? '')} query={query} />;
      break;
    case 'perusteet':
      page = <Basics key={p1 ?? ''} id={p1} />;
      break;
    case 'kampanja':
      page = <Campaign key={`${p1}/${p2}`} id={p1} sub={p2} />;
      break;
    case 'strategia':
      page = <Strategy key={p1 ?? ''} sub={p1} />;
      break;
    case 'loppupelit':
      page = <Endgames />;
      break;
    case 'koordinaatit':
      page = <Coords />;
      break;
    case 'repertuaari':
      page = p1 === 'rakenna' ? <RepBuilder key={query.toString()} query={query} /> : <Repertoire />;
      break;
    case 'nakokyky':
      page = <Vision />;
      break;
    case 'arvaa':
      page = <Guess id={query.get('peli') ?? undefined} />;
      break;
    case 'avausvisa':
      page = <Quiz />;
      break;
    case 'tilastot':
      page = <Stats />;
      break;
    case 'nerokkaat':
      page = <Brilliants />;
      break;
    case 'avauspuu':
      page = <Tree />;
      break;
    case 'saavutukset':
      page = <Achievements />;
      break;
    case 'tehtavaarkki':
      page = <PrintSheet />;
      break;
    case 'saannot':
      page = <Rules key={p1 ?? ''} id={p1} />;
      break;
    case 'kertaus':
      page = <Kertaus key={(query.get('saanto') ?? '') + (query.get('peli') ?? '')} rule={query.get('saanto') ?? undefined} game={query.get('peli') ?? undefined} />;
      break;
    case 'harjoittele':
      page = <Practice />;
      break;
    case 'asetukset':
      page = <Settings />;
      break;
    case 'tietoja':
      page = <About />;
      break;
    case 'tietosuoja':
      page = <Privacy />;
      break;
    default:
      page = (
        <div className="page">
          <PageHead title={T('Sivua ei löytynyt.')} grey={T('Osoitteessa on ehkä virhe.')} />
          <Go onClick={() => navigate('')}>{T('Etusivulle')}</Go>
        </div>
      );
  }

  return (
    <div className="app">
      <Shortcuts />
      <aside className="sidebar">
        <a className="brand" href="#/">
          {T('Ratsu')}
        </a>
        <a href="#/analyysi" className="side-cta">
          <span>{T('Analysoi peli')}</span>
          <i className="go-arr"><Icon name="arrow" /></i>
        </a>
        <nav>
          {NAV.map((n) => (
            <div key={n.to} className="nav-group">
              <a href={`#/${n.to}`} className={n.match.includes(p0) && !n.subs?.some((x) => x.match === p0) ? 'on' : ''}>
                {n.label}
              </a>
              {n.subs?.map((x) => (
                <a key={x.to} href={`#/${x.to}`} className={`sub ${p0 === x.match ? 'on' : ''}`}>{x.label}</a>
              ))}
            </div>
          ))}
        </nav>
        <SideRecent current={p0 === 'peli' ? p1 : undefined} />
        <div className="side-foot">
          <SideGoal active={p0 === 'valmentaja' && p1 === 'tavoite'} />
        </div>
        <a href="#/asetukset" className={`side-settings ${p0 === 'asetukset' ? 'on' : ''}`}>
          {T('Asetukset')}
        </a>
      </aside>
      <header className="topbar">
        <a className="brand" href="#/">
          {T('Ratsu')}
        </a>
        <a href="#/asetukset" className="gear" aria-label={T('Asetukset')}><Icon name="gear" /></a>
      </header>
      <main className="main">
        <Notices />
        {p0 !== 'peli' && p0 !== 'analyysi' && p0 !== 'lauta' && <JobBanner />}
        <ErrorBoundary key={path.join('/')}>
          <Suspense fallback={<Spinner />}>{page}</Suspense>
        </ErrorBoundary>
      </main>
      <nav className="bottomnav">
        <div style={{ '--i': tab >= 0 ? tab : lastTab } as CSSProperties}>
          <i className={`pill ${tab < 0 ? 'off' : ''}`} aria-hidden="true" />
          {NAV.map((n) => (
            <a key={n.to} href={`#/${n.to}`} onClick={switchInstantly} className={n.match.includes(p0) ? 'on' : ''} aria-current={n.match.includes(p0) ? 'page' : undefined}>
              {n.label}
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}
