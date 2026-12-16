"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import CustomInquiryModal from "@/components/admissions/custom-inquiry-modal";
import { trackEvent } from "@/lib/analytics";
import type { InquiryPreset, ResolvedBanner } from "@/lib/banners/types";
import { cn } from "@/lib/utils";

import { BANNER_THEME_STYLES } from "./banner-theme";
import CountdownPill from "./countdown-pill";

type CourseOfferBannerProps = {
  banners: ResolvedBanner[];
  className?: string;
};

export default function CourseOfferBanner({
  banners,
  className,
}: CourseOfferBannerProps) {
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryPreset, setInquiryPreset] = useState<InquiryPreset | undefined>(
    undefined,
  );

  if (banners.length === 0) return null;

  return (
    <>
      <div className={cn("flex flex-col gap-4", className)}>
        {banners.map((banner) => {
          const theme =
            BANNER_THEME_STYLES[banner.theme] || BANNER_THEME_STYLES.enrollment;
          const isExternal = Boolean(
            banner.ctaHref &&
              (banner.ctaHref.startsWith("http://") ||
                banner.ctaHref.startsWith("https://")),
          );

          return (
            <section
              key={banner.id}
              aria-label={banner.title}
              className={cn(
                "relative overflow-hidden rounded-2xl border p-6 sm:p-8 shadow-md",
                theme.calloutContainer,
              )}
            >
              <div className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-white/10 blur-3xl" />

              <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    {banner.eyebrow ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest",
                          theme.eyebrowBadge,
                        )}
                      >
                        <Sparkles className="size-3" />
                        {banner.eyebrow}
                      </span>
                    ) : null}

                    {banner.badgeText ? (
                      <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        {banner.badgeText}
                      </span>
                    ) : null}

                    {banner.showCountdown && banner.endsAt ? (
                      <CountdownPill endsAt={banner.endsAt} />
                    ) : null}
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-white leading-tight">
                    {banner.headline}
                  </h2>

                  {banner.message ? (
                    <p className="text-sm leading-relaxed text-white/85">
                      {banner.message}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {banner.ctaLabel ? (
                    banner.ctaActionType === "custom_inquiry" ? (
                      <button
                        type="button"
                        onClick={() => {
                          trackEvent("Banner", "ClickCalloutInquiry", banner.title);
                          setInquiryPreset(banner.inquiryPreset);
                          setInquiryOpen(true);
                        }}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm transition-all shadow-sm hover:shadow",
                          theme.ctaButton,
                        )}
                      >
                        <span>{banner.ctaLabel}</span>
                        <ArrowRight className="size-4" />
                      </button>
                    ) : banner.ctaHref ? (
                      isExternal ? (
                        <a
                          href={banner.ctaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackEvent("Banner", "ClickCallout", banner.title)
                          }
                          className={cn(
                            "inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm transition-all shadow-sm hover:shadow",
                            theme.ctaButton,
                          )}
                        >
                          <span>{banner.ctaLabel}</span>
                          <ArrowRight className="size-4" />
                        </a>
                      ) : (
                        <Link
                          href={banner.ctaHref}
                          onClick={() =>
                            trackEvent("Banner", "ClickCallout", banner.title)
                          }
                          className={cn(
                            "inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs sm:text-sm transition-all shadow-sm hover:shadow",
                            theme.ctaButton,
                          )}
                        >
                          <span>{banner.ctaLabel}</span>
                          <ArrowRight className="size-4" />
                        </Link>
                      )
                    ) : null
                  ) : null}

                  {banner.secondaryCtaLabel && banner.secondaryCtaHref ? (
                    <Link
                      href={banner.secondaryCtaHref}
                      onClick={() =>
                        trackEvent("Banner", "ClickCalloutSecondary", banner.title)
                      }
                      className="inline-flex items-center rounded-full border border-white/30 bg-white/10 px-5 py-3 text-xs sm:text-sm font-medium text-white hover:bg-white/20 transition-colors"
                    >
                      {banner.secondaryCtaLabel}
                    </Link>
                  ) : null}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <CustomInquiryModal
        isOpen={inquiryOpen}
        onOpenChange={setInquiryOpen}
        preset={inquiryPreset}
      />
    </>
  );
}
