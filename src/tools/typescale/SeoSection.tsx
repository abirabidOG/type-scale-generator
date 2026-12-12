import { Link } from "react-router-dom";
import {
  Briefcase,
  Sparkles,
  Maximize2,
  ArrowRight,
  Sliders,
  Layers,
  Shapes,
} from "lucide-react";

interface CrossLinkItem {
  id: string;
  href: string;
  title: string;
  cta: string;
  icon: "shades" | "gradient" | "logo";
  isLive: boolean;
}

const CROSS_LINKS: CrossLinkItem[] = [
  {
    id: "color-shades",
    href: "/color-shades",
    title: "Need a colour scale to match? Try Color Shades Generator",
    cta: "Open Color Shades Generator",
    icon: "shades",
    isLive: true,
  },
  {
    id: "css-gradient",
    href: "/css-gradient",
    title: "Need a hero background for that headline? Try CSS Gradient Generator",
    cta: "Open CSS Gradient Generator",
    icon: "gradient",
    isLive: true,
  },
  {
    id: "logo-kit",
    href: "/logo-kit",
    title: "Need the right logo files too? Try Logo File Kit",
    cta: "Open Logo File Kit",
    icon: "logo",
    isLive: true,
  },
];

export default function SeoSection() {
  const visibleLinks = CROSS_LINKS.filter((item) => item.isLive);

  return (
    <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
      {/* SECTION 1: H2 Headlines and body text that belong together */}
      <div className="rounded-2xl bg-[#F4F2EC] border border-[#E5E1D6] p-6 sm:p-10 space-y-6">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#176E64] border border-[#E5E1D6]">
            <span>Modular Typography Rhythm</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B0B0D]">
            Headlines and body text that belong together
          </h2>
          <p className="text-sm sm:text-base text-[#4F4E55] leading-relaxed">
            Picking H1, H2, and body sizes by eye often leaves pages feeling slightly off-balance.
            Anchoring every heading step to one clean body size and multiplying by a musical scale
            ratio builds instant visual rhythm across hero banners, feature cards, and long-form
            articles.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-[#E5E1D6] p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#176E64]">
              Real Font Preview
            </p>
            <p className="text-sm font-bold text-[#0B0B0D]">Serif &amp; sans testing</p>
            <p className="text-xs text-[#4F4E55] leading-relaxed">
              Test your calculated sizes live in Inter, Fraunces, Libre Baskerville, Space Grotesk, or Playfair Display before exporting tokens.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5E1D6] p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#176E64]">
              Collision-Free Math
            </p>
            <p className="text-sm font-bold text-[#0B0B0D]">Every step distinct</p>
            <p className="text-xs text-[#4F4E55] leading-relaxed">
              Even tight ratios at small 12px base sizes automatically nudge colliding rounded steps so H4 never matches H5.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5E1D6] p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#176E64]">
              CSS, Tailwind &amp; Docs
            </p>
            <p className="text-sm font-bold text-[#0B0B0D]">Copy ready tokens</p>
            <p className="text-xs text-[#4F4E55] leading-relaxed">
              Flip between px and rem, then copy :root CSS custom properties, a Tailwind fontSize object, or a clean reference table.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 2: H2 Which ratio should a brand site use? */}
      <div className="space-y-8">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B0B0D]">
            Which ratio should a brand site use?
          </h2>
          <p className="text-sm sm:text-base text-[#4F4E55] leading-relaxed">
            The right scale ratio depends on how bold your headlines need to feel relative to body paragraphs.
          </p>
        </div>

        {/* 3 Short Points Required by Prompt */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-[#E5E1D6] bg-white p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EBF7F5] text-[#176E64]">
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-[#0B0B0D]">
              Major Third for calm corporate sites
            </h3>
            <p className="text-xs sm:text-sm text-[#4F4E55] leading-relaxed">
              At 1.250 (reaching 49px at H1 on a 16px base), Major Third creates clean, confident hierarchy for SaaS apps, B2B sites, and dashboards without giant headlines crowding small viewports.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E1D6] bg-white p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EBF7F5] text-[#176E64]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-[#0B0B0D]">
              Perfect Fourth for confident marketing pages
            </h3>
            <p className="text-xs sm:text-sm text-[#4F4E55] leading-relaxed">
              At 1.333 (stepping 16, 21, 28, 38, 51, 67px), Perfect Fourth adds stronger editorial punch to landing page hero titles while keeping intermediate subheads balanced.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E1D6] bg-white p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EBF7F5] text-[#176E64]">
              <Maximize2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-[#0B0B0D]">
              Golden Ratio only when headlines are the design
            </h3>
            <p className="text-xs sm:text-sm text-[#4F4E55] leading-relaxed">
              At 1.618, headings jump aggressively—H1 clears 177px on a 16px body. Reserve it for poster-style brand showcases and responsive clamp() display scales.
            </p>
          </div>
        </div>
      </div>

      {/* CROSS-LINKS */}
      {visibleLinks.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#4F4E55] text-center">
            More Free Client-Side Tools
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {visibleLinks.map((link) => (
              <Link
                key={link.id}
                to={link.href}
                className="group rounded-2xl border border-[#E5E1D6] bg-[#F4F2EC] hover:bg-[#EBF7F5] hover:border-[#176E64]/40 p-5 flex flex-col justify-between gap-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176E64]"
              >
                <div className="space-y-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#176E64] border border-[#E5E1D6]">
                    {link.icon === "shades" ? (
                      <Sliders className="h-4 w-4" aria-hidden="true" />
                    ) : link.icon === "gradient" ? (
                      <Layers className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Shapes className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-[#0B0B0D] group-hover:text-[#176E64] transition-colors">
                    {link.title}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#176E64]">
                  <span>{link.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
