import type { BannerTheme } from "@/lib/banners/types";

export type BannerThemeTokens = {
  ribbonBg: string;
  ribbonText: string;
  ribbonBorder: string;
  eyebrowBadge: string;
  ctaButton: string;
  calloutContainer: string;
  calloutAccent: string;
  dotColor: string;
};

export const BANNER_THEME_STYLES: Record<BannerTheme, BannerThemeTokens> = {
  enrollment: {
    ribbonBg: "bg-[#1a3a52]",
    ribbonText: "text-white",
    ribbonBorder: "border-[#C79244]/35",
    eyebrowBadge: "bg-[#C79244]/20 text-[#f3d199] border border-[#C79244]/40",
    ctaButton:
      "bg-[#C79244] text-[#112434] hover:bg-[#d6a354] font-semibold",
    calloutContainer:
      "border-[#1a3a52]/20 bg-gradient-to-r from-[#1a3a52] via-[#1f4460] to-[#173348] text-white",
    calloutAccent: "text-[#f3d199]",
    dotColor: "bg-emerald-400",
  },
  "shs-inquiry": {
    ribbonBg: "bg-[#242854]",
    ribbonText: "text-white",
    ribbonBorder: "border-[#C79244]/40",
    eyebrowBadge: "bg-[#C79244]/20 text-[#f3d199] border border-[#C79244]/40",
    ctaButton:
      "bg-[#C79244] text-[#171936] hover:bg-[#d6a354] font-semibold",
    calloutContainer:
      "border-[#242854]/25 bg-gradient-to-r from-[#242854] via-[#2d3369] to-[#1e2147] text-white",
    calloutAccent: "text-[#f3d199]",
    dotColor: "bg-amber-300",
  },
  scholarship: {
    ribbonBg: "bg-[#144738]",
    ribbonText: "text-white",
    ribbonBorder: "border-emerald-300/30",
    eyebrowBadge: "bg-emerald-400/20 text-emerald-100 border border-emerald-300/35",
    ctaButton:
      "bg-white text-[#144738] hover:bg-emerald-50 font-semibold",
    calloutContainer:
      "border-emerald-700/25 bg-gradient-to-r from-[#144738] via-[#185644] to-[#113d30] text-white",
    calloutAccent: "text-emerald-200",
    dotColor: "bg-emerald-300",
  },
  deadline: {
    ribbonBg: "bg-[#7c4a12]",
    ribbonText: "text-white",
    ribbonBorder: "border-amber-300/35",
    eyebrowBadge: "bg-amber-200/20 text-amber-100 border border-amber-200/40",
    ctaButton:
      "bg-white text-[#5c360b] hover:bg-amber-50 font-semibold",
    calloutContainer:
      "border-amber-700/25 bg-gradient-to-r from-[#6c3f0d] via-[#814d12] to-[#5e360a] text-white",
    calloutAccent: "text-amber-200",
    dotColor: "bg-amber-300",
  },
  urgent: {
    ribbonBg: "bg-[#8b1e24]",
    ribbonText: "text-white",
    ribbonBorder: "border-red-300/35",
    eyebrowBadge: "bg-red-200/20 text-red-100 border border-red-200/40",
    ctaButton: "bg-white text-[#7a171d] hover:bg-red-50 font-semibold",
    calloutContainer:
      "border-red-700/25 bg-gradient-to-r from-[#8b1e24] via-[#9e232a] to-[#74161b] text-white",
    calloutAccent: "text-red-200",
    dotColor: "bg-red-300",
  },
};
