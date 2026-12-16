"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, X } from "lucide-react";

import CustomInquiryModal from "@/components/admissions/custom-inquiry-modal";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/animate-ui/components/radix/dialog";
import { trackEvent } from "@/lib/analytics";
import type { InquiryPreset, ResolvedBanner } from "@/lib/banners/types";
import { cn } from "@/lib/utils";

import { BANNER_THEME_STYLES } from "./banner-theme";
import CountdownPill from "./countdown-pill";

const STORAGE_KEY = "dccp_seen_promos_v1";

type FloatingOfferBannerProps = {
  floatingCards: ResolvedBanner[];
  modals: ResolvedBanner[];
};

function isSuppressed(id: string, frequencyDays: number): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const seen = JSON.parse(raw) as Record<string, number>;
    const lastSeen = seen[id];
    if (!lastSeen) return false;
    return Date.now() - lastSeen < frequencyDays * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

function markSeen(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const seen = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    seen[id] = Date.now();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seen));
  } catch {
    // Ignore storage errors
  }
}

export default function FloatingOfferBanner({
  floatingCards,
  modals,
}: FloatingOfferBannerProps) {
  const [activeModal, setActiveModal] = useState<ResolvedBanner | null>(null);
  const [activeCard, setActiveCard] = useState<ResolvedBanner | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryPreset, setInquiryPreset] = useState<InquiryPreset | undefined>(
    undefined,
  );

  useEffect(() => {
    const eligibleModal = modals.find(
      (b) => !isSuppressed(b.id, b.frequencyDays || 7),
    );
    const eligibleCard = floatingCards.find(
      (b) => !isSuppressed(b.id, b.frequencyDays || 7),
    );

    if (!eligibleModal && !eligibleCard) return;

    const timer = window.setTimeout(() => {
      if (eligibleModal) {
        setActiveModal(eligibleModal);
        trackEvent("Banner", "ViewModal", eligibleModal.title);
      } else if (eligibleCard) {
        setActiveCard(eligibleCard);
        trackEvent("Banner", "ViewFloatingCard", eligibleCard.title);
      }
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [floatingCards, modals]);

  const dismissModal = () => {
    if (activeModal) {
      markSeen(activeModal.id);
      trackEvent("Banner", "DismissModal", activeModal.title);
    }
    setActiveModal(null);
  };

  const dismissCard = () => {
    if (activeCard) {
      markSeen(activeCard.id);
      trackEvent("Banner", "DismissFloatingCard", activeCard.title);
    }
    setActiveCard(null);
  };

  const openInquiry = (banner: ResolvedBanner) => {
    markSeen(banner.id);
    trackEvent("Banner", "ClickPromoInquiry", banner.title);
    setActiveModal(null);
    setActiveCard(null);
    setInquiryPreset(banner.inquiryPreset);
    setInquiryOpen(true);
  };

  return (
    <>
      {/* Spotlight Modal */}
      {activeModal ? (
        <Dialog
          open={Boolean(activeModal)}
          onOpenChange={(open) => {
            if (!open) dismissModal();
          }}
        >
          <DialogContent
            className="max-w-lg overflow-hidden bg-[#F7F5F3] p-0 border-none shadow-2xl"
            from="bottom"
          >
            {(() => {
              const theme =
                BANNER_THEME_STYLES[activeModal.theme] ||
                BANNER_THEME_STYLES.enrollment;
              return (
                <>
                  <DialogHeader
                    className={cn(
                      "p-6 sm:p-7 text-left relative",
                      theme.ribbonBg,
                      theme.ribbonText,
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-2 pr-8">
                      {activeModal.eyebrow ? (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest",
                            theme.eyebrowBadge,
                          )}
                        >
                          <Sparkles className="size-3" />
                          {activeModal.eyebrow}
                        </span>
                      ) : null}
                      {activeModal.showCountdown && activeModal.endsAt ? (
                        <CountdownPill endsAt={activeModal.endsAt} />
                      ) : null}
                    </div>
                    <DialogTitle className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-white leading-tight">
                      {activeModal.headline}
                    </DialogTitle>
                    {activeModal.message ? (
                      <DialogDescription className="text-white/85 text-sm mt-2 leading-relaxed">
                        {activeModal.message}
                      </DialogDescription>
                    ) : null}
                    {activeModal.dismissible ? (
                      <DialogClose
                        onClick={dismissModal}
                        className="text-white/80 hover:text-white hover:bg-white/20 absolute top-4 right-4 transition-colors p-1.5 rounded-full"
                      >
                        <X className="size-4" />
                        <span className="sr-only">Close</span>
                      </DialogClose>
                    ) : null}
                  </DialogHeader>

                  {activeModal.imageUrl ? (
                    <div className="w-full h-44 overflow-hidden bg-muted">
                      <img
                        src={activeModal.imageUrl}
                        alt={activeModal.imageAlt || activeModal.headline}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : null}

                  <div className="p-6 flex flex-wrap items-center justify-between gap-3">
                    {activeModal.ctaLabel ? (
                      activeModal.ctaActionType === "custom_inquiry" ? (
                        <button
                          type="button"
                          onClick={() => openInquiry(activeModal)}
                          className={cn(
                            "inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm transition-colors",
                            theme.ctaButton,
                          )}
                        >
                          <span>{activeModal.ctaLabel}</span>
                          <ArrowRight className="size-4" />
                        </button>
                      ) : activeModal.ctaHref ? (
                        <Link
                          href={activeModal.ctaHref}
                          onClick={() => {
                            markSeen(activeModal.id);
                            trackEvent("Banner", "ClickModal", activeModal.title);
                            setActiveModal(null);
                          }}
                          className={cn(
                            "inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm transition-colors",
                            theme.ctaButton,
                          )}
                        >
                          <span>{activeModal.ctaLabel}</span>
                          <ArrowRight className="size-4" />
                        </Link>
                      ) : null
                    ) : null}

                    {activeModal.dismissible ? (
                      <button
                        type="button"
                        onClick={dismissModal}
                        className="text-xs font-medium text-[#605A57] hover:text-[#1a3a52] underline underline-offset-4"
                      >
                        Maybe later
                      </button>
                    ) : null}
                  </div>
                </>
              );
            })()}
          </DialogContent>
        </Dialog>
      ) : null}

      {/* Floating Bottom-Right Offer Card (positioned clear of Botpress bubble on far bottom-right) */}
      {activeCard && !activeModal ? (
        <aside
          role="region"
          aria-label={activeCard.title}
          className="fixed bottom-24 right-4 sm:right-6 z-40 w-[calc(100vw-2rem)] max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-300"
        >
          {(() => {
            const theme =
              BANNER_THEME_STYLES[activeCard.theme] ||
              BANNER_THEME_STYLES.enrollment;
            return (
              <div
                className={cn(
                  "overflow-hidden rounded-2xl border shadow-2xl",
                  theme.calloutContainer,
                )}
              >
                {activeCard.imageUrl ? (
                  <div className="h-28 w-full overflow-hidden">
                    <img
                      src={activeCard.imageUrl}
                      alt={activeCard.imageAlt || activeCard.headline}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {activeCard.eyebrow ? (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                            theme.eyebrowBadge,
                          )}
                        >
                          <Sparkles className="size-2.5" />
                          {activeCard.eyebrow}
                        </span>
                      ) : null}
                      {activeCard.showCountdown && activeCard.endsAt ? (
                        <CountdownPill endsAt={activeCard.endsAt} />
                      ) : null}
                    </div>
                    {activeCard.dismissible ? (
                      <button
                        type="button"
                        onClick={dismissCard}
                        aria-label="Dismiss offer card"
                        className="rounded-full p-1 text-white/70 hover:bg-white/15 hover:text-white transition-colors"
                      >
                        <X className="size-3.5" />
                      </button>
                    ) : null}
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-serif text-lg font-semibold leading-snug text-white">
                      {activeCard.headline}
                    </h3>
                    {activeCard.message ? (
                      <p className="text-xs leading-relaxed text-white/80 line-clamp-2">
                        {activeCard.message}
                      </p>
                    ) : null}
                  </div>

                  {activeCard.ctaLabel ? (
                    activeCard.ctaActionType === "custom_inquiry" ? (
                      <button
                        type="button"
                        onClick={() => openInquiry(activeCard)}
                        className={cn(
                          "w-full inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs transition-colors",
                          theme.ctaButton,
                        )}
                      >
                        <span>{activeCard.ctaLabel}</span>
                        <ArrowRight className="size-3.5" />
                      </button>
                    ) : activeCard.ctaHref ? (
                      <Link
                        href={activeCard.ctaHref}
                        onClick={() => {
                          markSeen(activeCard.id);
                          trackEvent("Banner", "ClickFloatingCard", activeCard.title);
                          setActiveCard(null);
                        }}
                        className={cn(
                          "w-full inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs transition-colors",
                          theme.ctaButton,
                        )}
                      >
                        <span>{activeCard.ctaLabel}</span>
                        <ArrowRight className="size-3.5" />
                      </Link>
                    ) : null
                  ) : null}
                </div>
              </div>
            );
          })()}
        </aside>
      ) : null}

      <CustomInquiryModal
        isOpen={inquiryOpen}
        onOpenChange={setInquiryOpen}
        preset={inquiryPreset}
      />
    </>
  );
}
