import { useState } from 'react';
import { Fretboard } from '../components/Fretboard';
import { Shell } from '../components/Shell';
import { STANDARD_OPEN_PC } from '../model/fretboard';
import { spell } from '../model/notes';
import { ABSOLUTE_MAX_FRET } from '../model/fretboard';
import type { AccidentalStyle, NoteFilter } from '../model/types';
import { useOrientation } from '../hooks/useOrientation';
import { cx } from '../lib/cx';
import { useApp } from '../state/AppState';

const PREVIEW = {
  enabledStrings: [0, 1, 2, 3, 4, 5],
  minFret: 0,
  maxFret: 3,
  noteFilter: 'chromatic' as const,
};

export function SettingsPage() {
  const { data, patchSettings, toggleString, setFret, clearProgress } = useApp();
  const orientation = useOrientation();
  const [armed, setArmed] = useState(false);
  const { settings } = data;
  const tuning = STANDARD_OPEN_PC.map((pc) => spell(pc, 'sharp')).join(' ');

  return (
    <Shell tab>
      <header className="top">
        <div>
          <p className="eyebrow">只存在这台设备</p>
          <h1>设置</h1>
        </div>
      </header>

      <section className="card">
        <h2>指板</h2>
        <p className="muted">至少留一根弦。默认 0–12 品，六根弦一共 78 个位置。</p>
        <div className="string-row">
          {STANDARD_OPEN_PC.map((pc, stringIndex) => {
            const on = settings.enabledStrings.includes(stringIndex);
            return (
              <button
                key={stringIndex}
                type="button"
                className={cx(on && 'is-on')}
                aria-pressed={on}
                onClick={() => toggleString(stringIndex)}
              >
                <strong>{6 - stringIndex}</strong>
                <span>{spell(pc, settings.accidental)}</span>
              </button>
            );
          })}
        </div>
        <div className="fret-bounds">
          <Stepper label="最低品" value={settings.minFret} min={0} max={ABSOLUTE_MAX_FRET} onChange={(value) => setFret('min', value)} />
          <Stepper label="最高品" value={settings.maxFret} min={0} max={ABSOLUTE_MAX_FRET} onChange={(value) => setFret('max', value)} />
        </div>
      </section>

      <section className="card">
        <h2>音名</h2>
        <p className="field-label">出题范围</p>
        <div className="segment" role="group" aria-label="出题范围">
          <SegmentButton on={settings.noteFilter === 'chromatic'} onClick={() => patchSettings({ noteFilter: 'chromatic' satisfies NoteFilter })}>
            十二个音
          </SegmentButton>
          <SegmentButton on={settings.noteFilter === 'naturals'} onClick={() => patchSettings({ noteFilter: 'naturals' satisfies NoteFilter })}>
            只练自然音
          </SegmentButton>
        </div>
        <p className="field-label">升降号写法</p>
        <div className="segment" role="group" aria-label="升降号写法">
          <SegmentButton on={settings.accidental === 'sharp'} onClick={() => patchSettings({ accidental: 'sharp' satisfies AccidentalStyle })}>
            升号 C#
          </SegmentButton>
          <SegmentButton on={settings.accidental === 'flat'} onClick={() => patchSettings({ accidental: 'flat' satisfies AccidentalStyle })}>
            降号 Db
          </SegmentButton>
        </div>
      </section>

      <section className="card">
        <h2>左右手</h2>
        <Toggle
          label="左手镜像"
          detail="琴颈换到另一边，低音弦也跟着换。"
          checked={settings.leftHanded}
          onChange={(checked) => patchSettings({ leftHanded: checked })}
        />
        <div className="fret-scroll preview">
          <Fretboard
            scope={PREVIEW}
            leftHanded={settings.leftHanded}
            orientation={orientation === 'landscape' ? 'landscape' : 'portrait'}
            accidental={settings.accidental}
            marks={[]}
            showOpenNames
            gap={30}
          />
        </div>
      </section>

      <section className="card">
        <h2>声音</h2>
        <Toggle
          label="答完播放这个音"
          detail="第一次点按会打开手机的声音权限。"
          checked={settings.sound}
          onChange={(checked) => patchSettings({ sound: checked })}
        />
      </section>

      <section className="card">
        <h2>练习提醒</h2>
        <Toggle
          label="每天提醒"
          detail="到点之后如果今天还没练，首页会提示。系统通知还没接。"
          checked={settings.reminderTime !== null}
          onChange={(checked) => patchSettings({ reminderTime: checked ? settings.reminderTime ?? '20:00' : null })}
        />
        {settings.reminderTime ? (
          <label className="time-label">
            时间
            <input
              type="time"
              value={settings.reminderTime}
              onChange={(event) => patchSettings({ reminderTime: event.target.value || null })}
            />
          </label>
        ) : null}
      </section>

      <section className="card">
        <h2>调弦</h2>
        <p className="tuning-now">标准调弦 · {tuning}</p>
        <div className="tuning-later">
          <span>Drop D</span>
          <span>Open G</span>
          <span>DADGAD</span>
        </div>
        <p className="muted">其他调弦以后再加。现在所有音都按标准音高算。</p>
      </section>

      <section className="card">
        <h2>数据</h2>
        <p className="muted">进度、连续天数和复习卡片都在这个浏览器里，没有账号。</p>
        {armed ? (
          <div className="stack">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                clearProgress();
                setArmed(false);
              }}
            >
              确认清除练习记录
            </button>
            <button type="button" className="btn btn-text" onClick={() => setArmed(false)}>
              取消
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={() => setArmed(true)}>
            清除练习记录
          </button>
        )}
        <p className="credit">
          结构上参考了开源项目 guitar-fretboard-trainer-web 的分层方式。那个仓库没有许可证，所以这里没有使用它的代码。本应用与 Fretboard Trainer Pro 无关。
        </p>
      </section>
    </Shell>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="stepper">
      <span>{label}</span>
      <div>
        <button type="button" aria-label={`${label}减少`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          −
        </button>
        <strong>{value}</strong>
        <button type="button" aria-label={`${label}增加`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          +
        </button>
      </div>
    </div>
  );
}

function SegmentButton({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" className={cx(on && 'is-on')} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

function Toggle({
  label,
  detail,
  checked,
  onChange,
}: {
  label: string;
  detail: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="toggle-row">
      <span>
        <strong>{label}</strong>
        <small>{detail}</small>
      </span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}
