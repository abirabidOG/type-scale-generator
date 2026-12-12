// Google Analytics 4 Event Tracker for Type Scale Generator

export function trackEvent(action: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  try {
    window.gtag("event", action, params);
  } catch (error) {
    console.error("Failed to send GA4 event", error);
  }
}

export function trackTypeScaleCreated(params: {
  basePx: number;
  ratio: number;
  stepsAbove: number;
  stepsBelow: number;
  source: "base" | "ratio" | "steps";
}) {
  trackEvent("type_scale_created", {
    base_px: params.basePx,
    scale_ratio: params.ratio,
    steps_above: params.stepsAbove,
    steps_below: params.stepsBelow,
    change_source: params.source,
  });
}

/**
 * Fired when copying CSS Variables, Tailwind Config, or Plain-Text Table.
 * Structured so `copy_type_scale` is easy to mark as a Key Event in GA4.
 */
export function trackCopyTypeScale(params: {
  copyType: "css_variables" | "tailwind_config" | "plain_table";
  unit: "px" | "rem";
  basePx: number;
  ratio: number;
}) {
  trackEvent("copy_type_scale", {
    event_category: "Conversion",
    event_label:
      params.copyType === "tailwind_config"
        ? "Copy Tailwind Config"
        : params.copyType === "plain_table"
        ? "Copy Type Scale Table"
        : "Copy CSS Variables",
    value: 1,
    copy_type: params.copyType,
    unit: params.unit,
    base_px: params.basePx,
    scale_ratio: params.ratio,
  });
}
