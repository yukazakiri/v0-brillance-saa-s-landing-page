import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import AcademicCalendarSummary from "@/components/academics/academic-calendar-summary";
import { CustomInquiryForm } from "@/components/admissions/custom-inquiry-modal";
import EnrollmentChecklist from "@/components/admissions/enrollment-checklist";
import TuitionEstimator from "@/components/admissions/tuition-estimator";
import CourseOfferBanner from "@/components/banners/course-offer-banner";
import FloatingOfferBanner from "@/components/banners/floating-offer-banner";
import CollegeHeader from "@/components/college-header";
import CampusEventsSection from "@/components/engagement/campus-events-section";
import FooterSection from "@/components/footer-section";
import { Button } from "@/components/ui/button";
import { loadPageBanners } from "@/lib/banners/data";
import { fetchUnifiedCampusEvents } from "@/lib/events/unified-events";
import { ADMISSIONS_EMAIL } from "@/lib/admissions-contact";
import { fetchSettings } from "@/lib/sanity/queries";
import type { Settings } from "@/lib/sanity/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "For Parents & Guardians | Data Center College Baguio",
  description:
    "DepEd SHS Voucher guide, interactive tuition estimator, enrollment checklist, academic calendar, and parent portal information at Data Center College of The Philippines.",
};

export default async function ParentsPage() {
  const [settings, events] = await Promise.all([
    fetchSettings(),
    fetchUnifiedCampusEvents(3),
  ]);

  const { banners, enrollmentStatus } = await loadPageBanners(
    { pathname: "/parents", level: "shs" },
    settings,
  );

  const siteSettings: Settings = settings ?? {
    _id: "default",
    _type: "settings",
    siteTitle: "Data Center College of The Philippines of Baguio City, Inc.",
    shortTitle: "Data Center College",
  };

  const primaryContact =
    siteSettings.contactDirectory?.find((c) => Boolean(c.phone || c.email)) ??
    siteSettings.contactDirectory?.[0];
  const phone = primaryContact?.phone || "+63 74 442 2222";
  const email = primaryContact?.email || ADMISSIONS_EMAIL;

  return (
    <>
      <CollegeHeader
        settings={siteSettings}
        topBanners={banners.topRibbons}
        enrollmentStatus={enrollmentStatus}
      />

      <main className="w-full flex flex-col items-center pt-36 pb-0 min-h-screen bg-background">
        {/* Hero */}
        <section className="w-full border-b border-border px-4 sm:px-6 md:px-8 py-16 sm:py-24 flex justify-center">
          <div className="w-full max-w-[1100px] flex flex-col gap-6 text-center items-center">
            <div className="px-4 py-1.5 bg-card rounded-full inline-flex items-center gap-2 border border-border">
              <span className="size-2 rounded-full bg-[#C79244]" />
              <span className="text-foreground text-xs font-mono uppercase tracking-widest font-medium">
                Parents &amp; Guardians Hub · DCCP Baguio
              </span>
            </div>

            <h1 className="text-foreground font-serif text-4xl sm:text-6xl md:text-7xl font-bold leading-[1.02] tracking-tight max-w-4xl">
              Partnering with Families for Your Child’s Future.
            </h1>

            <p className="text-muted-foreground text-base sm:text-xl leading-relaxed max-w-2xl">
              Transparent tuition planning, DepEd Senior High School Voucher guidance, live
              academic schedules, and direct access to Baguio admissions counselors.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-[#242854] text-white hover:bg-[#242854]/90 px-7"
              >
                <a href="#shs-parent-inquiry">Inquire for Senior High (SHS)</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full px-7">
                <a href="#tuition-planner">Estimate Tuition &amp; Vouchers</a>
              </Button>
            </div>
          </div>
        </section>

        {/* Targeted Offers for Parents / SHS */}
        {banners.courseCallouts.length > 0 ? (
          <div className="w-full max-w-[1200px] px-4 sm:px-6 md:px-8 pt-10">
            <CourseOfferBanner banners={banners.courseCallouts} />
          </div>
        ) : null}

        {/* Core Family Assurances */}
        <section className="w-full border-b border-border px-4 sm:px-6 md:px-8 py-14 sm:py-20 flex justify-center">
          <div className="w-full max-w-[1200px] grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
              <Award className="size-6 text-[#C79244]" />
              <h2 className="font-serif text-2xl font-bold text-foreground">
                DepEd SHS Voucher Participating
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Public Junior High School completers and ESC grantees can apply their DepEd
                SHS Voucher at DCCP Baguio to significantly lower—or eliminate—tuition costs.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
              <Smartphone className="size-6 text-[#C79244]" />
              <h2 className="font-serif text-2xl font-bold text-foreground">
                Track Grades &amp; Tuition on DCCPHub
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Stay informed on class schedules, attendance, grades, and tuition statements
                of account via our digital student portal and Android app.
              </p>
              <Link
                href="/portal"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1a3a52] hover:text-[#C79244]"
              >
                Explore DCCPHub Portal
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
              <ShieldCheck className="size-6 text-[#C79244]" />
              <h2 className="font-serif text-2xl font-bold text-foreground">
                Safe, Central Baguio Campus
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Conveniently located along Upper Bonifacio Street with dedicated guidance
                counseling, small lab classes, and responsive registrar support.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Tuition & Voucher Estimator */}
        <section
          id="tuition-planner"
          className="w-full border-b border-border px-4 sm:px-6 md:px-8 py-14 sm:py-20 flex justify-center bg-[#F7F5F3]"
        >
          <div className="w-full max-w-[1200px]">
            <TuitionEstimator
              defaultLevel="shs"
              enrollmentStatus={enrollmentStatus}
            />
          </div>
        </section>

        {/* Interactive Document Checklist */}
        <section className="w-full border-b border-border px-4 sm:px-6 md:px-8 py-14 sm:py-20 flex justify-center">
          <div className="w-full max-w-[1200px]">
            <EnrollmentChecklist defaultTrack="shs" />
          </div>
        </section>

        {/* Direct SHS & Parent Custom Inquiry Form */}
        <section
          id="shs-parent-inquiry"
          className="w-full border-b border-border px-4 sm:px-6 md:px-8 py-14 sm:py-20 flex justify-center bg-[#F7F5F3]"
        >
          <div className="w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#C79244] font-semibold">
                Direct Counselor Assistance
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1a3a52] leading-tight">
                Ask About Senior High Strands, Vouchers, or Campus Visits
              </h2>
              <p className="text-sm text-[#605A57] leading-relaxed">
                Because Senior High School admissions are personalized around voucher
                eligibility and strand selection, fill out this inquiry form and our Baguio
                admissions team will call or message you directly.
              </p>

              <ul className="space-y-2.5 text-sm text-[#1a3a52]">
                {[
                  "Free DepEd Voucher / ESC eligibility verification",
                  "One-on-one strand counseling (TVL-ICT, ABM, GAS, HUMSS)",
                  "Schedule a guided campus visit with your child",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 space-y-2 text-xs text-[#605A57] border-t border-border">
                <a href={`tel:${phone.replace(/\s+/g, "")}`} className="flex items-center gap-2 hover:text-[#1a3a52]">
                  <Phone className="size-3.5 text-[#C79244]" />
                  <span>{phone}</span>
                </a>
                <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-[#1a3a52]">
                  <Mail className="size-3.5 text-[#C79244]" />
                  <span>{email}</span>
                </a>
                <div className="flex items-center gap-2">
                  <MapPin className="size-3.5 text-[#C79244]" />
                  <span>118 Upper Bonifacio Street, Baguio City</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-sm">
              <CustomInquiryForm
                preset={{
                  level: "shs",
                  mode: "shs_inquiry",
                  source: "parents-hub-page",
                }}
              />
            </div>
          </div>
        </section>

        {/* Live Events & Academic Calendar */}
        <CampusEventsSection
          events={events}
          schoolYear={enrollmentStatus.school_year}
          semester={enrollmentStatus.semester}
        />

        <AcademicCalendarSummary enrollmentStatus={enrollmentStatus} />
      </main>

      <FloatingOfferBanner
        floatingCards={banners.floatingCards}
        modals={banners.modals}
      />

      <FooterSection settings={siteSettings} />
    </>
  );
}
