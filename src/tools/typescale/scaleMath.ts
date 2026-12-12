export type UnitMode = "px" | "rem";

export interface RatioPreset {
  id: string;
  name: string;
  value: number;
}

export const RATIO_PRESETS: RatioPreset[] = [
  { id: "minor-second", name: "Minor Second", value: 1.067 },
  { id: "major-second", name: "Major Second", value: 1.125 },
  { id: "minor-third", name: "Minor Third", value: 1.2 },
  { id: "major-third", name: "Major Third", value: 1.25 },
  { id: "perfect-fourth", name: "Perfect Fourth", value: 1.333 },
  { id: "augmented-fourth", name: "Augmented Fourth", value: 1.414 },
  { id: "perfect-fifth", name: "Perfect Fifth", value: 1.5 },
  { id: "golden-ratio", name: "Golden Ratio", value: 1.618 },
];

export const DEFAULT_BASE_PX = 16;
export const DEFAULT_RATIO = 1.25;
export const DEFAULT_STEPS_ABOVE = 5;
export const DEFAULT_STEPS_BELOW = 2;

export interface TypeScaleStep {
  index: number; // negative below body, 0 body, positive above
  label: string;
  key: string; // tailwind / css key (e.g. 'caption', 'small', 'body', 'h5'..'h1', 'display')
  cssVar: string;
  multiplier: number;
  multiplierText: string;
  rawPx: number;
  px: number;
  rem: string; // rounded to 3 decimal places
  wasNudged: boolean;
  sampleText: string;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function getStepMeta(index: number): { label: string; key: string; sampleText: string } {
  if (index === 0) {
    return {
      label: "Body",
      key: "body",
      sampleText:
        "Clear typography keeps every landing page easy to scan and comfortable to read.",
    };
  }
  if (index < 0) {
    const abs = Math.abs(index);
    if (abs === 1) {
      return {
        label: "Small",
        key: "small",
        sampleText: "Supporting UI notes, timestamps, and form helper text stay crisp.",
      };
    }
    if (abs === 2) {
      return {
        label: "Caption",
        key: "caption",
        sampleText: "100% private in-browser type calculation with zero uploads.",
      };
    }
    if (abs === 3) {
      return {
        label: "Overline",
        key: "overline",
        sampleText: "DESIGN SYSTEM TOKEN • CAPTION LEVEL",
      };
    }
    return {
      label: "Micro",
      key: "micro",
      sampleText: "LEGAL FOOTNOTE & METADATA LABEL",
    };
  }

  // index > 0
  if (index <= 5) {
    const headingNum = 6 - index; // 1 -> H5, 2 -> H4, 3 -> H3, 4 -> H2, 5 -> H1
    return {
      label: `H${headingNum}`,
      key: `h${headingNum}`,
      sampleText:
        headingNum <= 2
          ? "A brand people remember"
          : "Design systems built to scale cleanly",
    };
  }

  const displayIdx = index - 5;
  return {
    label: displayIdx === 1 ? "Display" : `Display ${displayIdx}`,
    key: displayIdx === 1 ? "display" : `display-${displayIdx}`,
    sampleText: "A brand people remember",
  };
}

/**
 * Generates an ascending (or descending) typographic scale anchored to basePx at Body (index 0).
 * Rounds pixel values to whole pixels and nudges colliding steps by at least 1px so every step
 * remains strictly larger than the step immediately beneath it.
 */
export function buildTypeScale(params: {
  basePx: number;
  ratio: number;
  stepsAbove: number;
  stepsBelow: number;
}): {
  stepsLargestFirst: TypeScaleStep[];
  hasNudge: boolean;
} {
  const safeBase = clamp(Math.round(params.basePx * 100) / 100, 12, 24);
  const safeRatio = clamp(params.ratio, 1.01, 2.0);
  const aboveCount = clamp(Math.round(params.stepsAbove), 1, 8);
  const belowCount = clamp(Math.round(params.stepsBelow), 0, 4);

  const bodyRoundedPx = Math.round(safeBase);
  const byIndex = new Map<number, TypeScaleStep>();
  let hasNudge = false;

  const makeEntry = (
    index: number,
    rawPx: number,
    px: number,
    multiplier: number,
    wasNudged: boolean
  ): TypeScaleStep => {
    const meta = getStepMeta(index);
    return {
      index,
      label: meta.label,
      key: meta.key,
      cssVar: `--text-${meta.key}`,
      multiplier,
      multiplierText: `x${multiplier.toFixed(2)}`,
      rawPx,
      px,
      rem: (px / 16).toFixed(3),
      wasNudged,
      sampleText: meta.sampleText,
    };
  };

  byIndex.set(0, makeEntry(0, safeBase, bodyRoundedPx, 1, false));

  // Build steps above Body strictly increasing (+1..+aboveCount)
  let prevUpperPx = bodyRoundedPx;
  for (let i = 1; i <= aboveCount; i++) {
    const mult = Math.pow(safeRatio, i);
    const rawPx = safeBase * mult;
    let rounded = Math.round(rawPx);
    let wasNudged = false;
    if (rounded <= prevUpperPx) {
      rounded = prevUpperPx + 1;
      wasNudged = true;
      hasNudge = true;
    }
    prevUpperPx = rounded;
    byIndex.set(i, makeEntry(i, rawPx, rounded, mult, wasNudged));
  }

  // Build steps below Body strictly decreasing (-1..-belowCount)
  let prevLowerPx = bodyRoundedPx;
  for (let i = 1; i <= belowCount; i++) {
    const mult = Math.pow(safeRatio, -i);
    const rawPx = safeBase * mult;
    let rounded = Math.round(rawPx);
    let wasNudged = false;
    if (rounded >= prevLowerPx) {
      rounded = Math.max(8, prevLowerPx - 1);
      wasNudged = true;
      hasNudge = true;
    }
    prevLowerPx = rounded;
    byIndex.set(-i, makeEntry(-i, rawPx, rounded, mult, wasNudged));
  }

  const stepsLargestFirst: TypeScaleStep[] = [];
  for (let idx = aboveCount; idx >= -belowCount; idx--) {
    const item = byIndex.get(idx);
    if (item) stepsLargestFirst.push(item);
  }

  return { stepsLargestFirst, hasNudge };
}

export function formatStepUnit(step: TypeScaleStep, unit: UnitMode): string {
  return unit === "px" ? `${step.px}px` : `${step.rem}rem`;
}

export function buildCssVariablesText(
  stepsLargestFirst: TypeScaleStep[],
  unit: UnitMode
): string {
  // Ascending from smallest (--text-caption) through largest (--text-h1 / --text-display)
  const ascending = [...stepsLargestFirst].reverse();
  const lines = ascending.map((s) => `  ${s.cssVar}: ${formatStepUnit(s, unit)};`);
  return `:root {\n${lines.join("\n")}\n}`;
}

export function buildTailwindFontSizeText(
  stepsLargestFirst: TypeScaleStep[],
  unit: UnitMode
): string {
  const ascending = [...stepsLargestFirst].reverse();
  const lines = ascending.map((s) => {
    const keyName = s.key.includes("-") ? `'${s.key}'` : s.key;
    return `  ${keyName}: '${formatStepUnit(s, unit)}',`;
  });
  return `{\n${lines.join("\n")}\n}`;
}

export function buildPlainTextTable(stepsLargestFirst: TypeScaleStep[]): string {
  const header = "Step       Multiplier   px      rem";
  const rows = stepsLargestFirst.map((s) => {
    const col1 = s.label.padEnd(10, " ");
    const col2 = s.multiplierText.padEnd(12, " ");
    const col3 = `${s.px}px`.padEnd(7, " ");
    const col4 = `${s.rem}rem`;
    return `${col1} ${col2} ${col3} ${col4}`;
  });
  return [header, ...rows].join("\n");
}
