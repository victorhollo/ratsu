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
import { Icon, type IconName } from './components/Icon';
import { ClsDefs } from './components/ClsIcon';
import { Practice } from './pages/Practice';
import { SideGoal, SideRecent } from './components/SideExtras';

const NAV: { to: string; label: string; icon: IconName; match: string[]; subs?: { to: string; label: string; match: string }[] }[] = [
  { to: '', label: 'Tänään', icon: 'house', match: [''] },
  {
    to: 'analyysi', label: 'Pelit', icon: 'games', match: ['analyysi', 'peli', 'lauta'],
    subs: [{ to: 'analyysi', label: 'Analysoi', match: 'analyysi' }, { to: 'lauta', label: 'Analyysilauta', match: 'lauta' }],
  },
  {
    to: 'harjoittele', label: 'Harjoittele', icon: 'target', match: ['harjoittele', 'avaukset', 'taktiikka', 'valmentaja', 'pelaa'],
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
      page = p1 ? <Review key={p1} id={p1} startPly={Number(query.get('siirto')) || undefined} /> : <Analyze />;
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
      page = <Play key={query.get('fen') ?? ''} query={query} />;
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
          <h1>Sivua ei löytynyt</h1>
          <button className="btn" onClick={() => navigate('')}>Etusivulle</button>
        </div>
      );
  }

  return (
    <div className="app">
      <ClsDefs />
      <aside className="sidebar">
        <a className="brand" href="#/">
          <img src="./icon.svg" alt="" width={30} height={30} /> Ratsu
        </a>
        <a href="#/analyysi" className="side-cta">
          <Icon name="plus" /> Analysoi peli
        </a>
        <nav>
          {NAV.map((n) => (
            <div key={n.to} className="nav-group">
              <a href={`#/${n.to}`} className={n.match.includes(p0) && !n.subs?.some((x) => x.match === p0 && x.to !== n.to) ? 'on' : ''}>
                <span className="nav-ic"><Icon name={n.icon} /></span>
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
          <span className="nav-ic"><Icon name="gear" /></span>Asetukset
        </a>
      </aside>
      <header className="topbar">
        <a className="brand" href="#/">
          <img src="./icon.svg" alt="" width={26} height={26} /> Ratsu
        </a>
        <a href="#/asetukset" className="gear" aria-label="Asetukset"><Icon name="gear" /></a>
      </header>
      <main className="main">
        {p0 !== 'peli' && p0 !== 'analyysi' && <JobBanner />}
        {page}
      </main>
      <nav className="bottomnav">
        {NAV.map((n) => (
          <a key={n.to} href={`#/${n.to}`} className={n.match.includes(p0) ? 'on' : ''}>
            <span className="nav-ic"><Icon name={n.icon} size={26} /></span>
            <span>{n.label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
