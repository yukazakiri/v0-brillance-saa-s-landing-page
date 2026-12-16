"use client";

import { useEffect, useState } from "react";
import { BarChart3, CheckCircle2, Loader2 } from "lucide-react";

import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type PollData = {
  poll: {
    id: string;
    question: string;
    subtitle: string;
    options: Array<{ id: string; label: string }>;
  };
  counts: Record<string, number>;
  totalVotes: number;
};

const STORAGE_KEY = "dccp_campus_poll_votes_v1";

export default function CampusPollCard({ className }: { className?: string }) {
  const [data, setData] = useState<PollData | null>(null);
  const [votedOption, setVotedOption] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/campus-poll")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: PollData | null) => {
        if (!active || !payload) return;
        setData(payload);
        try {
          const saved = window.localStorage.getItem(STORAGE_KEY);
          if (saved) {
            const map = JSON.parse(saved) as Record<string, string>;
            if (map[payload.poll.id]) {
              setVotedOption(map[payload.poll.id]);
            }
          }
        } catch {
          // Ignore storage errors
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  if (!data) return null;

  const handleVote = async (optionId: string) => {
    if (votedOption || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/campus-poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pollId: data.poll.id, optionId }),
      });
      if (!res.ok) return;
      const updated = (await res.json()) as PollData;
      setData(updated);
      setVotedOption(optionId);
      trackEvent("CampusPoll", "Vote", `${data.poll.id}:${optionId}`);

      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        const map = saved ? (JSON.parse(saved) as Record<string, string>) : {};
        map[data.poll.id] = optionId;
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
      } catch {
        // Ignore
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Campus quick poll"
      className={cn(
        "rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C79244]">
            <BarChart3 className="size-3.5" />
            Student Voice · Quick Poll
          </span>
          <h3 className="font-serif text-2xl font-bold text-foreground">
            {data.poll.question}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {data.poll.subtitle}
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-muted px-3 py-1 font-mono text-[11px] font-semibold text-muted-foreground">
          {data.totalVotes} {data.totalVotes === 1 ? "vote" : "votes"}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {data.poll.options.map((opt) => {
          const count = data.counts[opt.id] ?? 0;
          const pct =
            data.totalVotes > 0 ? Math.round((count / data.totalVotes) * 100) : 0;
          const isPicked = votedOption === opt.id;

          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(votedOption) || submitting}
              onClick={() => handleVote(opt.id)}
              className={cn(
                "relative overflow-hidden rounded-xl border p-4 text-left transition-all",
                votedOption
                  ? isPicked
                    ? "border-[#1a3a52] bg-[#1a3a52]/5"
                    : "border-border bg-background"
                  : "border-border bg-background hover:border-[#1a3a52] hover:bg-muted/30 cursor-pointer",
              )}
            >
              {votedOption ? (
                <div
                  className={cn(
                    "absolute inset-y-0 left-0 transition-all duration-500",
                    isPicked ? "bg-[#1a3a52]/15" : "bg-muted/60",
                  )}
                  style={{ width: `${pct}%` }}
                />
              ) : null}

              <div className="relative z-10 flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm font-medium text-foreground flex items-center gap-2">
                  {isPicked ? (
                    <CheckCircle2 className="size-4 text-[#1a3a52] shrink-0" />
                  ) : submitting ? (
                    <Loader2 className="size-3.5 animate-spin text-muted-foreground shrink-0" />
                  ) : null}
                  <span>{opt.label}</span>
                </span>

                {votedOption ? (
                  <span className="font-mono text-xs font-bold text-[#1a3a52] shrink-0">
                    {pct}%
                  </span>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
