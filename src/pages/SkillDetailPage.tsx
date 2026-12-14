import { Link, Navigate, useParams } from 'react-router-dom';
import { Shell } from '../components/Shell';
import { copy } from '../copy';
import { defaultMode, getSkill, lessonsFor } from '../model/catalog';
import { letterOrder } from '../model/learn';
import { dueHarmonyCards } from '../model/quiz';
import { useApp } from '../state/AppState';

export function SkillDetailPage() {
  const { skillId } = useParams();
  const skill = getSkill(skillId);
  const { data, now } = useApp();
  if (!skill) return <Navigate to="/skills" replace />;
  const lessons = lessonsFor(skill.id);
  const due = skill.id === 'notes' ? 0 : dueHarmonyCards(data, skill.id, now.getTime()).length;

  return (
    <Shell tab>
      <Link className="back-link" to="/skills">
        {`‹ ${copy.skillDetail.back}`}
      </Link>
      <header className="top tight">
        <div>
          <h1>{skill.title}</h1>
        </div>
      </header>
      <p className="lead">{skill.blurb}</p>
      {skill.limitNote ? <p className="note-limit">{skill.limitNote}</p> : null}

      {skill.id === 'notes' ? (
        <div className="stack">
          <Link className="card basics-entry" to="/basics">
            <p className="eyebrow">{copy.basics.kicker}</p>
            <strong>{copy.basics.skill}</strong>
            <span>{copy.basics.homeBlurb}</span>
          </Link>
          <Link className="card hero-card" to="/quiz/notes/learn">
            <p className="eyebrow">{copy.learn.kicker}</p>
            <h2>{copy.learn.title}</h2>
            <p>{copy.learn.blurb}</p>
            <p>
              {copy.learn.letters(
                letterOrder(data.beginner.accidentals).filter((pc) => data.beginner.completed.includes(pc)).length,
                letterOrder(data.beginner.accidentals).length,
              )}
            </p>
          </Link>
          <div className="mode-grid">
          {copy.noteModes.map((item) => (
            <Link key={item.mode} className="mode-tile" to={`/quiz/notes/${item.mode}`}>
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </Link>
          ))}
          </div>
        </div>
      ) : (
        <div className="stack">
          <Link className="btn btn-primary" to={`/quiz/${skill.id}/${defaultMode(skill.id)}`}>
            {copy.skillDetail.free}
          </Link>
          {due > 0 ? (
            <Link className="btn btn-secondary" to={`/quiz/${skill.id}/${defaultMode(skill.id)}?review=1`}>
              {copy.skillDetail.reviewDue(due)}
            </Link>
          ) : (
            <p className="muted center">{copy.skillDetail.noDue}</p>
          )}
        </div>
      )}

      <h2 className="section-title">{copy.skillDetail.lessons}</h2>
      <div className="stack">
        {lessons.map((lesson) => {
          const stat = data.lessons[lesson.id];
          const status = stat?.status ?? 'new';
          const pill = stat?.skipped
            ? copy.skillDetail.skipped
            : status === 'done'
              ? copy.skillDetail.done
              : status === 'active'
                ? copy.skillDetail.active
                : copy.skillDetail.fresh;
          return (
            <article key={lesson.id} className="card lesson">
              <div>
                <div className="row-between">
                  <h3>{lesson.title}</h3>
                  <span className={`pill ${status === 'done' ? 'is-done' : status === 'active' ? 'is-active' : ''}`}>{pill}</span>
                </div>
                <p>{lesson.blurb}</p>
                <Link className="btn btn-secondary" to={`/quiz/${skill.id}/${lesson.mode}?lesson=${lesson.id}`}>
                  {copy.skillDetail.start}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </Shell>
  );
}
