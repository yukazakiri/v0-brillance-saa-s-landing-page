import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { POST } from "../route";

function jsonRequest(body: Record<string, unknown>): Request {
  return new Request("http://localhost:3000/api/admissions-inquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/admissions-inquiry", () => {
  it("rejects missing student name", async () => {
    const res = await POST(jsonRequest({ phone: "09171234567", level: "shs" }));
    assert.equal(res.status, 400);
    const data = (await res.json()) as { error?: string };
    assert.match(data.error || "", /full name/i);
  });

  it("rejects when neither phone nor email is supplied", async () => {
    const res = await POST(jsonRequest({ fullName: "Maria Santos", level: "shs" }));
    assert.equal(res.status, 400);
    const data = (await res.json()) as { error?: string };
    assert.match(data.error || "", /mobile number or an email/i);
  });

  it("accepts a valid SHS Custom Inquiry in dev/simulation mode with a reference code", async () => {
    const previousKey = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    try {
      const res = await POST(
        jsonRequest({
          fullName: "Juan Dela Cruz",
          phone: "09171234567",
          email: "juan@example.com",
          level: "shs",
          programInterest: "TVL - ICT Programming",
          shsGradeLevel: "Incoming Grade 11",
          depedVoucherStatus: "Public JHS Completer (Automatic DepEd Voucher)",
          mode: "shs_inquiry",
        }),
      );
      assert.equal(res.status, 200);
      const data = (await res.json()) as {
        success?: boolean;
        referenceCode?: string;
        message?: string;
      };
      assert.equal(data.success, true);
      assert.match(data.referenceCode || "", /^DCCP-/);
    } finally {
      if (previousKey !== undefined) {
        process.env.RESEND_API_KEY = previousKey;
      }
    }
  });

  it("silently succeeds on honeypot bot submissions", async () => {
    const res = await POST(
      jsonRequest({
        fullName: "Bot",
        hp_website: "http://spam.example",
      }),
    );
    assert.equal(res.status, 200);
    const data = (await res.json()) as { success?: boolean };
    assert.equal(data.success, true);
  });
});
