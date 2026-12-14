import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Fretboard } from '../components/Fretboard';
import { Shell } from '../components/Shell';
import { copy } from '../copy';
import { SKILLS } from '../model/catalog';
import { neckScope } from '../model/catalog';
import { describePosition, pitchClassAt, positionId, positionsInScope, type FretPosition } from '../model/fretboard';
import { spell } from '../model/notes';
import { boxSummaries, neckStats, skillLessonProgress } from '../model/progress';
import { weekDays } from '../model/review';
import type { Mastery } from '../model/types';
import { useOrientation } from '../hooks/useOrientation';
import { useApp } from '../state/AppState';

const MASTERY_LABEL: Record<Mastery, string> = copy.progress.mastery;

export function ProgressPage() {
  const { data, now } = useApp();
  const orientation = useOrientation();
  const stats = neckStats(data);
  const scope = neckScope(data.settings);
  const [selected, setSelected] = useState<FretPosition | null>(null);
  const week = weekDays(now);
  const practiced = new Set(data.streak.history);
  const boxes = boxSummaries(data.cards, now.getTime());
  const due = boxes.reduce((sum, box) => sum + box.due, 0);
  const marks = positionsInScope(scope).flatMap((position) => {
    const mastery = data.positions[positionId(position)]?.mastery;
    if (mastery !== 'known' && mastery !== 'learning') return [];
    return [{ ...position, role: mastery }];
  });
  const selectedStat = selected ? data.positions[positionId(selected)] : undefined;
  const ratio = stats.total === 0 ? 0 : stats.known / stats.total;

  return (
    <Shell tab>
      <header className="top">
        <div>
          <p className="eyebrow">{copy.progress.eyebrow}</p>
          <h1>{copy.progress.known(stats.known, stats.total)}</h1>
        </div>
      </header>
      <p className="lead">
        {copy.progress.lead(data.settings.enabledStrings.length, data.settings.minFret, data.settings.maxFret)}
      </p>
      <div className="bar fat" aria-label={copy.progress.bar(Math.round(ratio * 100))}>
        <span style={{ width: `${Math.round(ratio * 100)}%` }} />
      </div>
      <p className="muted count-line">{copy.progress.counts(stats.learning, stats.unknown)}</p>

      <div className="fret-scroll heat" data-theme={data.settings.fretboardTheme}>
        <Fretboard
          scope={scope}
          leftHanded={data.settings.leftHanded}
          orientation={orientation}
          accidental={data.settings.accidental}
          theme={data.settings.fretboardTheme}
          marks={marks}
          showOpenNames
          announceNotes
          onTap={setSelected}
        />
      </div>
      <div className="legend">
        <span><i className="dot known" /> {copy.progress.legendKnown}</span>
        <span><i className="dot learning" /> {copy.progress.legendLearning}</span>
        <span><i className="dot unknown" /> {copy.progress.legendNew}</span>
      </div>
      {selected ? (
        <p className="chip">
          {describePosition(selected, spell(pitchClassAt(selected), data.settings.accidental))}
          {' · '}
          {MASTERY_LABEL[selectedStat?.mastery ?? 'unknown']}
        </p>
      ) : (
        <p className="muted center">{copy.progress.tap}</p>
      )}

      <h2 className="section-title">{copy.progress.skills}</h2>
      <div className="stack">
        {SKILLS.map((skill) => {
          const lessons = skillLessonProgress(data, skill.id);
          const skillRatio = skill.id === 'notes' ? ratio : lessons.total === 0 ? 0 : lessons.done / lessons.total;
          const label =
            skill.id === 'notes' ? `${stats.known}/${stats.total}` : copy.skillsPage.lessons(lessons.done, lessons.total);
          return (
            <Link key={skill.id} className="card skill-progress" to={`/skills/${skill.id}`}>
              <div className="row-between">
                <strong>{skill.title}</strong>
                <span className="muted">{label}</span>
              </div>
              <div className="bar">
                <span style={{ width: `${Math.round(skillRatio * 100)}%` }} />
              </div>
            </Link>
          );
        })}
      </div>

      <section className="card">
        <div className="row-between">
          <h2>{copy.progress.streak(data.streak.current)}</h2>
          <span className="muted">{copy.progress.best(data.streak.best)}</span>
        </div>
        <div className="week">
          {week.map((day) => (
            <div key={day.date}>
              <i className={['day', practiced.has(day.date) ? 'is-done' : '', day.isToday ? 'is-today' : '', day.isFuture ? 'is-future' : ''].filter(Boolean).join(' ')}>
                {practiced.has(day.date) ? '✓' : ''}
              </i>
              <span>{day.weekday}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="row-between">
          <h2>{copy.progress.boxes}</h2>
          <span className="muted">{copy.progress.due(due)}</span>
        </div>
        <p className="muted">{copy.progress.explain}</p>
        <div className="box-row">
          {boxes.map((box) => (
            <div key={box.box}>
              <strong>{box.count}</strong>
              <span>{copy.progress.box(box.box)}</span>
              <em>{box.due > 0 ? copy.progress.due(box.due) : ' '}</em>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}
