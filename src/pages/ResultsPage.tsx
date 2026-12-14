import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shell } from '../components/Shell';
import { accuracyOf, formatDuration, formatPercent, weakestMisses, type SessionSummary } from '../model/quiz';
import { LAST_SESSION_KEY } from '../storage/persist';

export function ResultsPage() {
  const location = useLocation();
  const [summary] = useState<SessionSummary | null>(() => readSummary(location.state));
  if (!summary) {
    return (
      <Shell>
        <header className="top">
          <div>
            <p className="eyebrow">练习结束</p>
            <h1>没有这组成绩</h1>
          </div>
        </header>
        <Link className="btn btn-primary" to="/">
          回今日
        </Link>
      </Shell>
    );
  }

  const accuracy = accuracyOf(summary.correct, summary.total);
  const average = summary.total > 0 ? summary.totalMs / summary.total : 0;
  const weak = weakestMisses(summary.misses);

  return (
    <Shell>
      <header className="top">
        <div>
          <p className="eyebrow">练习结束</p>
          <h1>{summary.title}</h1>
        </div>
      </header>
      <div className="ring" style={{ ['--p' as string]: formatPercent(accuracy) }}>
        <span>{formatPercent(accuracy)}</span>
      </div>
      <div className="stat-row">
        <div>
          <strong>
            {summary.correct}/{summary.total}
          </strong>
          <span>答对</span>
        </div>
        <div>
          <strong>{formatDuration(average)}</strong>
          <span>平均用时</span>
        </div>
        <div>
          <strong>{summary.misses.length}</strong>
          <span>薄弱项</span>
        </div>
      </div>
      <section className="card">
        <h2>最不稳的地方</h2>
        {weak.length === 0 ? (
          <p>这组没有记下来的错题。</p>
        ) : (
          <ul className="weak-list">
            {weak.map((miss) => (
              <li key={miss.key}>
                <span>{miss.label}</span>
                <em>错过 {miss.misses} 次</em>
              </li>
            ))}
          </ul>
        )}
        <p className="muted">答错的位置会回到复习盒，过一阵再出现。</p>
      </section>
      <div className="stack">
        <Link className="btn btn-primary" to={summary.replayPath || '/'}>
          再来一次
        </Link>
        <Link className="btn btn-secondary" to="/progress">
          看进度
        </Link>
        <Link className="btn btn-text" to="/">
          回今日
        </Link>
      </div>
    </Shell>
  );
}

function readSummary(state: unknown): SessionSummary | null {
  const fromState = asSummary(state);
  if (fromState) return fromState;
  try {
    const raw = sessionStorage.getItem(LAST_SESSION_KEY);
    if (!raw) return null;
    return asSummary(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

function asSummary(value: unknown): SessionSummary | null {
  if (!value || typeof value !== 'object') return null;
  const summary = value as Partial<SessionSummary>;
  if (typeof summary.title !== 'string' || typeof summary.total !== 'number' || typeof summary.correct !== 'number') return null;
  return {
    title: summary.title,
    skill: summary.skill ?? 'notes',
    mode: summary.mode ?? '',
    lessonId: summary.lessonId,
    correct: summary.correct,
    total: summary.total,
    totalMs: summary.totalMs ?? 0,
    misses: Array.isArray(summary.misses) ? summary.misses : [],
    finishedAt: summary.finishedAt ?? 0,
    replayPath: summary.replayPath ?? '/',
  };
}
