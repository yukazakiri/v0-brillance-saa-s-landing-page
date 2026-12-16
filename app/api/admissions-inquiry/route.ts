import { NextResponse } from "next/server";

type AdmissionsInquiryPayload = {
  fullName?: string;
  email?: string;
  phone?: string;
  messengerOrFacebook?: string;
  level?: "ched" | "shs" | "tesda" | "short" | string;
  programInterest?: string;
  courseCode?: string;
  applicantType?: string;
  shsGradeLevel?: string;
  depedVoucherStatus?: string;
  guardianName?: string;
  preferredContact?: string;
  notes?: string;
  mode?: "shs_inquiry" | "waitlist" | "general_inquiry";
  source?: string;
  hp_website?: string;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LEVEL_LABELS: Record<string, string> = {
  ched: "College Degree (CHED)",
  shs: "Senior High School (SHS)",
  tesda: "TESDA Tech-Voc",
  short: "Short Course",
};

const MODE_LABELS: Record<string, string> = {
  shs_inquiry: "Senior High School Custom Inquiry",
  waitlist: "Enrollment Opening Notification / Waitlist",
  general_inquiry: "Admissions Program Inquiry",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AdmissionsInquiryPayload;

    // Honeypot anti-spam trap
    if (body.hp_website && body.hp_website.trim().length > 0) {
      return NextResponse.json(
        {
          success: true,
          message: "Thank you! Your admissions inquiry has been received.",
        },
        { status: 200 },
      );
    }

    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const messenger = body.messengerOrFacebook?.trim() ?? "";
    const level = body.level?.trim() || "shs";
    const programInterest = body.programInterest?.trim() || body.courseCode?.trim() || "Undecided / Need Counseling";
    const applicantType = body.applicantType?.trim() || "Incoming Student";
    const shsGradeLevel = body.shsGradeLevel?.trim() || "";
    const depedVoucherStatus = body.depedVoucherStatus?.trim() || "";
    const guardianName = body.guardianName?.trim() || "";
    const preferredContact = body.preferredContact?.trim() || "Phone / SMS";
    const notes = body.notes?.trim() || "";
    const mode = body.mode || (level === "shs" ? "shs_inquiry" : "general_inquiry");
    const source = body.source?.trim() || "website";

    if (!fullName) {
      return NextResponse.json(
        { error: "Please enter the student's full name." },
        { status: 400 },
      );
    }

    if (!email && !phone) {
      return NextResponse.json(
        { error: "Please provide at least a mobile number or an email address so Admissions can reach you." },
        { status: 400 },
      );
    }

    if (email && !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    const modeTitle = MODE_LABELS[mode] || "Admissions Inquiry";
    const levelLabel = LEVEL_LABELS[level] || level;
    const referenceCode = `DCCP-${Date.now().toString(36).toUpperCase().slice(-6)}`;

    const resendApiKey = process.env.RESEND_API_KEY;
    const recipientEmail =
      process.env.ADMISSIONS_EMAIL_TO ||
      process.env.CONTACT_EMAIL_TO ||
      process.env.NEXT_PUBLIC_CONTACT_EMAIL ||
      "baguio-campus@dccph.edu.ph";
    const fromAddress =
      process.env.CONTACT_EMAIL_FROM || "Data Center College <onboarding@resend.dev>";

    if (!resendApiKey) {
      console.info("[Admissions Inquiry Received - Dev / Simulation Mode]:", {
        referenceCode,
        mode: modeTitle,
        level: levelLabel,
        fullName,
        email,
        phone,
        messenger,
        programInterest,
        courseCode: body.courseCode,
        applicantType,
        shsGradeLevel,
        depedVoucherStatus,
        guardianName,
        preferredContact,
        notes,
        source,
        timestamp: new Date().toISOString(),
      });

      return NextResponse.json(
        {
          success: true,
          mocked: true,
          referenceCode,
          message:
            mode === "waitlist"
              ? `You're on the priority notification list (${referenceCode}). We'll alert you as soon as enrollment opens.`
              : `Thank you, ${fullName}! Your inquiry (${referenceCode}) has been received by DCCP Baguio Admissions.`,
        },
        { status: 200 },
      );
    }

    const rows: Array<[string, string]> = [
      ["Reference ID", referenceCode],
      ["Inquiry Type", modeTitle],
      ["Academic Track", levelLabel],
      ["Program / Strand", programInterest],
      ["Student Full Name", fullName],
      ["Applicant Status", applicantType],
      ["Mobile Number", phone || "Not provided"],
      ["Email Address", email || "Not provided"],
      ["Facebook / Messenger", messenger || "Not provided"],
      ["Preferred Contact", preferredContact],
    ];

    if (level === "shs") {
      if (shsGradeLevel) rows.push(["SHS Grade Level", shsGradeLevel]);
      if (depedVoucherStatus) rows.push(["DepEd Voucher Status", depedVoucherStatus]);
    }
    if (guardianName) rows.push(["Parent / Guardian", guardianName]);
    rows.push(["Source", source]);

    const rowsHtml = rows
      .map(
        ([label, val]) => `
        <tr>
          <td style="padding: 8px 12px 8px 0; color: #605A57; font-size: 13px; width: 170px; vertical-align: top; border-bottom: 1px solid #ede7de;"><strong>${escapeHtml(label)}</strong></td>
          <td style="padding: 8px 0; color: #1a3a52; font-size: 14px; border-bottom: 1px solid #ede7de;">${escapeHtml(val)}</td>
        </tr>`,
      )
      .join("");

    const emailHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; border: 1px solid #e7dfd5; border-radius: 10px; background-color: #F7F5F3;">
        <div style="background-color: #1a3a52; color: #ffffff; padding: 20px 24px; border-radius: 8px 8px 0 0;">
          <p style="margin: 0; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #C79244;">Data Center College of The Philippines · Baguio City</p>
          <h1 style="margin: 6px 0 0 0; font-size: 20px; font-weight: 600;">${escapeHtml(modeTitle)}</h1>
        </div>
        <div style="background-color: #ffffff; padding: 20px 24px; border-radius: 0 0 8px 8px; border: 1px solid #e7dfd5; border-top: none;">
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
            ${rowsHtml}
          </table>
          ${
            notes
              ? `<div style="background-color: #F7F5F3; border-left: 3px solid #C79244; padding: 12px 16px; border-radius: 4px; margin-top: 12px;">
                  <p style="margin: 0 0 4px 0; font-size: 12px; font-weight: 600; color: #605A57; text-transform: uppercase;">Student / Parent Notes</p>
                  <p style="margin: 0; font-size: 14px; color: #1a3a52; white-space: pre-wrap;">${escapeHtml(notes)}</p>
                </div>`
              : ""
          }
        </div>
      </div>
    `;

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipientEmail],
        ...(email ? { reply_to: email } : {}),
        subject: `[${modeTitle}] ${fullName} — ${programInterest} (${referenceCode})`,
        html: emailHtml,
      }),
    });

    if (!resendResponse.ok) {
      const errorData = await resendResponse.json().catch(() => ({}));
      console.error("Resend admissions inquiry error:", errorData);
      return NextResponse.json(
        {
          error:
            "Unable to submit inquiry right now. Please call Admissions at +63 74 442 2222.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        referenceCode,
        message:
          mode === "waitlist"
            ? `You're on the priority list (${referenceCode}). We'll notify you as soon as enrollment opens.`
            : `Thank you, ${fullName}! Your inquiry (${referenceCode}) has been sent to DCCP Baguio Admissions.`,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Admissions inquiry unexpected error:", error);
    return NextResponse.json(
      {
        error:
          "Something went wrong while submitting your inquiry. Please try again.",
      },
      { status: 500 },
    );
  }
}
