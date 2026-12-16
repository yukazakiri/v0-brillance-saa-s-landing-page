import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ACTIVE_CAMPUS_POLL, GET, POST } from "../route";

describe("Campus Quick Poll API", () => {
  it("returns the active poll definition and tally counts on GET", async () => {
    const res = await GET();
    assert.equal(res.status, 200);
    const data = (await res.json()) as {
      poll: { id: string; options: Array<{ id: string }> };
      counts: Record<string, number>;
      totalVotes: number;
    };
    assert.equal(data.poll.id, ACTIVE_CAMPUS_POLL.id);
    assert.ok(data.poll.options.length >= 3);
    assert.equal(typeof data.totalVotes, "number");
  });

  it("increments vote count on valid POST and rejects unknown options", async () => {
    const badRes = await POST(
      new Request("http://localhost:3000/api/campus-poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pollId: ACTIVE_CAMPUS_POLL.id, optionId: "invalid" }),
      }),
    );
    assert.equal(badRes.status, 400);

    const beforeRes = await GET();
    const before = (await beforeRes.json()) as { counts: Record<string, number> };
    const optionId = ACTIVE_CAMPUS_POLL.options[0].id;
    const prevCount = before.counts[optionId] ?? 0;

    const okRes = await POST(
      new Request("http://localhost:3000/api/campus-poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pollId: ACTIVE_CAMPUS_POLL.id, optionId }),
      }),
    );
    assert.equal(okRes.status, 200);
    const after = (await okRes.json()) as {
      success: boolean;
      counts: Record<string, number>;
    };
    assert.equal(after.success, true);
    assert.equal(after.counts[optionId], prevCount + 1);
  });
});
