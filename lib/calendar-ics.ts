export type CalendarEventInput = {
  id: string;
  title: string;
  description?: string | null;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  allDay?: boolean;
  url?: string | null;
};

function formatIcsUtc(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  );
}

function formatIcsDateOnly(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate())
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function resolveEventRange(input: CalendarEventInput): { start: Date; end: Date } {
  const start = new Date(input.startDate);
  const validStart = Number.isNaN(start.getTime()) ? new Date() : start;
  if (input.endDate) {
    const end = new Date(input.endDate);
    if (!Number.isNaN(end.getTime()) && end > validStart) {
      return { start: validStart, end };
    }
  }
  const fallbackEnd = new Date(
    validStart.getTime() + (input.allDay ? 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000),
  );
  return { start: validStart, end: fallbackEnd };
}

export function buildGoogleCalendarUrl(input: CalendarEventInput): string {
  const { start, end } = resolveEventRange(input);
  const dates = input.allDay
    ? `${formatIcsDateOnly(start)}/${formatIcsDateOnly(end)}`
    : `${formatIcsUtc(start)}/${formatIcsUtc(end)}`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    dates,
  });

  if (input.description) {
    params.set("details", input.description);
  }
  if (input.location) {
    params.set("location", input.location);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(input: CalendarEventInput): string {
  const { start, end } = resolveEventRange(input);
  const dtStamp = formatIcsUtc(new Date());
  const dtStart = input.allDay
    ? `DTSTART;VALUE=DATE:${formatIcsDateOnly(start)}`
    : `DTSTART:${formatIcsUtc(start)}`;
  const dtEnd = input.allDay
    ? `DTEND;VALUE=DATE:${formatIcsDateOnly(end)}`
    : `DTEND:${formatIcsUtc(end)}`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Data Center College of The Philippines//Campus Calendar//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${escapeIcsText(input.id)}@dccp.edu.ph`,
    `DTSTAMP:${dtStamp}`,
    dtStart,
    dtEnd,
    `SUMMARY:${escapeIcsText(input.title)}`,
  ];

  if (input.description) {
    lines.push(`DESCRIPTION:${escapeIcsText(input.description)}`);
  }
  if (input.location) {
    lines.push(`LOCATION:${escapeIcsText(input.location)}`);
  }
  if (input.url) {
    lines.push(`URL:${input.url}`);
  }

  lines.push("END:VEVENT", "END:VCALENDAR");
  return lines.join("\r\n");
}
