import { STRING_COUNT, STRING_GAUGES } from '../model/fretboard';

export type BoardOrientation = 'portrait' | 'landscape';

export interface LayoutPoint {
  stringIndex: number;
  fret: number;
  x: number;
  y: number;
  width: number;
  height: number;
  disabled: boolean;
}

export interface LayoutLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: 'string' | 'fret' | 'nut' | 'partial';
  stringIndex?: number;
  gauge?: number;
}

export interface LayoutLabel {
  x: number;
  y: number;
  text: string;
  anchor: 'middle' | 'start' | 'end';
  emphasis: boolean;
}

export interface BoardGeometry {
  viewW: number;
  viewH: number;
  points: LayoutPoint[];
  lines: LayoutLine[];
  labels: LayoutLabel[];
  inlays: { x: number; y: number }[];
  board: { x: number; y: number; width: number; height: number; radius: number };
}

const SINGLE_INLAYS = new Set([3, 5, 7, 9, 15]);
const DOUBLE_INLAYS = new Set([12]);

export function layoutFretboard(options: {
  minFret: number;
  maxFret: number;
  enabledStrings: readonly number[];
  orientation: BoardOrientation;
  leftHanded: boolean;
  /** Nut-side labels, one per string. Pass string numbers during quizzes so answers stay hidden. */
  nutLabels: readonly string[];
  gap?: number;
}): BoardGeometry {
  const gap = options.gap ?? 54;
  const open = options.minFret === 0 ? Math.round(gap * 0.78) : 0;
  const minFret = options.minFret;
  const maxFret = Math.max(minFret, options.maxFret);
  // Fret 0 is a shorter open-string cell. Every other fret is one full cell.
  const fretSpan = minFret === 0 ? maxFret : maxFret - minFret + 1;
  const neck = open + fretSpan * gap;
  const cross = (STRING_COUNT - 1) * gap;
  const margin = Math.max(46, Math.round(gap * 0.86));
  const portrait = options.orientation === 'portrait';
  const mirrorNeck = !portrait && options.leftHanded;
  const viewW = portrait ? margin * 2 + cross : margin * 2 + neck;
  const viewH = portrait ? margin * 2 + neck : margin * 2 + cross;
  const enabled = new Set(options.enabledStrings);

  const along = (distanceFromNut: number): number => {
    if (!mirrorNeck) return margin + distanceFromNut;
    return viewW - margin - distanceFromNut;
  };
  const across = (stringIndex: number): number => {
    const slot = portrait && options.leftHanded ? STRING_COUNT - 1 - stringIndex : stringIndex;
    return margin + slot * gap;
  };
  const point = (stringIndex: number, distance: number): { x: number; y: number } =>
    portrait ? { x: across(stringIndex), y: along(distance) } : { x: along(distance), y: across(stringIndex) };

  const centerDistance = (fret: number): number => {
    if (minFret === 0) {
      if (fret === 0) return open / 2;
      return open + (fret - 1) * gap + gap / 2;
    }
    return (fret - minFret) * gap + gap / 2;
  };
  const cellSize = (fret: number): number => (fret === 0 ? open : gap);

  const points: LayoutPoint[] = [];
  for (let stringIndex = 0; stringIndex < STRING_COUNT; stringIndex += 1) {
    for (let fret = minFret; fret <= maxFret; fret += 1) {
      const center = point(stringIndex, centerDistance(fret));
      const size = cellSize(fret);
      points.push({
        stringIndex,
        fret,
        x: center.x,
        y: center.y,
        width: portrait ? gap : size,
        height: portrait ? size : gap,
        disabled: !enabled.has(stringIndex),
      });
    }
  }

  const lines: LayoutLine[] = [];
  for (let stringIndex = 0; stringIndex < STRING_COUNT; stringIndex += 1) {
    const start = point(stringIndex, 2);
    const end = point(stringIndex, neck - 2);
    lines.push({
      ...segment(start, end),
      kind: 'string',
      stringIndex,
      gauge: STRING_GAUGES[stringIndex],
    });
  }

  const nutDistance = minFret === 0 ? open : 0;
  const outerLow = point(0, nutDistance);
  const outerHigh = point(STRING_COUNT - 1, nutDistance);
  lines.push({
    ...extended(outerLow, outerHigh, portrait, 8),
    kind: minFret === 0 ? 'nut' : 'partial',
  });

  const firstWire = minFret === 0 ? 1 : minFret;
  for (let fret = firstWire; fret <= maxFret; fret += 1) {
    const distance = minFret === 0 ? open + fret * gap : (fret - minFret + 1) * gap;
    const low = point(0, distance);
    const high = point(STRING_COUNT - 1, distance);
    lines.push({ ...extended(low, high, portrait, 5), kind: 'fret' });
  }

  const labels: LayoutLabel[] = [];
  for (let stringIndex = 0; stringIndex < STRING_COUNT; stringIndex += 1) {
    const at = point(stringIndex, -Math.round(gap * 0.34));
    labels.push({
      x: at.x,
      y: at.y,
      text: options.nutLabels[stringIndex] ?? '',
      anchor: 'middle',
      emphasis: false,
    });
  }

  const highAcross = across(5);
  const lowAcross = across(0);
  const outward = highAcross >= lowAcross ? 1 : -1;
  for (let fret = minFret; fret <= maxFret; fret += 1) {
    const neckPoint = point(5, centerDistance(fret));
    const offset = Math.round(gap * 0.52);
    const x = portrait ? highAcross + outward * offset : neckPoint.x;
    const y = portrait ? neckPoint.y : highAcross + offset;
    labels.push({
      x,
      y,
      text: String(fret),
      anchor: 'middle',
      emphasis: SINGLE_INLAYS.has(fret) || DOUBLE_INLAYS.has(fret),
    });
  }

  const inlays: { x: number; y: number }[] = [];
  const inlayAt = (fret: number, stringA: number, stringB: number) => {
    const a = point(stringA, centerDistance(fret));
    const b = point(stringB, centerDistance(fret));
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };
  for (let fret = minFret; fret <= maxFret; fret += 1) {
    if (SINGLE_INLAYS.has(fret)) inlays.push(inlayAt(fret, 2, 3));
    if (DOUBLE_INLAYS.has(fret)) {
      inlays.push(inlayAt(fret, 1, 2));
      inlays.push(inlayAt(fret, 3, 4));
    }
  }

  return {
    viewW,
    viewH,
    points,
    lines,
    labels,
    inlays,
    board: { x: 8, y: 8, width: viewW - 16, height: viewH - 16, radius: 26 },
  };
}

function segment(start: { x: number; y: number }, end: { x: number; y: number }): Pick<LayoutLine, 'x1' | 'y1' | 'x2' | 'y2'> {
  return { x1: start.x, y1: start.y, x2: end.x, y2: end.y };
}

function extended(
  low: { x: number; y: number },
  high: { x: number; y: number },
  portrait: boolean,
  extra: number,
): Pick<LayoutLine, 'x1' | 'y1' | 'x2' | 'y2'> {
  if (portrait) {
    const left = Math.min(low.x, high.x) - extra;
    const right = Math.max(low.x, high.x) + extra;
    return { x1: left, y1: low.y, x2: right, y2: high.y };
  }
  const top = Math.min(low.y, high.y) - extra;
  const bottom = Math.max(low.y, high.y) + extra;
  return { x1: low.x, y1: top, x2: high.x, y2: bottom };
}
