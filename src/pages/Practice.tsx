import { Art, HubItem, PageHead } from '../components/ui';
import { puzzleStats } from '../lib/puzzles';
import { navigate } from '../lib/router';
import { useProfile } from '../lib/useProfile';
import { goalStore } from '../lib/goal';
import { ENDGAMES } from '../data/endgames';
import { endgameProgress } from './Endgames';
import { coordBest } from './Coords';

/** "Harjoittele" hub: every training mode in one place. */
export function Practice() {
  const stats = puzzleStats.use();
  const data = useProfile();
  const goal = goalStore.use();
  const eg = endgameProgress.use();
  const done = ENDGAMES.filter((e) => eg[e.id]?.done).length;
  const coords = coordBest.use();
  return (
    <div className="page home">
      <PageHead title="Harjoittele." grey="Valitse, mitä kehität." />
      <div className="areas">
        <section className="area">
          <h2>Valmentaja</h2>
          <Art name="king" />
          <div className="hub">
            <HubItem title="Supervalmentaja" sub="Heikkoudet, vahvuudet ja oma harjoitusohjelma" onClick={() => navigate('valmentaja')} />
            <HubItem
              title="Tavoitevalmentaja"
              sub={goal ? `Tavoite ${goal.target} · ${goal.weeks} viikkoa` : 'Aseta Elo-tavoite ja saa oma suunnitelma'}
              onClick={() => navigate('valmentaja/tavoite')}
            />
            <HubItem
              title="Opi virheistäsi"
              sub={data?.due.length ? `${data.due.length} kertausta odottaa` : 'Kertaa omien peliesi virheet'}
              onClick={() => navigate('valmentaja/virheet')}
            />
          </div>
        </section>

        <section className="area dark">
          <h2>Taktiikka</h2>
          <Art name="knight" />
          <div className="hub">
            <HubItem title="Tehtävät" sub={`Taktiikkaluku ${stats.rating}`} onClick={() => navigate('taktiikka/tehtavat')} />
            <HubItem title="Päivän tehtävä" sub="Yksi uusi tehtävä joka päivä" onClick={() => navigate('taktiikka/paiva')} />
            <HubItem title="Tehtäväryntäys" sub={stats.rushBest ? `Ennätys ${stats.rushBest}` : '5 minuuttia, 3 virhettä'} onClick={() => navigate('taktiikka/rush')} />
            <HubItem title="Teemapulmat" sub="Matit, iskut ja loppupelit teemoittain" onClick={() => navigate('taktiikka/teemat')} />
            <HubItem title="Taktiikan oppitunnit" sub="Haarukat, kiinnitykset, matit ja muut teemat" onClick={() => navigate('taktiikka')} />
          </div>
        </section>

        <section className="area">
          <h2>Avaukset ja pelaaminen</h2>
          <Art name="pawn" />
          <div className="hub">
            <HubItem title="Avauskurssit" sub="Opettele ja harjoittele linjoja" onClick={() => navigate('avaukset')} />
            <HubItem title="Oma repertuaari" sub="Avauksesi ja niiden tulokset omista peleistä" onClick={() => navigate('repertuaari')} />
            <HubItem title="Loppupelit" sub={`Voita voitetut asemat · ${done}/${ENDGAMES.length} hallussa`} onClick={() => navigate('loppupelit')} />
            <HubItem title="Koordinaatit" sub={coords.w || coords.b ? `Ennätys ${Math.max(coords.w, coords.b)}` : 'Opi ruutujen nimet 30 sekunnissa'} onClick={() => navigate('koordinaatit')} />
            <HubItem title="Pelaa konetta vastaan" sub="Tasot 400–3500, vihjeet ja peruutus" onClick={() => navigate('pelaa')} />
            <HubItem title="Analyysilauta" sub="Tutki mitä tahansa asemaa moottorilla" onClick={() => navigate('lauta')} />
          </div>
        </section>
      </div>
    </div>
  );
}
