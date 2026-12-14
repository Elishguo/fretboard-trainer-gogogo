import { Link } from 'react-router-dom';
import { Shell } from '../components/Shell';
import { ThemePicker } from '../components/ThemePicker';
import { copy, streakLabel } from '../copy';
import { dayPart, weekDays } from '../model/review';
import { reminderIsDue } from '../model/progress';
import { todayPlan } from '../model/quiz';
import { useApp } from '../state/AppState';

export function HomePage() {
  const { data, now } = useApp();
  const plan = todayPlan(data, now.getTime());
  const week = weekDays(now);
  const practiced = new Set(data.streak.history);
  const remind = reminderIsDue(data.settings, data.streak, now);

  return (
    <Shell tab>
      <header className="top">
        <div>
          <div className="brand-lockup">
            <img className="brand-mark" src={`${import.meta.env.BASE_URL}logo.svg`} alt="" />
            <p className="eyebrow">{copy.home.brand}</p>
          </div>
          <h1 className="home-hello">{dayPart(now)}</h1>
        </div>
        <div className="streak-pill">{streakLabel(data.streak.current)}</div>
      </header>

      {remind && data.settings.reminderTime ? (
        <div className="banner is-warn">
          <strong>{copy.home.reminderTitle(data.settings.reminderTime)}</strong>
          <span>{copy.home.reminderBody}</span>
        </div>
      ) : null}

      <section className="card home-look">
        <p className="eyebrow">{copy.settings.theme}</p>
        <ThemePicker compact />
      </section>

      <section className="card hero-card is-start">
        <p className="eyebrow">{copy.learn.kicker}</p>
        <h2>{copy.learn.title}</h2>
        <p>{copy.learn.homeBlurb}</p>
        <Link className="btn btn-primary" to="/quiz/notes/learn">
          {copy.learn.start}
        </Link>
      </section>

      <Link className="card basics-entry" to="/basics">
        <p className="eyebrow">{copy.basics.kicker}</p>
        <strong>{copy.basics.homeTitle}</strong>
        <span>{copy.basics.homeBlurb}</span>
      </Link>

      {!data.placement ? (
        <section className="card hero-card">
          <p className="eyebrow">{copy.home.placementEyebrow}</p>
          <h2>{copy.home.placementTitle}</h2>
          <p>{copy.home.placementBody}</p>
          <Link className="btn btn-primary" to="/placement">
            {copy.home.startPlacement}
          </Link>
        </section>
      ) : (
        <p className="level-line">
          {copy.home.placementChip(data.placement.levelLabel)}
          <Link to="/placement">{copy.home.retake}</Link>
        </p>
      )}

      <section className="card">
        <p className="eyebrow">{copy.home.todayEyebrow}</p>
        <h2>{plan.due > 0 ? copy.home.todayDue(plan.due) : copy.home.todayFresh}</h2>
        <p>
          {`Review ${plan.due} · about ${Math.min(plan.fresh, 10)} new spots`}
          <br />
          {`Current lesson: ${plan.lessonTitle}`}
        </p>
        <Link className="btn btn-primary" to="/quiz/notes/today">
          {copy.home.startSession}
        </Link>
      </section>

      <section>
        <h2 className="section-title">{copy.home.quick}</h2>
        <div className="mode-grid">
          {copy.quickModes.map((item) => (
            <Link key={item.to} className="mode-tile" to={item.to}>
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="row-between">
          <h2>{copy.home.week}</h2>
          <span className="muted">{copy.home.best(data.streak.best)}</span>
        </div>
        <div className="week">
          {week.map((day) => (
            <div key={day.date}>
              <i className={dayClass(day, practiced.has(day.date))}>{practiced.has(day.date) ? '✓' : ''}</i>
              <span>{day.weekday}</span>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}

function dayClass(day: { isToday: boolean; isFuture: boolean }, done: boolean): string {
  const names = ['day'];
  if (done) names.push('is-done');
  if (day.isToday) names.push('is-today');
  if (day.isFuture) names.push('is-future');
  return names.join(' ');
}
