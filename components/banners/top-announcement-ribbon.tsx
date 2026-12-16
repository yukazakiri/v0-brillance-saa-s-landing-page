"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, X } from "lucide-react";

import CustomInquiryModal from "@/components/admissions/custom-inquiry-modal";
import { trackEvent } from "@/lib/analytics";
import type { InquiryPreset, ResolvedBanner } from "@/lib/banners/types";
import { cn } from "@/lib/utils";

import { BANNER_THEME_STYLES } from "./banner-theme";
import CountdownPill from "./countdown-pill";

const STORAGE_KEY = "dccp_dismissed_ribbons_v1";

type TopAnnouncementRibbonProps = {
  banners: ResolvedBanner[];
};

function readDismissed(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export default function TopAnnouncementRibbon({
  banners,
}: TopAnnouncementRibbonProps) {
  const [dismissedIds, setDismissedIds] = useState<Record<string, number>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryPreset, setInquiryPreset] = useState<InquiryPreset | undefined>(
    undefined,
  );

  useEffect(() => {
    setDismissedIds(readDismissed());
    setHydrated(true);
  }, []);

  const visibleBanners = useMemo(() => {
    if (!hydrated) return banners.slice(0, 1);
    return banners.filter((banner) => !banner.dismissible || !dismissedIds[banner.id]);
  }, [banners, dismissedIds, hydrated]);

  const currentBanner = visibleBanners[activeIndex % Math.max(1, visibleBanners.length)];

  useEffect(() => {
    if (visibleBanners.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((idx) => (idx + 1) % visibleBanners.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [visibleBanners.length]);

  if (!currentBanner) {
    return (
      <CustomInquiryModal
        isOpen={inquiryOpen}
        onOpenChange={setInquiryOpen}
        preset={inquiryPreset}
      />
    );
  }

  const theme = BANNER_THEME_STYLES[currentBanner.theme] || BANNER_THEME_STYLES.enrollment;
  const isExternal = Boolean(
    currentBanner.ctaHref &&
      (currentBanner.ctaHref.startsWith("http://") ||
        currentBanner.ctaHref.startsWith("https://")),
  );

  const handleDismiss = () => {
    const updated = { ...dismissedIds, [currentBanner.id]: Date.now() };
    setDismissedIds(updated);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
    trackEvent("Banner", "DismissRibbon", currentBanner.title);
  };

  const handleInquiryOpen = () => {
    trackEvent("Banner", "ClickRibbonInquiry", currentBanner.title);
    setInquiryPreset(currentBanner.inquiryPreset);
    setInquiryOpen(true);
  };

  return (
    <>
      <div
        role="region"
        aria-label="Campus announcement"
        className={cn(
          "w-full border-b transition-colors",
          theme.ribbonBg,
          theme.ribbonText,
          theme.ribbonBorder,
        )}
      >
        <div className="max-w-[1350px] mx-auto px-3 sm:px-8 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1 flex-wrap sm:flex-nowrap">
            <span className="relative flex size-2 shrink-0" aria-hidden="true">
              <span
                className={cn(
                  "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
                  theme.dotColor,
                )}
              />
              <span
                className={cn("relative inline-flex size-2 rounded-full", theme.dotColor)}
              />
            </span>

            {currentBanner.eyebrow ? (
              <span
                className={cn(
                  "hidden md:inline-flex shrink-0 items-center rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                  theme.eyebrowBadge,
                )}
              >
                {currentBanner.eyebrow}
              </span>
            ) : null}

            <p className="text-xs sm:text-[13px] font-medium leading-snug truncate">
              {currentBanner.headline}
            </p>

            {currentBanner.badgeText ? (
              <span className="hidden lg:inline-flex shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                {currentBanner.badgeText}
              </span>
            ) : null}

            {currentBanner.showCountdown && currentBanner.endsAt ? (
              <CountdownPill endsAt={currentBanner.endsAt} className="hidden sm:inline-flex shrink-0" />
            ) : null}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentBanner.ctaLabel ? (
              currentBanner.ctaActionType === "custom_inquiry" ? (
                <button
                  type="button"
                  onClick={handleInquiryOpen}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] sm:text-xs transition-colors whitespace-nowrap",
                    theme.ctaButton,
                  )}
                >
                  <span>{currentBanner.ctaLabel}</span>
                  <ArrowRight className="size-3" />
                </button>
              ) : currentBanner.ctaHref ? (
                isExternal ? (
                  <a
                    href={currentBanner.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent("Banner", "ClickRibbon", currentBanner.title)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] sm:text-xs transition-colors whitespace-nowrap",
                      theme.ctaButton,
                    )}
                  >
                    <span>{currentBanner.ctaLabel}</span>
                    <ArrowRight className="size-3" />
                  </a>
                ) : (
                  <Link
                    href={currentBanner.ctaHref}
                    onClick={() => trackEvent("Banner", "ClickRibbon", currentBanner.title)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] sm:text-xs transition-colors whitespace-nowrap",
                      theme.ctaButton,
                    )}
                  >
                    <span>{currentBanner.ctaLabel}</span>
                    <ArrowRight className="size-3" />
                  </Link>
                )
              ) : null
            ) : null}

            {visibleBanners.length > 1 ? (
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((idx) => (idx + 1) % visibleBanners.length)
                }
                aria-label="Next announcement"
                className="hidden sm:inline-flex items-center justify-center rounded-full p-1 text-white/75 hover:bg-white/15 hover:text-white transition-colors"
              >
                <ChevronRight className="size-3.5" />
              </button>
            ) : null}

            {currentBanner.dismissible ? (
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss announcement"
                className="inline-flex items-center justify-center rounded-full p-1 text-white/75 hover:bg-white/15 hover:text-white transition-colors"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <CustomInquiryModal
        isOpen={inquiryOpen}
        onOpenChange={setInquiryOpen}
        preset={inquiryPreset}
      />
    </>
  );
}
