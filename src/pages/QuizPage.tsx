import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { getSkill } from '../model/catalog';
import { lessonFromQuery } from '../model/quiz';
import type { SkillId } from '../model/types';
import { HarmonySession } from '../quiz/HarmonySession';
import { NoteSession } from '../quiz/NoteSession';

const NOTE_MODES = ['name', 'find', 'every', 'speed', 'today'] as const;
const HARMONY_MODES: Record<Exclude<SkillId, 'notes'>, readonly string[]> = {
  intervals: ['interval'],
  triads: ['triad', 'inversion'],
  scales: ['scale'],
  arpeggios: ['arpeggio'],
};

export function QuizPage() {
  const { skillId, mode } = useParams();
  const [params] = useSearchParams();
  const skill = getSkill(skillId);
  if (!skill || !mode) return <Navigate to="/skills" replace />;
  const lesson = lessonFromQuery(params.get('lesson'), skill.id);

  if (skill.id === 'notes') {
    if (!NOTE_MODES.includes(mode as (typeof NOTE_MODES)[number])) return <Navigate to="/skills/notes" replace />;
    return (
      <NoteSession
        key={`${mode}:${lesson?.id ?? 'free'}`}
        mode={mode as (typeof NOTE_MODES)[number]}
        lesson={lesson}
      />
    );
  }

  if (!HARMONY_MODES[skill.id].includes(mode)) return <Navigate to={`/skills/${skill.id}`} replace />;
  return (
    <HarmonySession
      key={`${mode}:${lesson?.id ?? 'free'}:${params.get('review') ?? ''}`}
      skill={skill.id}
      lesson={lesson}
      review={params.get('review') === '1'}
    />
  );
}
