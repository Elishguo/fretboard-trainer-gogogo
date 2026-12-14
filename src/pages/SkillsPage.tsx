import { Link } from 'react-router-dom';
import { Shell } from '../components/Shell';
import { copy } from '../copy';
import { SKILLS } from '../model/catalog';
import { neckStats, skillLessonProgress } from '../model/progress';
import { useApp } from '../state/AppState';

export function SkillsPage() {
  const { data } = useApp();
  const neck = neckStats(data);
  return (
    <Shell tab>
      <header className="top">
        <div>
          <p className="eyebrow">{copy.skillsPage.eyebrow}</p>
          <h1>{copy.skillsPage.title}</h1>
        </div>
      </header>
      <div className="stack">
        {SKILLS.map((skill) => {
          const lessonProgress = skillLessonProgress(data, skill.id);
          const ratio = skill.id === 'notes' ? (neck.total === 0 ? 0 : neck.known / neck.total) : lessonProgress.total === 0 ? 0 : lessonProgress.done / lessonProgress.total;
          const label =
            skill.id === 'notes'
              ? copy.skillsPage.known(neck.known, neck.total)
              : copy.skillsPage.lessons(lessonProgress.done, lessonProgress.total);
          return (
            <Link key={skill.id} className="card skill-row" to={`/skills/${skill.id}`}>
              <SkillMark id={skill.id} />
              <div>
                <div className="row-between">
                  <h2>{skill.title}</h2>
                  <span className="muted">{label}</span>
                </div>
                <p>{skill.blurb}</p>
                <div className="bar" aria-hidden="true">
                  <span style={{ width: `${Math.round(ratio * 100)}%` }} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </Shell>
  );
}

function SkillMark({ id }: { id: string }) {
  return (
    <span className={`skill-mark mark-${id}`} aria-hidden="true">
      {id === 'notes' ? 'C' : id === 'intervals' ? '↕' : id === 'triads' ? '△' : id === 'scales' ? '～' : '⌃'}
    </span>
  );
}
