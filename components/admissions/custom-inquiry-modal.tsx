"use client";

import * as React from "react";
import {
  BellRing,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Phone,
  Sparkles,
  X,
} from "lucide-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/animate-ui/components/radix/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trackEvent } from "@/lib/analytics";
import type { AcademicLevel, InquiryPreset } from "@/lib/banners/types";
import { cn } from "@/lib/utils";

type CustomInquiryFormProps = {
  preset?: InquiryPreset;
  onSuccess?: (referenceCode?: string) => void;
  compact?: boolean;
};

const LEVEL_OPTIONS: Array<{ value: AcademicLevel; label: string }> = [
  { value: "shs", label: "Senior High School (Grade 11 / 12)" },
  { value: "ched", label: "College Degree (CHED)" },
  { value: "tesda", label: "TESDA Tech-Voc" },
  { value: "short", label: "Short Course" },
];

const SHS_VOUCHER_OPTIONS = [
  "Public JHS Completer (Automatic DepEd Voucher)",
  "Private JHS ESC Grantee",
  "Private JHS Non-ESC / QVR Applicant",
  "Not Sure — Help Me Check Eligibility",
];

const CONTACT_METHODS = [
  "Phone Call / SMS",
  "Facebook Messenger",
  "Email",
  "Campus Visit (Upper Bonifacio St.)",
];

export function CustomInquiryForm({
  preset,
  onSuccess,
  compact = false,
}: CustomInquiryFormProps) {
  const initialLevel: AcademicLevel = preset?.level ?? "shs";
  const initialMode =
    preset?.mode ?? (initialLevel === "shs" ? "shs_inquiry" : "general_inquiry");

  const [level, setLevel] = React.useState<AcademicLevel>(initialLevel);
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [messengerOrFacebook, setMessengerOrFacebook] = React.useState("");
  const [programInterest, setProgramInterest] = React.useState(
    preset?.courseTitle || preset?.courseCode || "",
  );
  const [shsGradeLevel, setShsGradeLevel] = React.useState("Incoming Grade 11");
  const [depedVoucherStatus, setDepedVoucherStatus] = React.useState(
    SHS_VOUCHER_OPTIONS[0],
  );
  const [guardianName, setGuardianName] = React.useState("");
  const [preferredContact, setPreferredContact] = React.useState(
    CONTACT_METHODS[0],
  );
  const [notes, setNotes] = React.useState("");
  const [hpWebsite, setHpWebsite] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submittedState, setSubmittedState] = React.useState<{
    message: string;
    referenceCode?: string;
  } | null>(null);

  React.useEffect(() => {
    setLevel(preset?.level ?? "shs");
    setProgramInterest(preset?.courseTitle || preset?.courseCode || "");
    setSubmittedState(null);
    setError(null);
  }, [preset?.level, preset?.courseCode, preset?.courseTitle, preset?.mode]);

  const isShs = level === "shs";
  const isWaitlist = initialMode === "waitlist";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/admissions-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          messengerOrFacebook,
          level,
          programInterest:
            programInterest.trim() ||
            (isShs ? "Senior High School Strand" : "General Program Inquiry"),
          courseCode: preset?.courseCode,
          shsGradeLevel: isShs ? shsGradeLevel : undefined,
          depedVoucherStatus: isShs ? depedVoucherStatus : undefined,
          guardianName: guardianName.trim() || undefined,
          preferredContact,
          notes,
          mode: isWaitlist ? "waitlist" : isShs ? "shs_inquiry" : "general_inquiry",
          source: preset?.source || "custom-inquiry-form",
          hp_website: hpWebsite,
        }),
      });

      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
        referenceCode?: string;
        error?: string;
      };

      if (!response.ok || !data.success) {
        setError(data.error || "Could not submit your inquiry. Please try again.");
        return;
      }

      trackEvent(
        "Admissions",
        isWaitlist ? "SubmitWaitlist" : isShs ? "SubmitSHSInquiry" : "SubmitInquiry",
        programInterest || level,
      );

      setSubmittedState({
        message:
          data.message ||
          "Thank you! Our Baguio admissions counselors will reach out shortly.",
        referenceCode: data.referenceCode,
      });
      onSuccess?.(data.referenceCode);
    } catch {
      setError("Network error while submitting. Please call +63 74 442 2222.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedState) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="size-6" />
        </div>
        <div className="space-y-1.5">
          <h4 className="font-serif text-2xl font-semibold text-[#1a3a52]">
            {isWaitlist ? "You’re on the Priority List!" : "Inquiry Received"}
          </h4>
          <p className="text-sm text-[#605A57] max-w-md mx-auto">
            {submittedState.message}
          </p>
          {submittedState.referenceCode ? (
            <p className="font-mono text-xs text-emerald-800 pt-1">
              Reference ID: <strong>{submittedState.referenceCode}</strong>
            </p>
          ) : null}
        </div>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-xs text-[#605A57]">
          <a
            href="tel:+63744422222"
            className="inline-flex items-center gap-1.5 font-medium text-[#1a3a52] hover:underline"
          >
            <Phone className="size-3.5 text-[#C79244]" />
            Need faster help? Call +63 74 442 2222
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cn("space-y-4", compact && "space-y-3")}>
      {/* Honeypot */}
      <input
        type="text"
        name="hp_website"
        value={hpWebsite}
        onChange={(e) => setHpWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {/* Level pills */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#605A57]">
          Academic Track
        </label>
        <div className="grid grid-cols-2 gap-2">
          {LEVEL_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setLevel(opt.value)}
              className={cn(
                "rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors",
                level === opt.value
                  ? "border-[#1a3a52] bg-[#1a3a52] text-white"
                  : "border-border bg-white text-[#1a3a52] hover:border-[#1a3a52]/40",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {isShs ? (
        <div className="rounded-lg border border-[#C79244]/40 bg-[#C79244]/10 px-3.5 py-2.5 text-xs text-[#1a3a52] flex items-start gap-2">
          <Sparkles className="size-4 text-[#C79244] shrink-0 mt-0.5" />
          <span>
            <strong>Senior High School Admissions:</strong> SHS enrollment &amp; DepEd Voucher
            processing are handled directly by our Baguio admissions counselors—no online portal
            account required.
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label htmlFor="inquiry-name" className="text-xs font-medium text-[#1a3a52]">
            Student Full Name *
          </label>
          <Input
            id="inquiry-name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Juan Dela Cruz"
            className="bg-white"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="inquiry-program" className="text-xs font-medium text-[#1a3a52]">
            {isShs ? "Preferred Strand / Track" : "Program / Course of Interest"}
          </label>
          <Input
            id="inquiry-program"
            value={programInterest}
            onChange={(e) => setProgramInterest(e.target.value)}
            placeholder={
              isShs
                ? "e.g. TVL-ICT, ABM, GAS, HUMSS, or Undecided"
                : "e.g. BSIT, BSBA, Caregiving NC II"
            }
            className="bg-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label htmlFor="inquiry-phone" className="text-xs font-medium text-[#1a3a52]">
            Mobile Number *
          </label>
          <Input
            id="inquiry-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09XX XXX XXXX"
            className="bg-white"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="inquiry-email" className="text-xs font-medium text-[#1a3a52]">
            Email Address
          </label>
          <Input
            id="inquiry-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@email.com"
            className="bg-white"
          />
        </div>
      </div>

      {isShs ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="inquiry-grade" className="text-xs font-medium text-[#1a3a52]">
              Incoming Grade Level
            </label>
            <select
              id="inquiry-grade"
              value={shsGradeLevel}
              onChange={(e) => setShsGradeLevel(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-white px-3 text-xs text-foreground outline-none focus-visible:border-ring"
            >
              <option value="Incoming Grade 11">Incoming Grade 11</option>
              <option value="Incoming Grade 12 (Transferee)">
                Incoming Grade 12 (Transferee)
              </option>
              <option value="ALS A&E Passer">ALS A&amp;E Passer</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="inquiry-voucher" className="text-xs font-medium text-[#1a3a52]">
              DepEd Voucher Eligibility
            </label>
            <select
              id="inquiry-voucher"
              value={depedVoucherStatus}
              onChange={(e) => setDepedVoucherStatus(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-white px-3 text-xs text-foreground outline-none focus-visible:border-ring"
            >
              {SHS_VOUCHER_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label htmlFor="inquiry-guardian" className="text-xs font-medium text-[#1a3a52]">
            Parent / Guardian Name (Optional)
          </label>
          <Input
            id="inquiry-guardian"
            value={guardianName}
            onChange={(e) => setGuardianName(e.target.value)}
            placeholder="Parent or guardian name"
            className="bg-white"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="inquiry-contact-pref" className="text-xs font-medium text-[#1a3a52]">
            Preferred Way to Reach You
          </label>
          <select
            id="inquiry-contact-pref"
            value={preferredContact}
            onChange={(e) => setPreferredContact(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-white px-3 text-xs text-foreground outline-none focus-visible:border-ring"
          >
            {CONTACT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!compact ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="inquiry-fb" className="text-xs font-medium text-[#1a3a52]">
              Facebook / Messenger Name (Optional)
            </label>
            <Input
              id="inquiry-fb"
              value={messengerOrFacebook}
              onChange={(e) => setMessengerOrFacebook(e.target.value)}
              placeholder="Optional Messenger handle"
              className="bg-white"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="inquiry-notes" className="text-xs font-medium text-[#1a3a52]">
              Questions (Schedule, Tuition, Vouchers)
            </label>
            <Textarea
              id="inquiry-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ask anything about requirements, strands, or campus visits…"
              className="bg-white min-h-[38px]"
            />
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      ) : null}

      <Button
        type="submit"
        disabled={submitting}
        className="w-full h-11 rounded-md bg-[#1a3a52] text-white hover:bg-[#1a3a52]/90 font-semibold gap-2"
      >
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Sending to DCCP Admissions…
          </>
        ) : isWaitlist ? (
          <>
            <BellRing className="size-4 text-[#C79244]" />
            Notify Me When Enrollment Opens
          </>
        ) : isShs ? (
          <>
            <GraduationCap className="size-4 text-[#C79244]" />
            Submit Senior High Inquiry
          </>
        ) : (
          <>
            <Sparkles className="size-4 text-[#C79244]" />
            Send Admissions Inquiry
          </>
        )}
      </Button>
    </form>
  );
}

type CustomInquiryModalProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  preset?: InquiryPreset;
};

export default function CustomInquiryModal({
  isOpen,
  onOpenChange,
  preset,
}: CustomInquiryModalProps) {
  const isShs = (preset?.level ?? "shs") === "shs";
  const isWaitlist = preset?.mode === "waitlist";

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#F7F5F3] p-0 border-none"
        from="top"
        transition={{
          type: "spring",
          stiffness: 210,
          damping: 26,
        }}
      >
        <DialogHeader className="bg-[#1a3a52] text-white p-6 sm:p-7 rounded-t-lg relative">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C79244] font-semibold">
            {isWaitlist
              ? "Enrollment Priority Alert"
              : isShs
                ? "Senior High School · Custom Inquiry"
                : "DCCP Baguio Admissions Desk"}
          </span>
          <DialogTitle className="text-2xl sm:text-3xl font-bold font-serif flex items-center gap-2.5 mt-1">
            <GraduationCap className="size-7 text-[#C79244] shrink-0" />
            {isWaitlist
              ? "Get Notified When Enrollment Opens"
              : isShs
                ? "Senior High School Inquiry & Voucher Check"
                : "Inquire About This Program"}
          </DialogTitle>
          <DialogDescription className="text-white/80 mt-1.5 text-sm">
            {isWaitlist
              ? "Leave your contact details and our admissions team will notify you immediately for the next intake."
              : "Share a few details and our Baguio admissions counselors will guide you through strands, fees, vouchers, and campus registration."}
          </DialogDescription>
          <DialogClose className="text-white/80 hover:text-white hover:bg-white/20 absolute top-4 right-4 transition-colors p-2 rounded-full">
            <X size={18} />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        <div className="p-6 sm:p-7">
          <CustomInquiryForm preset={preset} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
