import { MiniBoard } from '../components/Board';
import { GAMBITS } from '../data/gambits';
import { CourseTrainer } from '../components/CourseTrainer';
import { HubItem, PageHead, Progress } from '../components/ui';
import { COURSES, courseById, type Course } from '../data/openingCourses';
import { courseDone, courseFen, coursePlace, courseProgress, lastCourse } from '../lib/courses';
import { navigate } from '../lib/router';
import { T } from '../lib/i18n';

export function Openings({ id, lineId }: { id?: string; lineId?: string }) {
  const prog = courseProgress.use();
  const last = lastCourse(coursePlace.use());
  const course = id ? courseById(id) : undefined;
  if (course) return <CourseTrainer course={course} lineId={lineId} />;

  const base = COURSES.filter((c) => c.group !== 'gambit');
  const groups: [string, Course[]][] = [
    [T('Aloita tästä'), base.filter((c) => c.id === 'periaatteet' || c.id === 'ansat')],
    [T('Valkeilla'), base.filter((c) => c.side === 'w' && c.id !== 'periaatteet' && c.id !== 'ansat')],
    [T('Mustilla'), base.filter((c) => c.side === 'b' && c.id !== 'ansat')],
  ];
  return (
    <div className="page">
      <PageHead title={T('Avaukset.')} grey={T('Ensimmäiset siirrot kuntoon.')} sub={T('Sinä siirrät, vastustaja vastaa.')} art="pawns" />
      {last && (
        <HubItem solo title={T`Jatka: ${last.name}`} sub={T`${courseDone(last, prog)}/${last.lines.length} linjaa opittu`} onClick={() => navigate(`avaukset/${last.id}`)} />
      )}
      <div className="hub">
        <HubItem title={T('Avausvisa')} sub={T('Tunnista avaus asemasta, 10 kysymystä')} onClick={() => navigate('avausvisa')} />
        <HubItem title={T('Avauspuu')} sub={T('Mitä olet itse pelannut, siirto siirrolta')} onClick={() => navigate('avauspuu')} />
        <HubItem title={T('Gambiitit')} sub={T`${GAMBITS.length} gambiittia: pelaa, kumoa ja sparraa`} onClick={() => navigate('gambiitit')} />
      </div>
      {groups.map(([title, list]) => (
        <section key={title}>
          <h2 className="sec-h">{title}</h2>
          <div className="course-grid">
            {list.map((c) => {
              const d = courseDone(c, prog);
              return (
                <button key={c.id} className="course" onClick={() => navigate(`avaukset/${c.id}`)}>
                  <MiniBoard fen={courseFen(c)} orientation={c.side === 'b' ? 'black' : 'white'} />
                  <div className="course-body">
                    <strong>{c.name}</strong>
                    <span className="muted small">
                      {c.level} · {d ? T`${d}/${c.lines.length} linjaa` : T`${c.lines.length} linjaa`}
                    </span>
                    {d > 0 && <Progress value={d} max={c.lines.length} />}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
