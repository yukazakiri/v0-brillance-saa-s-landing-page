import type { CourseEnrollmentBadge } from "@/lib/banners/types";
import { cn } from "@/lib/utils";

type EnrollmentStatusBadgeProps = {
  badge: CourseEnrollmentBadge;
  className?: string;
};

const TONE_CLASSES: Record<CourseEnrollmentBadge["tone"], { wrap: string; dot: string }> = {
  open: {
    wrap: "border-emerald-500/30 bg-emerald-50/90 text-emerald-800",
    dot: "bg-emerald-500",
  },
  shs: {
    wrap: "border-[#242854]/25 bg-[#242854]/10 text-[#242854]",
    dot: "bg-[#C79244]",
  },
  inquiry: {
    wrap: "border-amber-500/30 bg-amber-50/90 text-amber-800",
    dot: "bg-amber-500",
  },
  closed: {
    wrap: "border-border bg-muted/85 text-muted-foreground",
    dot: "bg-muted-foreground/60",
  },
};

export default function EnrollmentStatusBadge({
  badge,
  className,
}: EnrollmentStatusBadgeProps) {
  const styles = TONE_CLASSES[badge.tone];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide backdrop-blur-md",
        styles.wrap,
        className,
      )}
    >
      <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
        {badge.pulse ? (
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
              styles.dot,
            )}
          />
        ) : null}
        <span className={cn("relative inline-flex size-1.5 rounded-full", styles.dot)} />
      </span>
      <span>{badge.label}</span>
    </span>
  );
}
