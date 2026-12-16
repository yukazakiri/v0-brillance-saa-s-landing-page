"use client";

import { Calendar, CalendarPlus, Download, ExternalLink, MapPin, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { buildGoogleCalendarUrl, buildIcsContent } from "@/lib/calendar-ics";
import type { UnifiedCampusEvent } from "@/lib/events/unified-events";
import { cn } from "@/lib/utils";

type CampusEventsSectionProps = {
  events: UnifiedCampusEvent[];
  schoolYear?: string;
  semester?: string;
  className?: string;
};

const DATE_MONTH = new Intl.DateTimeFormat("en-PH", { month: "short" });
const DATE_DAY = new Intl.DateTimeFormat("en-PH", { day: "2-digit" });
const DATE_TIME = new Intl.DateTimeFormat("en-PH", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function downloadIcsFile(event: UnifiedCampusEvent) {
  const ics = buildIcsContent({
    id: event.id,
    title: event.title,
    description: event.summary,
    location: event.location,
    startDate: event.startDate,
    endDate: event.endDate,
    allDay: event.allDay,
    url: event.registrationUrl,
  });

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function CampusEventsSection({
  events,
  schoolYear,
  semester,
  className,
}: CampusEventsSectionProps) {
  if (events.length === 0) return null;

  return (
    <section
      id="campus-events"
      aria-labelledby="campus-events-heading"
      className={cn("w-full py-14 sm:py-20 border-b border-border bg-background", className)}
    >
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 md:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C79244]">
              <Calendar className="size-3.5" />
              Campus Calendar &amp; Deadlines
              {semester && schoolYear ? ` · ${semester}, SY ${schoolYear}` : ""}
            </span>
            <h2
              id="campus-events-heading"
              className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-foreground"
            >
              Upcoming Campus Events
            </h2>
            <p className="text-sm text-muted-foreground max-w-xl">
              Save enrollment cutoffs, open houses, TESDA assessments, and student activities
              straight to your calendar.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((event) => {
            const parsedStart = new Date(event.startDate);
            const validDate = !Number.isNaN(parsedStart.getTime());
            const gcalUrl = buildGoogleCalendarUrl({
              id: event.id,
              title: event.title,
              description: event.summary,
              location: event.location,
              startDate: event.startDate,
              endDate: event.endDate,
              allDay: event.allDay,
            });

            return (
              <article
                key={event.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs hover:border-[#1a3a52]/40 transition-colors gap-4"
              >
                <div className="flex items-start gap-4">
                  {/* Date badge */}
                  <div className="flex flex-col items-center justify-center rounded-xl bg-[#1a3a52] text-white px-3 py-2 min-w-[58px] shrink-0">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#f3d199]">
                      {validDate ? DATE_MONTH.format(parsedStart) : "TBA"}
                    </span>
                    <span className="font-serif text-2xl font-bold leading-none mt-0.5">
                      {validDate ? DATE_DAY.format(parsedStart) : "--"}
                    </span>
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] uppercase text-muted-foreground">
                        {event.category}
                      </span>
                      {event.requiresRsvp && event.availableSpots !== null && event.availableSpots !== undefined ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                          <Users className="size-2.5" />
                          {event.availableSpots} spots
                        </span>
                      ) : null}
                    </div>

                    <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug text-foreground">
                      {event.title}
                    </h3>

                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {event.summary}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-[11px] text-muted-foreground border-t border-border/60 pt-3">
                  {validDate ? (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="size-3.5 text-[#C79244] shrink-0" />
                      <span>
                        {event.allDay
                          ? parsedStart.toLocaleDateString("en-PH", {
                              weekday: "short",
                              month: "long",
                              day: "numeric",
                              year: "numeric",
                            })
                          : DATE_TIME.format(parsedStart)}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-[#C79244] shrink-0" />
                    <span className="truncate">{event.location}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-full px-3 text-[11px] gap-1"
                  >
                    <a
                      href={gcalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("CampusEvents", "AddGoogleCalendar", event.title)}
                    >
                      <CalendarPlus className="size-3" />
                      <span>Google Cal</span>
                    </a>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      trackEvent("CampusEvents", "DownloadICS", event.title);
                      downloadIcsFile(event);
                    }}
                    className="h-8 rounded-full px-3 text-[11px] gap-1 text-muted-foreground hover:text-foreground"
                  >
                    <Download className="size-3" />
                    <span>.ics</span>
                  </Button>

                  {event.registrationUrl ? (
                    <Button
                      asChild
                      size="sm"
                      className="h-8 rounded-full px-3.5 text-[11px] ml-auto bg-[#1a3a52] text-white hover:bg-[#1a3a52]/90 gap-1"
                    >
                      <a
                        href={event.registrationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent("CampusEvents", "Register", event.title)}
                      >
                        <span>RSVP</span>
                        <ExternalLink className="size-3" />
                      </a>
                    </Button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
