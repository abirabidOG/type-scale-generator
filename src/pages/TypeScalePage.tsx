import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import TypeScaleTool from "../tools/typescale/TypeScaleTool";
import SeoSection from "../tools/typescale/SeoSection";
import FaqSection from "../tools/typescale/FaqSection";
import { BrandIdentityCtaCard } from "../components/BrandIdentityCtaCard";
import { FAQS } from "../tools/typescale/faqs";
import { usePageMeta } from "../hooks/usePageMeta";
import { useIsToolsSubdomain } from "../hooks/useIsToolsSubdomain";

export const TypeScalePage: React.FC = () => {
  const { toolsUrl } = useIsToolsSubdomain();

  usePageMeta({
    title: "Type Scale Generator - Font Sizes That Work Together",
    description:
      "Build a type scale free online. Pick a base size and ratio, preview real text, copy CSS or Tailwind. No sign-up.",
    canonical: "https://tools.abidmahmud.cv/type-scale",
  });

  const jsonLdFaq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const jsonLdApp = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Type Scale Generator - Font Sizes That Work Together",
    url: "https://tools.abidmahmud.cv/type-scale",
    applicationCategory: "DesignApplication",
    operatingSystem: "All (Browser-based)",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description:
      "Pick a base size and a ratio, get a full type scale. Free, no sign-up.",
    browserRequirements: "Requires modern web browser with JavaScript enabled.",
    author: {
      "@type": "Person",
      name: "Abid Mahmud",
      url: "https://www.abidmahmud.cv",
      jobTitle: "Brand Identity Designer",
    },
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  return (
    <div className="min-h-screen bg-white text-ink pt-24 pb-20 selection:bg-[#EBF7F5] selection:text-[#176E64] overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdApp) }}
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          {toolsUrl("/").startsWith("http") ? (
            <a
              href={toolsUrl("/")}
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-4 py-2 font-mono text-xs font-semibold text-ink transition-colors hover:border-[#176E64] hover:bg-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Free Tools</span>
            </a>
          ) : (
            <Link
              to={toolsUrl("/")}
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-4 py-2 font-mono text-xs font-semibold text-ink transition-colors hover:border-[#176E64] hover:bg-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Free Tools</span>
            </Link>
          )}

          <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-smoke">
            <span className="h-2 w-2 rounded-full bg-[#176E64]" />
            100% Client-Side Ready
          </span>
        </div>

        <div className="pt-4 pb-8 sm:pb-12 text-center max-w-4xl mx-auto space-y-4">
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ink leading-[1.05]">
            Free Type Scale Generator
          </h1>

          <p className="text-base sm:text-lg text-smoke max-w-2xl mx-auto font-normal leading-relaxed">
            Pick a base size and a ratio, get a full type scale. Free, no sign-up.
          </p>
        </div>

        <TypeScaleTool />

        <div className="mt-16">
          <SeoSection />
        </div>

        <div className="mt-12">
          <FaqSection />
        </div>

        <div className="mt-16 space-y-4">
          <BrandIdentityCtaCard />
          <p className="text-center text-xs text-[#4F4E55]">
            Type Scale Generator - Free tools by Abid Mahmud, Brand Identity Designer -{" "}
            <a
              href="https://www.abidmahmud.cv"
              className="text-[#176E64] font-semibold underline underline-offset-4 hover:text-[#115E59]"
            >
              abidmahmud.cv
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};
