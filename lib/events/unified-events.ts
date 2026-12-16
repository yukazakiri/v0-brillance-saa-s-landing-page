import { fetchKoakademyPublicEvents } from "@/lib/koakademy/client";
import type { KoakademyPublicEvent } from "@/lib/koakademy/types";
import { fetchUpcomingEvents } from "@/lib/sanity/queries";
import type { SanityEvent } from "@/lib/sanity/types";

export type UnifiedCampusEvent = {
  id: string;
  source: "sanity" | "koakademy";
  title: string;
  summary: string;
  category: string;
  startDate: string;
  endDate?: string;
  allDay: boolean;
  location: string;
  format: "in-person" | "virtual" | "hybrid";
  registrationUrl?: string;
  requiresRsvp: boolean;
  availableSpots?: number | null;
  hasAvailableSpots: boolean;
  featured: boolean;
};

function mapSanityEvent(event: SanityEvent): UnifiedCampusEvent {
  const locationParts = [
    event.location?.room,
    event.location?.building,
    event.location?.address,
  ].filter(Boolean);

  return {
    id: `sanity-${event._id}`,
    source: "sanity",
    title: event.title,
    summary: event.summary || "Official DCCP Baguio City campus event.",
    category: event.eventType || "campus",
    startDate: event.startDate,
    endDate: event.endDate,
    allDay: Boolean(event.allDay),
    location:
      event.format === "virtual"
        ? "Online / Virtual"
        : locationParts.join(", ") || "DCCP Baguio City Campus",
    format: event.format || "in-person",
    registrationUrl: event.registration?.url,
    requiresRsvp: Boolean(event.registration?.isRequired),
    availableSpots: event.registration?.capacity ?? null,
    hasAvailableSpots: true,
    featured: Boolean(event.featured),
  };
}

function mapKoakademyEvent(event: KoakademyPublicEvent): UnifiedCampusEvent {
  return {
    id: `koakademy-${event.id}`,
    source: "koakademy",
    title: event.title,
    summary: event.description || "Official campus event from DCCP School Portal.",
    category: event.category || event.type || "academic",
    startDate: event.start_datetime,
    endDate: event.end_datetime ?? undefined,
    allDay: Boolean(event.is_all_day),
    location: event.location || "DCCP Baguio City Campus",
    format: "in-person",
    requiresRsvp: Boolean(event.requires_rsvp),
    availableSpots: event.available_spots,
    hasAvailableSpots: event.has_available_spots,
    featured: event.type === "academic_calendar",
  };
}

export function mergeAndSortCampusEvents(
  sanityEvents: SanityEvent[],
  koakademyEvents: KoakademyPublicEvent[],
  limit = 6,
): UnifiedCampusEvent[] {
  const combined = [
    ...sanityEvents.map(mapSanityEvent),
    ...koakademyEvents.map(mapKoakademyEvent),
  ];

  // Deduplicate by normalized title + YYYY-MM-DD date
  const seen = new Set<string>();
  const unique: UnifiedCampusEvent[] = [];

  for (const item of combined) {
    const dayKey = item.startDate.slice(0, 10);
    const dedupeKey = `${item.title.trim().toLowerCase()}::${dayKey}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    unique.push(item);
  }

  return unique
    .sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate))
    .slice(0, limit);
}

export async function fetchUnifiedCampusEvents(
  limit = 6,
): Promise<UnifiedCampusEvent[]> {
  const [sanityEvents, koakademyEvents] = await Promise.all([
    fetchUpcomingEvents(limit),
    fetchKoakademyPublicEvents(limit),
  ]);

  return mergeAndSortCampusEvents(sanityEvents, koakademyEvents, limit);
}
