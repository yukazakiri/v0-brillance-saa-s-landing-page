import { NextResponse } from "next/server";

export type CampusPollDefinition = {
  id: string;
  question: string;
  subtitle: string;
  options: Array<{ id: string; label: string }>;
};

export const ACTIVE_CAMPUS_POLL: CampusPollDefinition = {
  id: "campus-workshop-2026-q4",
  question: "Which free DCCP campus workshop should Student Affairs host next?",
  subtitle: "Cast your vote to help shape upcoming seminars and skill labs in Baguio City.",
  options: [
    { id: "ai-web-dev", label: "Hands-on AI & Full-Stack Web Dev Bootcamp" },
    { id: "career-resume", label: "OJT Readiness, Portfolio & Tech Interview Clinic" },
    { id: "hospitality-barista", label: "Specialty Coffee, Barista & Culinary Showcase" },
    { id: "financial-literacy", label: "Freelancing, Business & Financial Literacy Talk" },
  ],
};

// Lightweight server-side tally store (initialized with zero votes per option)
const globalPollStore = globalThis as typeof globalThis & {
  __dccpPollCounts?: Record<string, Record<string, number>>;
};

function getPollCounts(pollId: string): Record<string, number> {
  if (!globalPollStore.__dccpPollCounts) {
    globalPollStore.__dccpPollCounts = {};
  }
  if (!globalPollStore.__dccpPollCounts[pollId]) {
    globalPollStore.__dccpPollCounts[pollId] = Object.fromEntries(
      ACTIVE_CAMPUS_POLL.options.map((opt) => [opt.id, 0]),
    );
  }
  return globalPollStore.__dccpPollCounts[pollId];
}

export async function GET() {
  const counts = getPollCounts(ACTIVE_CAMPUS_POLL.id);
  const totalVotes = Object.values(counts).reduce((sum, n) => sum + n, 0);

  return NextResponse.json({
    poll: ACTIVE_CAMPUS_POLL,
    counts,
    totalVotes,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      pollId?: string;
      optionId?: string;
    };

    const pollId = body.pollId?.trim() || ACTIVE_CAMPUS_POLL.id;
    const optionId = body.optionId?.trim() || "";

    if (pollId !== ACTIVE_CAMPUS_POLL.id) {
      return NextResponse.json({ error: "Poll not found." }, { status: 404 });
    }

    const isValidOption = ACTIVE_CAMPUS_POLL.options.some(
      (opt) => opt.id === optionId,
    );
    if (!isValidOption) {
      return NextResponse.json(
        { error: "Invalid poll option selected." },
        { status: 400 },
      );
    }

    const counts = getPollCounts(pollId);
    counts[optionId] = (counts[optionId] ?? 0) + 1;
    const totalVotes = Object.values(counts).reduce((sum, n) => sum + n, 0);

    return NextResponse.json({
      success: true,
      poll: ACTIVE_CAMPUS_POLL,
      counts,
      totalVotes,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to record your vote right now." },
      { status: 500 },
    );
  }
}
