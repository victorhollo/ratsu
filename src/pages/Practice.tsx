import { HubItem } from '../components/ui';
import { puzzleStats } from '../lib/puzzles';
import { navigate } from '../lib/router';
import { useProfile } from '../lib/useProfile';
import { goalStore } from '../lib/goal';

/** "Harjoittele" hub: every training mode in one place. */
export function Practice() {
  const stats = puzzleStats.use();
  const data = useProfile();
  const goal = goalStore.use();
  return (
    <div className="page">
      <div>
        <div className="eyebrow">Kehity</div>
        <h1 className="large-title">Harjoittele</h1>
      </div>

      <h3 className="sec-h">Valmentaja</h3>
      <div className="hub">
        <HubItem feature icon="spark" color="#bf5af2" title="Supervalmentaja" sub="Heikkoudet, vahvuudet ja oma harjoitusohjelma" onClick={() => navigate('valmentaja')} />
        <HubItem
          icon="games"
          color="#30d158"
          title="Tavoitevalmentaja"
          sub={goal ? `Tavoite ${goal.target} · ${goal.weeks} viikkoa` : 'Aseta Elo-tavoite ja saa oma suunnitelma'}
          onClick={() => navigate('valmentaja/tavoite')}
        />
        <HubItem
          icon="target"
          color="#ff9f0a"
          title="Opi virheistäsi"
          sub={data?.due.length ? `${data.due.length} kertausta odottaa` : 'Kertaa omien peliesi virheet'}
          onClick={() => navigate('valmentaja/virheet')}
        />
      </div>

      <h3 className="sec-h">Taktiikka</h3>
      <div className="hub">
        <HubItem icon="puzzle" color="#30d158" title="Tehtävät" sub={`Taktiikkaluku ${stats.rating}`} onClick={() => navigate('taktiikka/tehtavat')} />
        <HubItem icon="cal" color="#0a84ff" title="Päivän tehtävä" sub="Yksi uusi tehtävä joka päivä" onClick={() => navigate('taktiikka/paiva')} />
        <HubItem
          icon="bolt"
          color="#ff375f"
          title="Tehtäväryntäys"
          sub={stats.rushBest ? `Ennätys ${stats.rushBest}` : '5 minuuttia, 3 virhettä'}
          onClick={() => navigate('taktiikka/rush')}
        />
        <HubItem icon="bulb" color="#ffd60a" title="Taktiikan oppitunnit" sub="Haarukat, kiinnitykset, matit ja muut teemat" onClick={() => navigate('taktiikka')} />
      </div>

      <h3 className="sec-h">Avaukset ja pelaaminen</h3>
      <div className="hub">
        <HubItem icon="book" color="#b98c5c" title="Avauskurssit" sub="Opettele ja harjoittele linjoja" onClick={() => navigate('avaukset')} />
        <HubItem icon="cpu" color="#5e5ce6" title="Pelaa konetta vastaan" sub="Tasot 400–3500, vihjeet ja peruutus" onClick={() => navigate('pelaa')} />
        <HubItem icon="board" color="#64d2ff" title="Analyysilauta" sub="Tutki mitä tahansa asemaa moottorilla" onClick={() => navigate('lauta')} />
      </div>
    </div>
  );
}
