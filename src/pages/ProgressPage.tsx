import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Fretboard } from '../components/Fretboard';
import { Shell } from '../components/Shell';
import { SKILLS } from '../model/catalog';
import { neckScope } from '../model/catalog';
import { describePosition, pitchClassAt, positionId, positionsInScope, type FretPosition } from '../model/fretboard';
import { spell } from '../model/notes';
import { boxSummaries, neckStats, skillLessonProgress } from '../model/progress';
import { weekDays } from '../model/review';
import type { Mastery } from '../model/types';
import { useOrientation } from '../hooks/useOrientation';
import { useApp } from '../state/AppState';

const MASTERY_LABEL: Record<Mastery, string> = {
  known: '已会',
  learning: '学习中',
  unknown: '还没练',
};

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
          <p className="eyebrow">指板上的光</p>
          <h1>
            已会 {stats.known}/{stats.total} 个音
          </h1>
        </div>
      </header>
      <p className="lead">
        绿色是已经会的位置，琥珀色还在学。当前范围 {data.settings.enabledStrings.length} 弦 · {data.settings.minFret}–{data.settings.maxFret} 品。
      </p>
      <div className="bar fat" aria-label={`已会 ${Math.round(ratio * 100)}%`}>
        <span style={{ width: `${Math.round(ratio * 100)}%` }} />
      </div>
      <p className="muted count-line">学习中 {stats.learning} · 还没练 {stats.unknown}</p>

      <div className="fret-scroll heat">
        <Fretboard
          scope={scope}
          leftHanded={data.settings.leftHanded}
          orientation={orientation}
          accidental={data.settings.accidental}
          marks={marks}
          showOpenNames
          announceNotes
          onTap={setSelected}
        />
      </div>
      <div className="legend">
        <span><i className="dot known" /> 已会</span>
        <span><i className="dot learning" /> 学习中</span>
        <span><i className="dot unknown" /> 还没练</span>
      </div>
      {selected ? (
        <p className="chip">
          {describePosition(selected, spell(pitchClassAt(selected), data.settings.accidental))}
          {' · '}
          {MASTERY_LABEL[selectedStat?.mastery ?? 'unknown']}
        </p>
      ) : (
        <p className="muted center">点一个品位，可以看它现在算不算会。</p>
      )}

      <h2 className="section-title">各项技能</h2>
      <div className="stack">
        {SKILLS.map((skill) => {
          const lessons = skillLessonProgress(data, skill.id);
          const skillRatio = skill.id === 'notes' ? ratio : lessons.total === 0 ? 0 : lessons.done / lessons.total;
          const label = skill.id === 'notes' ? `${stats.known}/${stats.total}` : `${lessons.done}/${lessons.total} 课`;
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
          <h2>连续 {data.streak.current} 天</h2>
          <span className="muted">最长 {data.streak.best}</span>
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
          <h2>复习盒</h2>
          <span className="muted">{due} 张到期</span>
        </div>
        <p className="muted">答错回到第 1 盒。同一天里答对只升级一次，连续四天答对才会变成已会。</p>
        <div className="box-row">
          {boxes.map((box) => (
            <div key={box.box}>
              <strong>{box.count}</strong>
              <span>第 {box.box} 盒</span>
              <em>{box.due > 0 ? `${box.due} 到期` : ' '}</em>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}
