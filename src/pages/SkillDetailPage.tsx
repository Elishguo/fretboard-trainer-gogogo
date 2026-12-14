import { Link, Navigate, useParams } from 'react-router-dom';
import { Shell } from '../components/Shell';
import { defaultMode, getSkill, lessonsFor } from '../model/catalog';
import { dueHarmonyCards } from '../model/quiz';
import { useApp } from '../state/AppState';

const NOTE_MODES = [
  { mode: 'name', title: '说出音名', text: '品位亮起来，从十二个音名里选。' },
  { mode: 'find', title: '找出音符', text: '给你一个音名，点中范围内任意一处。' },
  { mode: 'every', title: '全部位置', text: '同一个音，这一段琴颈上的每一处都要点到。' },
  { mode: 'speed', title: '速度挑战', text: '60 秒，一直说音名。' },
] as const;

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
        ‹ 技能
      </Link>
      <header className="top tight">
        <div>
          <h1>{skill.title}</h1>
        </div>
      </header>
      <p className="lead">{skill.blurb}</p>
      {skill.limitNote ? <p className="note-limit">{skill.limitNote}</p> : null}

      {skill.id === 'notes' ? (
        <div className="mode-grid">
          {NOTE_MODES.map((item) => (
            <Link key={item.mode} className="mode-tile" to={`/quiz/notes/${item.mode}`}>
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="stack">
          <Link className="btn btn-primary" to={`/quiz/${skill.id}/${defaultMode(skill.id)}`}>
            自由练习
          </Link>
          {due > 0 ? (
            <Link className="btn btn-secondary" to={`/quiz/${skill.id}/${defaultMode(skill.id)}?review=1`}>
              复习到期的 {due} 项
            </Link>
          ) : (
            <p className="muted center">还没有到期的复习卡片。做错的题会在之后排进来。</p>
          )}
        </div>
      )}

      <h2 className="section-title">课程</h2>
      <div className="stack">
        {lessons.map((lesson) => {
          const stat = data.lessons[lesson.id];
          const status = stat?.status ?? 'new';
          const pill = stat?.skipped ? '摸底跳过' : status === 'done' ? '已完成' : status === 'active' ? '练过' : '未开始';
          return (
            <article key={lesson.id} className="card lesson">
              <div>
                <div className="row-between">
                  <h3>{lesson.title}</h3>
                  <span className={`pill ${status === 'done' ? 'is-done' : status === 'active' ? 'is-active' : ''}`}>{pill}</span>
                </div>
                <p>{lesson.blurb}</p>
                <Link className="btn btn-secondary" to={`/quiz/${skill.id}/${lesson.mode}?lesson=${lesson.id}`}>
                  开始这课
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </Shell>
  );
}
