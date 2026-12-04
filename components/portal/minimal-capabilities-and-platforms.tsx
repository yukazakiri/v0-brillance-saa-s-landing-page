"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import {
  ArrowUpRight,
  Check,
  Download,
  Globe,
  Plus,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { AndroidIcon, AppleIcon, WindowsIcon } from "@/components/portal/platform-icons"
import type { DccpHubRelease } from "@/lib/dccp-hub-release"
import type { PortalFaqItem } from "@/lib/portal-content"
import { cn } from "@/lib/utils"

type Capability = {
  number: string
  title: string
  summary: string
  tag: string
  details: string[]
}

const CAPABILITIES: Capability[] = [
  {
    number: "01",
    title: "Grades, GWA & checklist",
    summary: "Real-time term standing, Dean's list indicator, and full curriculum progress.",
    tag: "Web & Android Beta",
    details: [
      "Term & cumulative GWA with official PDF grade slip",
      "Done, currently enrolled, and remaining unit tracker",
      "Full retake attempt history plus What-If grade planner",
    ],
  },
  {
    number: "02",
    title: "Tuition, installments & SOA",
    summary: "Transparent student ledger with Prelim, Midterm, and Finals schedules.",
    tag: "Web & Android Beta",
    details: [
      "Assessed fees, payments posted, and remaining balance",
      "Instant Statement of Account (SOA) PDF download",
      "Complete billing history across every settled semester",
    ],
  },
  {
    number: "03",
    title: "Schedules & enrollment",
    summary: "Daily timetable, room numbers, and campus updates in one quiet view.",
    tag: "Web & Android Beta",
    details: [
      "Weekly schedule with room assignments and subject load",
      "Streamlined online enrollment progress tracking",
      "Verified announcements directly from DCCP",
    ],
  },
  {
    number: "04",
    title: "Locked to DCCP with Passkeys",
    summary: "Dedicated to Data Center College of the Philippines — zero third-party clutter.",
    tag: "Security First",
    details: [
      "Hard-locked to DCCP's official campus server",
      "Passwordless Google Passkeys & verified App Links",
      "Built on KoAkademy Mobile with automated signed releases",
    ],
  },
]

type PlatformKey = "android" | "web" | "ios" | "windows"

const PLATFORM_TABS: Array<{
  key: PlatformKey
  label: string
  status: string
}> = [
  { key: "android", label: "Android", status: "Beta Access" },
  { key: "web", label: "Web Portal", status: "Live Now" },
  { key: "ios", label: "iOS", status: "Coming Soon" },
  { key: "windows", label: "Windows", status: "Coming Soon" },
]

type MinimalCapabilitiesAndPlatformsProps = {
  portalHref: string
  release: DccpHubRelease
  faqs: readonly PortalFaqItem[]
  supportPhone?: string
  supportEmail?: string
}

export default function MinimalCapabilitiesAndPlatforms({
  portalHref,
  release,
  faqs,
  supportPhone,
  supportEmail,
}: MinimalCapabilitiesAndPlatformsProps) {
  const [openCap, setOpenCap] = useState<number>(0)
  const [platform, setPlatform] = useState<PlatformKey>("android")
  const [openFaq, setOpenFaq] = useState<number>(0)

  const wrapperRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Record<PlatformKey, HTMLButtonElement | null>>({
    android: null,
    web: null,
    ios: null,
    windows: null,
  })
  const pillIndicatorRef = useRef<HTMLDivElement>(null)
  const platformPanelRef = useRef<HTMLDivElement>(null)

  // GSAP ScrollTrigger reveals for sections
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) return

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((node) => {
        gsap.from(node, {
          y: 26,
          opacity: 0,
          duration: 0.78,
          ease: "power3.out",
          scrollTrigger: {
            trigger: node,
            start: "top 86%",
            once: true,
          },
        })
      })
    }, wrapperRef)

    return () => ctx.revert()
  }, [])

  // GSAP sliding indicator + smooth content morph for Platform Studio
  useEffect(() => {
    const activeTab = tabRefs.current[platform]
    const indicator = pillIndicatorRef.current
    const panel = platformPanelRef.current
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (activeTab && indicator) {
      if (reduce) {
        gsap.set(indicator, {
          x: activeTab.offsetLeft,
          width: activeTab.offsetWidth,
          opacity: 1,
        })
      } else {
        gsap.to(indicator, {
          x: activeTab.offsetLeft,
          width: activeTab.offsetWidth,
          opacity: 1,
          duration: 0.42,
          ease: "power3.out",
        })
      }
    }

    if (panel && !reduce) {
      gsap.fromTo(
        panel,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.42, ease: "power3.out" },
      )
    }
  }, [platform])

  return (
    <div ref={wrapperRef} className="w-full">
      {/* 1. MINIMALIST INTERACTIVE CAPABILITIES INDEX */}
      <section
        id="features"
        aria-labelledby="minimal-features-heading"
        className="w-full scroll-mt-24 py-24 sm:py-32"
      >
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
          <div data-reveal className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-secondary">
              Capabilities
            </p>
            <h2
              id="minimal-features-heading"
              className="mt-4 font-serif text-4xl leading-[0.98] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-6xl"
            >
              Everything a DCCP student needs.{" "}
              <span className="text-muted-foreground">Nothing in the way.</span>
            </h2>
          </div>

          <div className="mt-14 divide-y divide-border border-y border-border">
            {CAPABILITIES.map((cap, idx) => {
              const isOpen = openCap === idx
              return (
                <div key={cap.number} data-reveal className="group">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenCap(isOpen ? -1 : idx)}
                    className="flex w-full items-start justify-between gap-6 py-7 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:items-center sm:py-8"
                  >
                    <div className="grid flex-1 gap-2 sm:grid-cols-[3.5rem_1.2fr_1fr] sm:items-baseline sm:gap-6">
                      <span className="font-mono text-xs text-secondary">{cap.number}</span>
                      <span className="font-serif text-3xl leading-none tracking-[-0.02em] text-foreground transition-transform duration-300 group-hover:translate-x-1 sm:text-[2.15rem]">
                        {cap.title}
                      </span>
                      <span className="text-sm leading-relaxed text-muted-foreground">
                        {cap.summary}
                      </span>
                    </div>

                    <span
                      className={cn(
                        "mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-all duration-300 group-hover:border-primary group-hover:text-primary sm:mt-0",
                        isOpen && "rotate-45 border-primary bg-primary text-primary-foreground group-hover:text-primary-foreground",
                      )}
                      aria-hidden="true"
                    >
                      <Plus className="size-4" />
                    </span>
                  </button>

                  {/* Smooth CSS grid-rows accordion reveal */}
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="overflow-hidden">
                      <div className="grid gap-4 pb-8 pt-1 sm:grid-cols-[3.5rem_1fr] sm:gap-6">
                        <span className="hidden sm:block" aria-hidden="true" />
                        <div className="flex flex-col justify-between gap-5 rounded-2xl bg-card/80 p-6 sm:flex-row sm:items-center">
                          <ul className="space-y-2.5 text-sm text-foreground/85">
                            {cap.details.map((line) => (
                              <li key={line} className="flex items-center gap-3">
                                <Check
                                  className="size-3.5 shrink-0 text-secondary"
                                  aria-hidden="true"
                                />
                                <span>{line}</span>
                              </li>
                            ))}
                          </ul>
                          <span className="shrink-0 self-start rounded-full border border-border px-3 py-1 font-mono text-[11px] text-muted-foreground sm:self-center">
                            {cap.tag}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 2. MINIMALIST INTERACTIVE PLATFORM STUDIO */}
      <section
        id="platforms"
        aria-labelledby="minimal-platforms-heading"
        className="w-full scroll-mt-24 border-y border-border/70 bg-card/70 py-24 sm:py-32"
      >
        <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
          <div data-reveal className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-secondary">
              Platforms &amp; Access
            </p>
            <h2
              id="minimal-platforms-heading"
              className="mt-4 font-serif text-4xl leading-[0.98] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-6xl"
            >
              Start where you are.
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Live on the Web, open for Android Beta Access, with iOS and Windows coming soon.
            </p>
          </div>

          {/* Interactive GSAP Sliding Platform Switcher */}
          <div data-reveal className="mt-10 flex justify-center">
            <div
              role="tablist"
              aria-label="Choose a DCCPHub platform"
              className="relative inline-flex flex-wrap items-center justify-center rounded-full border border-border bg-background p-1.5"
            >
              {/* Animated GSAP sliding pill */}
              <div
                ref={pillIndicatorRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-1.5 bottom-1.5 hidden rounded-full bg-primary opacity-0 sm:block"
              />

              {PLATFORM_TABS.map((tab) => {
                const isActive = platform === tab.key
                return (
                  <button
                    key={tab.key}
                    ref={(el) => {
                      tabRefs.current[tab.key] = el
                    }}
                    type="button"
                    role="tab"
                    id={`platform-tab-${tab.key}`}
                    aria-selected={isActive}
                    onClick={() => setPlatform(tab.key)}
                    className={cn(
                      "relative z-10 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-5 sm:py-2.5 sm:text-sm",
                      isActive
                        ? "bg-primary text-primary-foreground sm:bg-transparent"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {tab.key === "android" && <AndroidIcon className="size-3.5" />}
                    {tab.key === "web" && <Globe className="size-3.5" aria-hidden="true" />}
                    {tab.key === "ios" && <AppleIcon className="size-3.5" />}
                    {tab.key === "windows" && <WindowsIcon className="size-3.5" />}
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Spacious Single-Focus Platform Studio Panel (all 4 panels kept in SSR HTML for crawlers) */}
          <div
            ref={platformPanelRef}
            className="mx-auto mt-10 max-w-3xl rounded-[2rem] border border-border/80 bg-card p-8 text-center shadow-[0_24px_70px_-32px_rgba(26,58,82,0.14)] sm:p-12"
          >
            <div
              role="tabpanel"
              aria-labelledby="platform-tab-android"
              hidden={platform !== "android"}
            >
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-secondary/15 px-3.5 py-1 text-xs font-medium text-primary">
                  <AndroidIcon className="size-3.5 text-secondary" />
                  Beta Access · Android
                </div>
                <h3 className="mt-5 font-serif text-4xl leading-tight tracking-[-0.025em] text-foreground sm:text-5xl">
                  DCCP Hub for Android.
                </h3>
                <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
                  Signed beta APK published automatically from GitHub Releases. Locked strictly to
                  DCCP&rsquo;s server with Passkey sign-in, GWA tracking, and SOA PDFs.
                </p>

                {release.version ? (
                  <p className="mt-4 font-mono text-xs text-primary">
                    v{release.version}
                    {release.apkSizeLabel ? ` · ${release.apkSizeLabel}` : ""}
                    {release.publishedDateLabel ? ` · ${release.publishedDateLabel}` : ""}
                  </p>
                ) : null}

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={release.apkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary/95"
                  >
                    <Download className="size-4" aria-hidden="true" />
                    Download Beta APK
                  </a>
                  <a
                    href={release.hubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-1.5 rounded-full border border-border px-6 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    Visit hub.dccp.edu.ph
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </div>

                {/* Minimal 3-step install strip */}
                <ol className="mt-10 grid gap-6 border-t border-border/80 pt-8 text-left sm:grid-cols-3">
                  {[
                    { n: "01", t: "Download APK", d: "Tap Download Beta APK on your Android phone." },
                    { n: "02", t: "Allow install", d: "Permit browser installs if Android prompts you." },
                    { n: "03", t: "Sign in", d: "Log in with your DCCP account or Passkey." },
                  ].map((step) => (
                    <li key={step.n}>
                      <span className="font-mono text-xs text-secondary">{step.n}</span>
                      <p className="mt-1.5 text-sm font-medium text-foreground">{step.t}</p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">{step.d}</p>
                    </li>
                  ))}
                </ol>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <a
                    href={release.aabUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-border underline-offset-4 hover:text-primary"
                  >
                    Play Store bundle (.aab)
                  </a>
                  <span aria-hidden="true">·</span>
                  <a
                    href={release.releasesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-border underline-offset-4 hover:text-primary"
                  >
                    All GitHub Releases
                  </a>
                </div>
              </div>
            </div>

            <div
              role="tabpanel"
              aria-labelledby="platform-tab-web"
              hidden={platform !== "web"}
            >
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-medium text-primary">
                  <Globe className="size-3.5" aria-hidden="true" />
                  Live Now · Any Browser
                </div>
                <h3 className="mt-5 font-serif text-4xl leading-tight tracking-[-0.025em] text-foreground sm:text-5xl">
                  DCCPHub on the Web.
                </h3>
                <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
                  No installation required. Access your complete student dashboard from Chrome,
                  Safari, Edge, or any campus computer at{" "}
                  <span className="font-mono text-foreground">portal.dccp.edu.ph</span>.
                </p>

                <div className="mt-8 flex justify-center">
                  <a
                    href={portalHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary/95"
                  >
                    Open Web Portal
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </div>

                <ol className="mt-10 grid gap-6 border-t border-border/80 pt-8 text-left sm:grid-cols-3">
                  {[
                    { n: "01", t: "Open portal", d: "Visit portal.dccp.edu.ph on any device." },
                    { n: "02", t: "Sign in", d: "Use your official DCCP student credentials." },
                    { n: "03", t: "Track everything", d: "View schedules, grades, attendance & tuition." },
                  ].map((step) => (
                    <li key={step.n}>
                      <span className="font-mono text-xs text-secondary">{step.n}</span>
                      <p className="mt-1.5 text-sm font-medium text-foreground">{step.t}</p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">{step.d}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div
              role="tabpanel"
              aria-labelledby="platform-tab-ios"
              hidden={platform !== "ios"}
            >
              <div className="py-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-dashed border-border px-3.5 py-1 text-xs font-medium text-muted-foreground">
                  <AppleIcon className="size-3.5" />
                  Coming Soon · iPhone &amp; iPad
                </div>
                <h3 className="mt-5 font-serif text-4xl leading-tight tracking-[-0.025em] text-foreground sm:text-5xl">
                  DCCP Hub for iOS.
                </h3>
                <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
                  A native iOS build is currently in preparation for iPhone and iPad students. While
                  it&rsquo;s on the way, the Web Portal works smoothly right inside Safari.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={portalHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-foreground/20 bg-background px-6 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    Use Web Portal on Safari
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            <div
              role="tabpanel"
              aria-labelledby="platform-tab-windows"
              hidden={platform !== "windows"}
            >
              <div className="py-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-dashed border-border px-3.5 py-1 text-xs font-medium text-muted-foreground">
                  <WindowsIcon className="size-3.5" />
                  Coming Soon · Desktop
                </div>
                <h3 className="mt-5 font-serif text-4xl leading-tight tracking-[-0.025em] text-foreground sm:text-5xl">
                  DCCP Hub for Windows.
                </h3>
                <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
                  A dedicated Windows companion app is coming soon for study-desk access to classes,
                  grades, and SOA records. Use the Web Portal in your browser in the meantime.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={portalHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-foreground/20 bg-background px-6 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    Open Web Portal in Browser
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MINIMALIST FAQ */}
      <section
        id="portal-faq"
        aria-labelledby="minimal-faq-heading"
        className="w-full scroll-mt-24 py-24 sm:py-32"
      >
        <div className="mx-auto w-full max-w-3xl px-5 sm:px-8">
          <div data-reveal className="text-center">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-secondary">
              Questions
            </p>
            <h2
              id="minimal-faq-heading"
              className="mt-4 font-serif text-4xl leading-[0.98] tracking-[-0.03em] text-foreground sm:text-5xl"
            >
              Portal &amp; mobile app, answered.
            </h2>
          </div>

          <div className="mt-14 divide-y divide-border border-y border-border">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={item.question} data-reveal>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="font-serif text-2xl leading-snug text-foreground sm:text-[1.65rem]">
                      {item.question}
                    </span>
                    <Plus
                      className={cn(
                        "size-4 shrink-0 text-secondary transition-transform duration-300",
                        isOpen && "rotate-45 text-primary",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-6 pr-8 text-sm leading-7 text-muted-foreground sm:text-base">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 4. QUIET MINIMALIST CLOSING STATEMENT & SUPPORT BAR */}
      <section
        id="portal-support"
        aria-labelledby="minimal-closing-heading"
        className="w-full border-t border-border/70 bg-card/60 py-24 sm:py-32"
      >
        <div data-reveal className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-secondary">
            Data Center College of the Philippines
          </p>
          <h2
            id="minimal-closing-heading"
            className="mt-4 font-serif text-5xl leading-[0.96] tracking-[-0.035em] text-foreground sm:text-6xl lg:text-7xl"
          >
            Ready when you are.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-base text-muted-foreground">
            Sign in on the web right now or join Beta Access on Android. Need help with your
            account? Reach the Registrar &amp; IT Helpdesk.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href={portalHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-13 items-center gap-2 rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary/95"
            >
              Open Web Portal
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href={release.hubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-13 items-center gap-2 rounded-full border border-foreground/20 bg-card px-7 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <AndroidIcon className="size-4 text-secondary" />
              Explore hub.dccp.edu.ph
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            <span>Registrar &amp; IT Helpdesk:</span>
            {supportPhone ? (
              <a href={`tel:${supportPhone}`} className="font-medium text-primary hover:text-secondary">
                {supportPhone}
              </a>
            ) : (
              <a href="tel:+63744422222" className="font-medium text-primary hover:text-secondary">
                +63 74 442 2222
              </a>
            )}
            {supportEmail ? (
              <a href={`mailto:${supportEmail}`} className="font-medium text-primary hover:text-secondary">
                {supportEmail}
              </a>
            ) : (
              <a
                href="/contact"
                className="font-medium text-primary underline decoration-secondary underline-offset-4 hover:text-secondary"
              >
                Contact Support
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
