import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shell } from '../components/Shell';
import { copy } from '../copy';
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
            <p className="eyebrow">{copy.results.eyebrow}</p>
            <h1>{copy.results.missingTitle}</h1>
          </div>
        </header>
        <Link className="btn btn-primary" to="/">
          {copy.results.home}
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
          <p className="eyebrow">{copy.results.eyebrow}</p>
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
          <span>{copy.results.correct}</span>
        </div>
        <div>
          <strong>{formatDuration(average)}</strong>
          <span>{copy.results.avg}</span>
        </div>
        <div>
          <strong>{summary.misses.length}</strong>
          <span>{copy.results.weakCount}</span>
        </div>
      </div>
      <section className="card">
        <h2>{copy.results.weakTitle}</h2>
        {weak.length === 0 ? (
          <p>{copy.results.none}</p>
        ) : (
          <ul className="weak-list">
            {weak.map((miss) => (
              <li key={miss.key}>
                <span>{miss.label}</span>
                <em>{copy.results.missed(miss.misses)}</em>
              </li>
            ))}
          </ul>
        )}
        <p className="muted">{copy.results.note}</p>
      </section>
      <div className="stack">
        <Link className="btn btn-primary" to={summary.replayPath || '/'}>
          {copy.results.again}
        </Link>
        <Link className="btn btn-secondary" to="/progress">
          {copy.results.progress}
        </Link>
        <Link className="btn btn-text" to="/">
          {copy.results.home}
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
