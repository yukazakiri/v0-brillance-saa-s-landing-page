"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

import { cn } from "@/lib/utils";

type CountdownPillProps = {
  endsAt: string;
  className?: string;
};

function computeRemaining(endsAt: string): string | null {
  const target = Date.parse(endsAt);
  if (Number.isNaN(target)) return null;
  const diffMs = target - Date.now();
  if (diffMs <= 0) return null;

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${Math.max(1, minutes)}m left`;
}

export default function CountdownPill({ endsAt, className }: CountdownPillProps) {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    setLabel(computeRemaining(endsAt));
    const timer = window.setInterval(() => {
      setLabel(computeRemaining(endsAt));
    }, 60000);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  if (!label) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-white/95 backdrop-blur-xs",
        className,
      )}
    >
      <Clock className="size-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
