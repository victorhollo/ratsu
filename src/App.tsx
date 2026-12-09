import type { ReactNode } from 'react';
import { JobBanner, Analyze } from './pages/Analyze';
import { Coach } from './pages/Coach';
import { FreeBoard } from './pages/FreeBoard';
import { Home } from './pages/Home';
import { Openings } from './pages/Openings';
import { Play } from './pages/Play';
import { Review } from './pages/Review';
import { Settings } from './pages/Settings';
import { Tactics } from './pages/Tactics';
import { navigate, useRoute } from './lib/router';
import { Icon } from './components/Icon';
import { Go, PageHead } from './components/ui';
import { ClsDefs } from './components/ClsIcon';
import { Practice } from './pages/Practice';
import { Endgames } from './pages/Endgames';
import { Coords } from './pages/Coords';
import { Repertoire } from './pages/Repertoire';
import { SideGoal, SideRecent } from './components/SideExtras';

const NAV: { to: string; label: string; match: string[]; subs?: { to: string; label: string; match: string }[] }[] = [
  { to: '', label: 'Tänään', match: [''] },
  {
    to: 'analyysi', label: 'Pelit', match: ['analyysi', 'peli', 'lauta', 'repertuaari'],
    subs: [
      { to: 'analyysi', label: 'Analysoi', match: 'analyysi' },
      { to: 'lauta', label: 'Analyysilauta', match: 'lauta' },
      { to: 'repertuaari', label: 'Repertuaari', match: 'repertuaari' },
    ],
  },
  {
    to: 'harjoittele', label: 'Harjoittele', match: ['harjoittele', 'avaukset', 'taktiikka', 'valmentaja', 'pelaa', 'loppupelit', 'koordinaatit'],
    subs: [
      { to: 'valmentaja', label: 'Valmentaja', match: 'valmentaja' },
      { to: 'taktiikka', label: 'Taktiikka', match: 'taktiikka' },
      { to: 'avaukset', label: 'Avaukset', match: 'avaukset' },
      { to: 'pelaa', label: 'Pelaa', match: 'pelaa' },
    ],
  },
];

export function App() {
  const { path, query } = useRoute();
  const [p0 = '', p1, p2] = path;

  let page: ReactNode;
  switch (p0) {
    case '':
      page = <Home />;
      break;
    case 'analyysi':
      page = <Analyze />;
      break;
    case 'peli':
      page = p1 ? <Review key={p1} id={p1} startPly={Number(query.get('siirto')) || undefined} drill={query.get('paluu') === 'virheet'} /> : <Analyze />;
      break;
    case 'lauta':
      page = <FreeBoard key={query.get('fen') ?? ''} initialFen={query.get('fen') ?? undefined} />;
      break;
    case 'avaukset':
      page = <Openings key={`${p1}/${p2}`} id={p1} lineId={p2} />;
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
    case 'loppupelit':
      page = <Endgames />;
      break;
    case 'koordinaatit':
      page = <Coords />;
      break;
    case 'repertuaari':
      page = <Repertoire />;
      break;
    case 'harjoittele':
      page = <Practice />;
      break;
    case 'asetukset':
      page = <Settings />;
      break;
    default:
      page = (
        <div className="page">
          <PageHead title="Sivua ei löytynyt." grey="Osoitteessa on ehkä virhe." />
          <Go onClick={() => navigate('')}>Etusivulle</Go>
        </div>
      );
  }

  return (
    <div className="app">
      <ClsDefs />
      <aside className="sidebar">
        <a className="brand" href="#/">
          Ratsu
        </a>
        <a href="#/analyysi" className="side-cta">
          <span>Analysoi peli</span>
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
          Asetukset
        </a>
      </aside>
      <header className="topbar">
        <a className="brand" href="#/">
          Ratsu
        </a>
        <a href="#/asetukset" className="gear" aria-label="Asetukset"><Icon name="gear" /></a>
      </header>
      <main className="main">
        {p0 !== 'peli' && p0 !== 'analyysi' && p0 !== 'lauta' && <JobBanner />}
        {page}
      </main>
      <nav className="bottomnav">
        <div>
          {NAV.map((n) => (
            <a key={n.to} href={`#/${n.to}`} className={n.match.includes(p0) ? 'on' : ''} aria-current={n.match.includes(p0) ? 'page' : undefined}>
              {n.label}
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}
