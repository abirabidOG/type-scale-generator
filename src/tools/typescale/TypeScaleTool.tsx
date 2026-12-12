import { useState, useMemo, useRef, useEffect } from "react";
import {
  Check,
  Code2,
  Braces,
  Table2,
  ShieldCheck,
  Info,
  Type as TypeIcon,
} from "lucide-react";
import {
  DEFAULT_BASE_PX,
  DEFAULT_RATIO,
  DEFAULT_STEPS_ABOVE,
  DEFAULT_STEPS_BELOW,
  RATIO_PRESETS,
  buildCssVariablesText,
  buildPlainTextTable,
  buildTailwindFontSizeText,
  buildTypeScale,
  clamp,
  formatStepUnit,
  type UnitMode,
} from "./scaleMath";
import { GOOGLE_PREVIEW_FONTS_URL, PREVIEW_FONTS } from "./previewFonts";
import { trackCopyTypeScale, trackTypeScaleCreated } from "./analytics";

type CopyKey = "css" | "tailwind" | "table" | null;

export default function TypeScaleTool() {
  const [basePx, setBasePx] = useState<number>(DEFAULT_BASE_PX);
  const [baseDraft, setBaseDraft] = useState<string>(String(DEFAULT_BASE_PX));
  const [ratio, setRatio] = useState<number>(DEFAULT_RATIO);
  const [ratioDraft, setRatioDraft] = useState<string>(DEFAULT_RATIO.toFixed(3));
  const [stepsAbove, setStepsAbove] = useState<number>(DEFAULT_STEPS_ABOVE);
  const [stepsBelow, setStepsBelow] = useState<number>(DEFAULT_STEPS_BELOW);
  const [unit, setUnit] = useState<UnitMode>("px");
  const [selectedFontId, setSelectedFontId] = useState<string>(PREVIEW_FONTS[0].id);
  const [copiedKey, setCopiedKey] = useState<CopyKey>(null);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Lazy-load Google Fonts for the preview area only
  useEffect(() => {
    const linkId = "type-scale-preview-fonts";
    if (!document.getElementById(linkId)) {
      const link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      link.href = GOOGLE_PREVIEW_FONTS_URL;
      document.head.appendChild(link);
    }
  }, []);

  const { stepsLargestFirst, hasNudge } = useMemo(
    () =>
      buildTypeScale({
        basePx,
        ratio,
        stepsAbove,
        stepsBelow,
      }),
    [basePx, ratio, stepsAbove, stepsBelow]
  );

  const cssVariablesText = useMemo(
    () => buildCssVariablesText(stepsLargestFirst, unit),
    [stepsLargestFirst, unit]
  );

  const tailwindConfigText = useMemo(
    () => buildTailwindFontSizeText(stepsLargestFirst, unit),
    [stepsLargestFirst, unit]
  );

  const plainTextTable = useMemo(
    () => buildPlainTextTable(stepsLargestFirst),
    [stepsLargestFirst]
  );

  const selectedFont = useMemo(
    () => PREVIEW_FONTS.find((f) => f.id === selectedFontId) || PREVIEW_FONTS[0],
    [selectedFontId]
  );

  const setTemporaryCopied = (key: CopyKey) => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    setCopiedKey(key);
    copyTimerRef.current = setTimeout(() => setCopiedKey(null), 1800);
  };

  const writeClipboard = async (text: string, key: CopyKey) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setTemporaryCopied(key);
  };

  const handleBaseSliderChange = (rawVal: number) => {
    const safe = clamp(Math.round(Number.isNaN(rawVal) ? DEFAULT_BASE_PX : rawVal), 12, 24);
    setBasePx(safe);
    setBaseDraft(String(safe));
    trackTypeScaleCreated({
      basePx: safe,
      ratio,
      stepsAbove,
      stepsBelow,
      source: "base",
    });
  };

  const handleBaseTextChange = (rawStr: string) => {
    setBaseDraft(rawStr);
    const parsed = Number(rawStr);
    if (rawStr.trim() !== "" && !Number.isNaN(parsed) && parsed >= 12 && parsed <= 24) {
      const safe = Math.round(parsed);
      setBasePx(safe);
      trackTypeScaleCreated({
        basePx: safe,
        ratio,
        stepsAbove,
        stepsBelow,
        source: "base",
      });
    }
  };

  const handleBaseTextBlur = () => {
    const parsed = Number(baseDraft);
    const safe =
      baseDraft.trim() === "" || Number.isNaN(parsed)
        ? basePx
        : clamp(Math.round(parsed), 12, 24);
    setBasePx(safe);
    setBaseDraft(String(safe));
  };

  const handleSelectRatioPreset = (val: number) => {
    setRatio(val);
    setRatioDraft(val.toFixed(3));
    trackTypeScaleCreated({
      basePx,
      ratio: val,
      stepsAbove,
      stepsBelow,
      source: "ratio",
    });
  };

  const handleCustomRatioChange = (rawStr: string) => {
    setRatioDraft(rawStr);
    const parsed = parseFloat(rawStr);
    if (!Number.isNaN(parsed) && parsed >= 1.01 && parsed <= 2) {
      setRatio(parsed);
      trackTypeScaleCreated({
        basePx,
        ratio: parsed,
        stepsAbove,
        stepsBelow,
        source: "ratio",
      });
    }
  };

  const handleCustomRatioBlur = () => {
    const parsed = parseFloat(ratioDraft);
    const safe = Number.isNaN(parsed) ? ratio : clamp(parsed, 1.01, 2);
    setRatio(safe);
    setRatioDraft(safe.toFixed(3));
  };

  const handleStepsAboveChange = (nextVal: number) => {
    const safe = clamp(Math.round(nextVal), 1, 8);
    setStepsAbove(safe);
    trackTypeScaleCreated({
      basePx,
      ratio,
      stepsAbove: safe,
      stepsBelow,
      source: "steps",
    });
  };

  const handleStepsBelowChange = (nextVal: number) => {
    const safe = clamp(Math.round(nextVal), 0, 4);
    setStepsBelow(safe);
    trackTypeScaleCreated({
      basePx,
      ratio,
      stepsAbove,
      stepsBelow: safe,
      source: "steps",
    });
  };

  const handleCopyCss = async () => {
    await writeClipboard(cssVariablesText, "css");
    trackCopyTypeScale({ copyType: "css_variables", unit, basePx, ratio });
  };

  const handleCopyTailwind = async () => {
    await writeClipboard(tailwindConfigText, "tailwind");
    trackCopyTypeScale({ copyType: "tailwind_config", unit, basePx, ratio });
  };

  const handleCopyTable = async () => {
    await writeClipboard(plainTextTable, "table");
    trackCopyTypeScale({ copyType: "plain_table", unit, basePx, ratio });
  };

  return (
    <section
      aria-label="Type Scale Generator Workspace"
      className="w-full max-w-5xl mx-auto px-4 sm:px-6 space-y-6"
    >
      {/* Controls Card */}
      <div className="rounded-2xl border border-[#E5E1D6] bg-white p-5 sm:p-7 shadow-xs space-y-6">
        {/* Top Controls Row: Base Size + Custom Ratio + px/rem toggle */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Base Font Size (12-24px) */}
          <div className="md:col-span-5 rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC]/60 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="base-size-number"
                className="text-sm font-bold text-[#0B0B0D]"
              >
                Base size (body text)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="base-size-number"
                  data-testid="base-size-number"
                  type="number"
                  min={12}
                  max={24}
                  value={baseDraft}
                  onChange={(e) => handleBaseTextChange(e.target.value)}
                  onBlur={handleBaseTextBlur}
                  aria-label="Base font size in pixels"
                  className="w-16 rounded-xl border border-[#E5E1D6] bg-white px-2.5 py-1.5 font-mono text-sm font-bold text-[#0B0B0D] text-center focus:border-[#176E64] focus:outline-none"
                />
                <span className="text-xs font-bold text-[#4F4E55]">px</span>
              </div>
            </div>

            <input
              id="base-size-slider"
              data-testid="base-size-slider"
              type="range"
              min={12}
              max={24}
              step={1}
              value={basePx}
              onChange={(e) => handleBaseSliderChange(Number(e.target.value))}
              aria-label="Base font size slider"
              className="w-full h-2 rounded-full cursor-pointer bg-white accent-[#176E64]"
            />

            <div className="flex items-center justify-between text-[11px] text-[#4F4E55]">
              <span>12px</span>
              <span>16px (Default)</span>
              <span>24px</span>
            </div>
          </div>

          {/* Steps Above / Below */}
          <div className="md:col-span-4 rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC]/60 p-4 space-y-3">
            <span className="block text-sm font-bold text-[#0B0B0D]">Scale Steps</span>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="steps-above-input"
                  className="block text-xs font-semibold text-[#4F4E55]"
                >
                  Above Body (1–8)
                </label>
                <input
                  id="steps-above-input"
                  data-testid="steps-above-input"
                  type="number"
                  min={1}
                  max={8}
                  value={stepsAbove}
                  onChange={(e) => handleStepsAboveChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5E1D6] bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#0B0B0D] focus:border-[#176E64] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="steps-below-input"
                  className="block text-xs font-semibold text-[#4F4E55]"
                >
                  Below Body (0–4)
                </label>
                <input
                  id="steps-below-input"
                  data-testid="steps-below-input"
                  type="number"
                  min={0}
                  max={4}
                  value={stepsBelow}
                  onChange={(e) => handleStepsBelowChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E5E1D6] bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#0B0B0D] focus:border-[#176E64] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Unit Toggle (px / rem) & Custom Ratio */}
          <div className="md:col-span-3 rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC]/60 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#0B0B0D]">Units</span>
              <div
                role="group"
                aria-label="Size unit toggle"
                className="inline-flex rounded-full border border-[#E5E1D6] bg-white p-0.5"
              >
                {(["px", "rem"] as const).map((u) => {
                  const active = unit === u;
                  return (
                    <button
                      key={u}
                      type="button"
                      data-testid={`unit-toggle-${u}`}
                      aria-pressed={active}
                      onClick={() => setUnit(u)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                        active
                          ? "bg-[#176E64] text-white"
                          : "text-[#4F4E55] hover:text-[#0B0B0D]"
                      }`}
                    >
                      {u}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="custom-ratio-input"
                className="block text-xs font-semibold text-[#4F4E55]"
              >
                Custom Ratio (1.01–2.00)
              </label>
              <input
                id="custom-ratio-input"
                data-testid="custom-ratio-input"
                type="number"
                step="0.001"
                min={1.01}
                max={2}
                value={ratioDraft}
                onChange={(e) => handleCustomRatioChange(e.target.value)}
                onBlur={handleCustomRatioBlur}
                className="w-full rounded-xl border border-[#E5E1D6] bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#0B0B0D] focus:border-[#176E64] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 8 Ratio Presets */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4F4E55]">
              Scale Ratio Presets
            </span>
            <span className="text-xs font-mono text-[#4F4E55]">
              Active: ×{ratio.toFixed(3)}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {RATIO_PRESETS.map((preset) => {
              const isSelected = Math.abs(ratio - preset.value) < 0.0005;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`ratio-preset-${preset.id}`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectRatioPreset(preset.value)}
                  className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176E64] ${
                    isSelected
                      ? "bg-[#176E64] border-[#176E64] text-white shadow-xs"
                      : "bg-white border-[#E5E1D6] text-[#0B0B0D] hover:border-[#176E64]"
                  }`}
                >
                  <span className="block text-xs font-bold truncate">{preset.name}</span>
                  <span
                    className={`block font-mono text-xs mt-0.5 ${
                      isSelected ? "text-white/90" : "text-[#4F4E55]"
                    }`}
                  >
                    {preset.value.toFixed(3)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Preview Font Choice (Preview Only) */}
        <div className="space-y-2.5 pt-2 border-t border-[#E5E1D6]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4F4E55]">
              <TypeIcon className="h-3.5 w-3.5 text-[#176E64]" aria-hidden="true" />
              <span>Preview Font (Applied to Live Preview Only)</span>
            </span>
            <span className="text-xs text-[#4F4E55]">Loaded locally from Google Fonts</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {PREVIEW_FONTS.map((fontOpt) => {
              const active = fontOpt.id === selectedFontId;
              return (
                <button
                  key={fontOpt.id}
                  type="button"
                  data-testid={`font-btn-${fontOpt.id}`}
                  aria-pressed={active}
                  onClick={() => setSelectedFontId(fontOpt.id)}
                  className={`rounded-full px-4 py-2 text-xs font-bold border transition-colors ${
                    active
                      ? "bg-[#0B0B0D] border-[#0B0B0D] text-white"
                      : "bg-[#F4F2EC] border-[#E5E1D6] text-[#0B0B0D] hover:border-[#176E64]"
                  }`}
                >
                  {fontOpt.name}{" "}
                  <span className={active ? "text-white/75" : "text-[#4F4E55]"}>
                    • {fontOpt.category}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Preview Card */}
      <div className="rounded-2xl border border-[#E5E1D6] bg-white p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5E1D6]">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0B0B0D]">
              Live Typography Preview
            </h2>
            <p className="text-xs text-[#4F4E55]">
              Rendered in <strong className="text-[#0B0B0D]">{selectedFont.name}</strong> at exact calculated pixel sizes
            </p>
          </div>
          <span className="rounded-full bg-[#EBF7F5] border border-[#176E64]/25 px-3 py-1 font-mono text-xs font-bold text-[#176E64] w-fit">
            Showing {unit} units
          </span>
        </div>

        <div
          data-testid="live-scale-preview"
          className="divide-y divide-[#E5E1D6] overflow-hidden"
          style={{ fontFamily: selectedFont.cssFamily }}
        >
          {stepsLargestFirst.map((step) => {
            const displaySize = formatStepUnit(step, unit);
            const isBody = step.index === 0;
            const isHeading = step.index > 0;
            return (
              <div
                key={step.key}
                data-testid={`preview-row-${step.key}`}
                className="py-4 sm:py-5 flex flex-col md:flex-row md:items-baseline gap-2 md:gap-6 min-w-0"
              >
                {/* Metadata badge stays readable sans/mono while sample renders in chosen font */}
                <div
                  className="shrink-0 md:w-44 flex flex-wrap md:flex-col items-center md:items-start gap-2 md:gap-0.5"
                  style={{ fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif" }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-extrabold uppercase tracking-wider ${
                        isBody ? "text-[#176E64]" : "text-[#0B0B0D]"
                      }`}
                    >
                      {step.label}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#4F4E55]">
                      {step.multiplierText}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#4F4E55]">
                    <span data-testid={`step-display-size-${step.key}`}>{displaySize}</span>
                    {step.wasNudged && (
                      <span
                        data-testid={`step-nudged-${step.key}`}
                        className="rounded-full bg-[#EBF7F5] px-1.5 py-0.5 text-[10px] font-bold text-[#176E64]"
                      >
                        +1px nudge
                      </span>
                    )}
                  </div>
                </div>

                {/* Live Sample Line */}
                <p
                  data-testid={`sample-text-${step.key}`}
                  className="flex-1 min-w-0 break-words text-[#0B0B0D] m-0"
                  style={{
                    fontSize: `${step.px}px`,
                    lineHeight: step.px >= 32 ? 1.12 : step.px >= 20 ? 1.25 : 1.5,
                    fontWeight: isHeading ? 700 : 400,
                    letterSpacing: step.px >= 32 ? "-0.02em" : "0em",
                  }}
                >
                  {step.sampleText}
                </p>
              </div>
            );
          })}
        </div>

        {/* Rounding & Nudge Rule Line */}
        <div className="rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC] p-4 flex items-start gap-3">
          <Info className="h-4 w-4 shrink-0 text-[#176E64] mt-0.5" aria-hidden="true" />
          <div className="space-y-1 text-xs sm:text-sm text-[#4F4E55] leading-relaxed">
            <p>
              Rounding rule: sizes are rounded to whole pixels, and rem values to three decimals assuming a 16px root. Every step is kept strictly larger than the step below it.
            </p>
            {hasNudge && (
              <p data-testid="nudge-notice" className="font-semibold text-[#176E64]">
                Note: With this small base and tight ratio, adjacent steps collided after rounding, so colliding steps were automatically nudged by 1px so no two steps repeat.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Reference Table (Shows both px & rem regardless of unit toggle) */}
      <div className="rounded-2xl border border-[#E5E1D6] bg-white p-5 sm:p-7 shadow-xs space-y-4">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-extrabold text-[#0B0B0D]">
            Full Scale Reference Table (px &amp; rem)
          </h2>
          <p className="text-xs text-[#4F4E55]">
            Both px and rem values stay visible side by side so nobody has to convert by hand.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table
            data-testid="scale-reference-table"
            className="w-full text-left border-collapse text-xs sm:text-sm"
          >
            <thead>
              <tr className="border-b border-[#E5E1D6] text-[#4F4E55] font-mono text-xs uppercase">
                <th className="py-2.5 pr-3">Step</th>
                <th className="py-2.5 px-3">Multiplier</th>
                <th className="py-2.5 px-3">Pixels (px)</th>
                <th className="py-2.5 px-3">REM (16px root)</th>
                <th className="py-2.5 pl-3">CSS Variable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D6]/70">
              {stepsLargestFirst.map((step) => (
                <tr
                  key={step.key}
                  className={step.index === 0 ? "bg-[#EBF7F5]/45 font-semibold" : ""}
                >
                  <td className="py-2.5 pr-3 font-bold text-[#0B0B0D]">
                    {step.label}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[#4F4E55]">
                    {step.multiplierText}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-[#0B0B0D]">
                    {step.px}px
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-[#176E64]">
                    {step.rem}rem
                  </td>
                  <td className="py-2.5 pl-3 font-mono text-xs text-[#4F4E55]">
                    {step.cssVar}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Output Code & Copy Buttons Card */}
      <div className="rounded-2xl border border-[#E5E1D6] bg-white p-5 sm:p-7 shadow-xs space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4F4E55]">
              CSS Variables Preview ({unit})
            </span>
            <span className="font-mono text-[11px] text-[#4F4E55]">
              :root declaration block
            </span>
          </div>

          <pre
            data-testid="css-variables-code"
            className="rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC] p-4 font-mono text-xs sm:text-sm text-[#0B0B0D] overflow-x-auto whitespace-pre"
          >
            <code>{cssVariablesText}</code>
          </pre>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            data-testid="copy-css-vars-btn"
            onClick={handleCopyCss}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#176E64] hover:bg-[#115E59] text-white px-5 py-3 text-sm font-bold shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176E64]"
          >
            {copiedKey === "css" ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Code2 className="h-4 w-4" aria-hidden="true" />
                <span>Copy CSS Variables</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="copy-tailwind-btn"
            onClick={handleCopyTailwind}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E5E1D6] bg-white hover:border-[#176E64] hover:text-[#176E64] text-[#0B0B0D] px-5 py-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176E64]"
          >
            {copiedKey === "tailwind" ? (
              <>
                <Check className="h-4 w-4 text-[#176E64]" aria-hidden="true" />
                <span className="text-[#176E64]">Copied</span>
              </>
            ) : (
              <>
                <Braces className="h-4 w-4" aria-hidden="true" />
                <span>Copy Tailwind Config</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="copy-table-btn"
            onClick={handleCopyTable}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E5E1D6] bg-white hover:border-[#176E64] hover:text-[#176E64] text-[#0B0B0D] px-5 py-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176E64]"
          >
            {copiedKey === "table" ? (
              <>
                <Check className="h-4 w-4 text-[#176E64]" aria-hidden="true" />
                <span className="text-[#176E64]">Copied</span>
              </>
            ) : (
              <>
                <Table2 className="h-4 w-4" aria-hidden="true" />
                <span>Copy Table</span>
              </>
            )}
          </button>
        </div>

        {/* Confirm accessible copy feedback cleanly */}
        <p className="sr-only" aria-live="polite">
          {copiedKey ? "Copied type scale output to clipboard." : ""}
        </p>
      </div>

      {/* Privacy Badge under the tool */}
      <div className="flex justify-center pt-1">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E1D6] bg-[#F4F2EC] px-4 py-2 text-xs font-semibold text-[#4F4E55] text-center">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#176E64]" aria-hidden="true" />
          <span>
            100% private. Nothing is uploaded, the scale is built in your browser.
          </span>
        </div>
      </div>
    </section>
  );
}
