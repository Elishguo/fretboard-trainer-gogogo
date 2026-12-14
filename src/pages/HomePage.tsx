import { Link } from 'react-router-dom';
import { Shell } from '../components/Shell';
import { dayPart, weekDays } from '../model/review';
import { reminderIsDue } from '../model/progress';
import { todayPlan } from '../model/quiz';
import { useApp } from '../state/AppState';

const QUICK = [
  { to: '/quiz/notes/name', title: '说出音名', text: '看品位，选音名' },
  { to: '/quiz/notes/find', title: '找出音符', text: '看音名，点指板' },
  { to: '/quiz/notes/every', title: '全部位置', text: '把同一个音点全' },
  { to: '/quiz/notes/speed', title: '速度挑战', text: '60 秒能认多少' },
] as const;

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
          <p className="eyebrow">指板训练</p>
          <h1>{dayPart(now)}</h1>
        </div>
        <div className="streak-pill">{data.streak.current > 0 ? `连续 ${data.streak.current} 天` : '今天开始'}</div>
      </header>

      {remind ? (
        <div className="banner is-warn">
          <strong>到了 {data.settings.reminderTime}</strong>
          <span>今天还没练。做一组就记上一天。</span>
        </div>
      ) : null}

      {!data.placement ? (
        <section className="card hero-card">
          <p className="eyebrow">先摸个底</p>
          <h2>两分钟，看看从哪一课开始</h2>
          <p>十二道题，有的问音名，有的让你在指板上找。太熟的课可以先跳过。</p>
          <Link className="btn btn-primary" to="/placement">
            开始摸底
          </Link>
        </section>
      ) : (
        <p className="level-line">
          摸底结果 · {data.placement.levelLabel}
          <Link to="/placement">再测一次</Link>
        </p>
      )}

      <section className="card">
        <p className="eyebrow">今日练习</p>
        <h2>{plan.due > 0 ? `有 ${plan.due} 个音到了复习时间` : '从当前这一课往下认'}</h2>
        <p>
          复习 {plan.due} 题 · 新的位置大约 {Math.min(plan.fresh, 10)} 个
          <br />
          当前课：{plan.lessonTitle}
        </p>
        <Link className="btn btn-primary" to="/quiz/notes/today">
          开始今日练习
        </Link>
      </section>

      <section>
        <h2 className="section-title">快速开始</h2>
        <div className="mode-grid">
          {QUICK.map((item) => (
            <Link key={item.to} className="mode-tile" to={item.to}>
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="row-between">
          <h2>本周</h2>
          <span className="muted">最长 {data.streak.best} 天</span>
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
