import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildGoogleCalendarUrl, buildIcsContent } from "../calendar-ics";

describe("Campus Event Calendar Utilities", () => {
  it("builds a valid Google Calendar template URL", () => {
    const url = buildGoogleCalendarUrl({
      id: "event-1",
      title: "DCCP Open House",
      description: "Meet our Baguio City faculty.",
      location: "118 Upper Bonifacio St, Baguio City",
      startDate: "2026-08-15T09:00:00Z",
      endDate: "2026-08-15T12:00:00Z",
    });

    assert.ok(url.startsWith("https://calendar.google.com/calendar/render?"));
    assert.match(url, /text=DCCP\+Open\+House/);
    assert.match(url, /dates=20260815T090000Z%2F20260815T120000Z/);
  });

  it("builds valid RFC 5545 ICS content", () => {
    const ics = buildIcsContent({
      id: "event-2",
      title: "1st Sem Enrollment Cutoff",
      location: "DCCP Baguio",
      startDate: "2026-08-20T00:00:00Z",
      allDay: true,
    });

    assert.match(ics, /BEGIN:VCALENDAR/);
    assert.match(ics, /SUMMARY:1st Sem Enrollment Cutoff/);
    assert.match(ics, /DTSTART;VALUE=DATE:20260820/);
    assert.match(ics, /END:VCALENDAR/);
  });
});
