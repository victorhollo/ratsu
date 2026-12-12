import { useNotices, setNotice } from '../lib/notice';
import { navigate } from '../lib/router';

/** One line at the top of the page: storage full, or a new version ready (updates only when pressed). */
export function Notices() {
  const n = useNotices();
  if (n.full)
    return (
      <div className="job" role="alert">
        <span>Selaimen tallennustila on täynnä. Uusimmat muutokset eivät tallentuneet.</span>
        <button className="btn" onClick={() => { setNotice({ full: false }); navigate('asetukset'); }}>
          Avaa asetukset
        </button>
      </div>
    );
  if (n.update)
    return (
      <div className="job" role="status">
        <span>Uusi versio on valmis.</span>
        <button className="btn" onClick={n.update}>
          Päivitä
        </button>
      </div>
    );
  return null;
}
