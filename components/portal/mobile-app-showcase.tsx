"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowUpRight, Download } from "lucide-react"
import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"

import type { DccpHubRelease } from "@/lib/dccp-hub-release"
import { cn } from "@/lib/utils"

type Chapter = {
  id: string
  number: string
  tabLabel: string
  kicker: string
  headingLine1: string
  headingLine2: string
  description: string
  points: string[]
  side: "right" | "left"
}

const CHAPTERS: Chapter[] = [
  {
    id: "grades",
    number: "01",
    tabLabel: "Grades",
    kicker: "01 / 04 · Academic standing",
    headingLine1: "Grades & GWA",
    headingLine2: "at a glance.",
    description:
      "Your current term standing, Dean's list indicator, and attendance rate stay clear and legible in one tap.",
    points: [
      "Live Term GWA & Dean's list standing",
      "Official PDF grade slip ready to export",
      "What-If planner to project finals targets",
    ],
    side: "right",
  },
  {
    id: "checklist",
    number: "02",
    tabLabel: "Checklist",
    kicker: "02 / 04 · Curriculum checklist",
    headingLine1: "Every course &",
    headingLine2: "retake tracked.",
    description:
      "Follow your degree curriculum from first year to graduation with instant unit counts and full attempt history.",
    points: [
      "Done, enrolled, and remaining filters",
      "Every retake & passed attempt recorded",
      "Year-level GWA breakdown across terms",
    ],
    side: "left",
  },
  {
    id: "tuition",
    number: "03",
    tabLabel: "Tuition",
    kicker: "03 / 04 · Tuition & finance",
    headingLine1: "Clear balances,",
    headingLine2: "zero guesswork.",
    description:
      "See your remaining balance, paid percentage, and installment schedule well before every exam week.",
    points: [
      "Live assessed, paid & balance overview",
      "Prelim, Midterm & Finals clearance status",
      "One-tap Statement of Account (SOA) PDF",
    ],
    side: "right",
  },
  {
    id: "history",
    number: "04",
    tabLabel: "History",
    kicker: "04 / 04 · Billing history",
    headingLine1: "Every semester's",
    headingLine2: "records in hand.",
    description:
      "Archive of active and settled terms with transparent payment history and downloadable SOAs anytime.",
    points: [
      "Complete ledger of settled semesters",
      "Online payments post in one banking day",
      "Locked to DCCP with Google Passkeys",
    ],
    side: "left",
  },
]

const HOLD_PROGRESS = [0.06, 0.36, 0.66, 0.96]

type MobileAppShowcaseProps = {
  release: DccpHubRelease
}

export default function MobileAppShowcase({ release }: MobileAppShowcaseProps) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(false)

  const sectionRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const phoneTrackRef = useRef<HTMLDivElement>(null)
  const phone3dRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const shot0Ref = useRef<HTMLImageElement>(null)
  const shot1Ref = useRef<HTMLImageElement>(null)
  const shot2Ref = useRef<HTMLImageElement>(null)
  const shot3Ref = useRef<HTMLImageElement>(null)
  const panelRefs = useRef<Array<HTMLElement | null>>([])
  const fillRef = useRef<HTMLDivElement>(null)
  const stRef = useRef<ScrollTrigger | null>(null)
  const activeIdxRef = useRef(0)

  const applyFallback = useCallback((idx: number) => {
    activeIdxRef.current = idx
    setActiveIdx(idx)
    const phone3d = phone3dRef.current
    if (phone3d) {
      const front = idx === 0 || idx === 2
      phone3d.style.transform = front ? "rotateY(0deg)" : "rotateY(180deg)"
    }
    if (shot0Ref.current) shot0Ref.current.style.opacity = idx === 0 ? "1" : "0"
    if (shot2Ref.current) shot2Ref.current.style.opacity = idx === 2 ? "1" : "0"
    if (shot1Ref.current) shot1Ref.current.style.opacity = idx === 1 ? "1" : "0"
    if (shot3Ref.current) shot3Ref.current.style.opacity = idx === 3 ? "1" : "0"
    if (fillRef.current) {
      fillRef.current.style.transform = `scaleX(${(idx + 1) / 4})`
    }
    panelRefs.current.forEach((panel, i) => {
      if (!panel) return
      panel.style.opacity = i === idx ? "1" : "0"
      panel.style.transform = "translateY(0px)"
      panel.style.pointerEvents = i === idx ? "auto" : "none"
    })
  }, [])

  const scrollToChapter = useCallback(
    (idx: number) => {
      const wrapped = (idx + CHAPTERS.length) % CHAPTERS.length
      const st = stRef.current
      if (!st || reducedMotion) {
        applyFallback(wrapped)
        return
      }
      const targetY = st.start + (st.end - st.start) * HOLD_PROGRESS[wrapped]
      const proxy = { y: window.scrollY }
      gsap.to(proxy, {
        y: targetY,
        duration: 0.9,
        ease: "power2.inOut",
        onUpdate: () => window.scrollTo(0, proxy.y),
      })
    },
    [applyFallback, reducedMotion],
  )

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    setReducedMotion(reduce)

    const pin = pinRef.current
    const phoneTrack = phoneTrackRef.current
    const phone3d = phone3dRef.current
    const glow = glowRef.current
    const panels = panelRefs.current.filter(Boolean) as HTMLElement[]

    if (!pin || !phoneTrack || !phone3d || panels.length < 4) return

    if (reduce) {
      applyFallback(0)
      return
    }

    const getShift = () => {
      if (window.innerWidth <= 860) return 0
      return Math.min(255, Math.max(175, Math.round(window.innerWidth * 0.19)))
    }

    const ctx = gsap.context(() => {
      const applyInitial = () => {
        gsap.set(phoneTrack, { x: -getShift() })
      }
      applyInitial()
      ScrollTrigger.addEventListener("refreshInit", applyInitial)

      gsap.set(phone3d, { rotateY: 12, y: 0, scale: 1 })
      gsap.set(panels[0], { opacity: 1, y: 0, pointerEvents: "auto" })
      gsap.set([panels[1], panels[2], panels[3]], {
        opacity: 0,
        y: 28,
        pointerEvents: "none",
      })
      if (shot0Ref.current) gsap.set(shot0Ref.current, { opacity: 1 })
      if (shot2Ref.current) gsap.set(shot2Ref.current, { opacity: 0 })
      if (shot1Ref.current) gsap.set(shot1Ref.current, { opacity: 1 })
      if (shot3Ref.current) gsap.set(shot3Ref.current, { opacity: 0 })

      const master = gsap.timeline({
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: "+=310%",
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (fillRef.current) {
              gsap.set(fillRef.current, { scaleX: Math.max(0.04, self.progress) })
            }
            const t = self.progress * 4.9
            const nextIdx = t < 1.0 ? 0 : t < 2.45 ? 1 : t < 3.9 ? 2 : 3
            if (nextIdx !== activeIdxRef.current) {
              activeIdxRef.current = nextIdx
              setActiveIdx(nextIdx)
            }
          },
        },
      })

      stRef.current = master.scrollTrigger ?? null

      // Chapter 1 hold (Phone Left, Panel 0 Right)
      master.to({}, { duration: 0.55 }, 0)

      // 1 -> 2: Left -> Right + 3D flip to Back (Checklist)
      master.to(
        panels[0],
        { opacity: 0, y: -24, pointerEvents: "none", duration: 0.32, ease: "power2.in" },
        0.55,
      )
      master.to(
        phoneTrack,
        { x: () => getShift(), duration: 0.9, ease: "power2.inOut" },
        0.55,
      )
      master.to(
        phone3d,
        { rotateY: 168, duration: 0.9, ease: "power2.inOut" },
        0.55,
      )
      master.to(phone3d, { y: -14, scale: 0.96, duration: 0.45, ease: "sine.out" }, 0.55)
      master.to(phone3d, { y: 0, scale: 1, duration: 0.45, ease: "sine.in" }, 1.0)
      master.fromTo(
        panels[1],
        { opacity: 0, y: 28, pointerEvents: "none" },
        { opacity: 1, y: 0, pointerEvents: "auto", duration: 0.38, ease: "power2.out" },
        1.07,
      )

      // Backstage swap on hidden Front face (shot0 -> shot2)
      if (shot0Ref.current) master.to(shot0Ref.current, { opacity: 0, duration: 0.001 }, 1.68)
      if (shot2Ref.current) master.to(shot2Ref.current, { opacity: 1, duration: 0.001 }, 1.68)

      // 2 -> 3: Right -> Left + 3D flip to Front (Tuition) + warm gold ambient shift
      master.to(
        panels[1],
        { opacity: 0, y: -24, pointerEvents: "none", duration: 0.32, ease: "power2.in" },
        2.0,
      )
      master.to(
        phoneTrack,
        { x: () => -getShift(), duration: 0.9, ease: "power2.inOut" },
        2.0,
      )
      master.to(
        phone3d,
        { rotateY: 372, duration: 0.9, ease: "power2.inOut" },
        2.0,
      )
      master.to(phone3d, { y: -14, scale: 0.96, duration: 0.45, ease: "sine.out" }, 2.0)
      master.to(phone3d, { y: 0, scale: 1, duration: 0.45, ease: "sine.in" }, 2.45)
      if (glow) {
        master.to(
          glow,
          {
            background:
              "radial-gradient(closest-side, rgba(199, 146, 68, 0.24), rgba(199, 146, 68, 0.08) 54%, rgba(255, 255, 255, 0) 100%)",
            duration: 0.8,
            ease: "sine.inOut",
          },
          2.05,
        )
      }
      master.fromTo(
        panels[2],
        { opacity: 0, y: 28, pointerEvents: "none" },
        { opacity: 1, y: 0, pointerEvents: "auto", duration: 0.38, ease: "power2.out" },
        2.52,
      )

      // Backstage swap on hidden Back face (shot1 -> shot3)
      if (shot1Ref.current) master.to(shot1Ref.current, { opacity: 0, duration: 0.001 }, 3.12)
      if (shot3Ref.current) master.to(shot3Ref.current, { opacity: 1, duration: 0.001 }, 3.12)

      // 3 -> 4: Left -> Right + 3D flip to Back (Billing History)
      master.to(
        panels[2],
        { opacity: 0, y: -24, pointerEvents: "none", duration: 0.32, ease: "power2.in" },
        3.45,
      )
      master.to(
        phoneTrack,
        { x: () => getShift(), duration: 0.9, ease: "power2.inOut" },
        3.45,
      )
      master.to(
        phone3d,
        { rotateY: 528, duration: 0.9, ease: "power2.inOut" },
        3.45,
      )
      master.to(phone3d, { y: -14, scale: 0.96, duration: 0.45, ease: "sine.out" }, 3.45)
      master.to(phone3d, { y: 0, scale: 1, duration: 0.45, ease: "sine.in" }, 3.9)
      master.fromTo(
        panels[3],
        { opacity: 0, y: 28, pointerEvents: "none" },
        { opacity: 1, y: 0, pointerEvents: "auto", duration: 0.38, ease: "power2.out" },
        3.97,
      )

      // Chapter 4 hold
      master.to({}, { duration: 0.55 }, 4.35)

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", applyInitial)
      }
    }, sectionRef)

    return () => {
      stRef.current = null
      ctx.revert()
    }
  }, [applyFallback])

  return (
    <section
      ref={sectionRef}
      id="preview"
      aria-label="DCCP Hub mobile app interactive 3D showcase"
      className="relative w-full border-y border-border/70 bg-card"
    >
      <div
        ref={pinRef}
        className="relative flex h-screen min-h-[680px] w-full flex-col items-center justify-between overflow-hidden bg-card px-5 pt-24 pb-6 sm:px-8 sm:pt-26 sm:pb-8"
      >
        {/* Quiet top label inside pinned studio */}
        <div className="flex w-full max-w-5xl items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2 font-medium text-foreground">
            <span className="size-1.5 rounded-full bg-secondary" aria-hidden="true" />
            DCCP Hub · Android Beta
            {release.version ? (
              <span className="font-mono text-[11px] text-muted-foreground">v{release.version}</span>
            ) : null}
          </span>
          <span className="hidden text-[11px] uppercase tracking-[0.2em] sm:inline">
            Scroll or tap phone to flip
          </span>
          <a
            href={release.hubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-primary transition-colors hover:text-secondary"
          >
            hub.dccp.edu.ph
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Center 3D Choreography Stage */}
        <div className="relative flex w-full max-w-5xl flex-1 min-h-0 flex-col items-center justify-center gap-6 md:flex-row">
          {/* Gliding 3D Handset */}
          <div ref={phoneTrackRef} className="dccp-phone-track">
            <div
              ref={glowRef}
              aria-hidden="true"
              className="dccp-ambient-glow"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(26, 58, 82, 0.16), rgba(110, 168, 254, 0.08) 54%, rgba(255, 255, 255, 0) 100%)",
              }}
            />

            <div
              ref={phone3dRef}
              role="group"
              aria-roledescription="carousel"
              aria-label="DCCP Hub app screens — scroll or click to advance"
              tabIndex={0}
              onClick={() => scrollToChapter(activeIdxRef.current + 1)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
                  e.preventDefault()
                  scrollToChapter(activeIdxRef.current + 1)
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault()
                  scrollToChapter(activeIdxRef.current - 1)
                }
              }}
              className="dccp-phone-3d focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-primary"
            >
              {/* Front face (Ch 1: Grades -> backstage swap -> Ch 3: Tuition) */}
              <div className="dccp-phone-face dccp-face-front">
                <div className="dccp-phone-screen">
                  <Image
                    ref={shot0Ref}
                    src="/images/dccp-hub/grades-overview.jpg"
                    alt="DCCP Hub Grades screen showing Term GWA, Dean's list, and degree checklist"
                    width={640}
                    height={1437}
                    className="dccp-phone-shot"
                    priority
                  />
                  <Image
                    ref={shot2Ref}
                    src="/images/dccp-hub/tuition-finance.jpg"
                    alt="DCCP Hub Tuition and finance screen showing remaining balance and installment schedule"
                    width={640}
                    height={1437}
                    className="dccp-phone-shot"
                    style={{ opacity: 0 }}
                  />
                </div>
              </div>

              {/* Back face (Ch 2: Checklist -> backstage swap -> Ch 4: History) */}
              <div className="dccp-phone-face dccp-face-back">
                <div className="dccp-phone-screen">
                  <Image
                    ref={shot1Ref}
                    src="/images/dccp-hub/grades-checklist.jpg"
                    alt="DCCP Hub Curriculum checklist by semester with retake attempts"
                    width={640}
                    height={1437}
                    className="dccp-phone-shot"
                  />
                  <Image
                    ref={shot3Ref}
                    src="/images/dccp-hub/tuition-history.jpg"
                    alt="DCCP Hub Billing history by semester with Statement of Account PDFs"
                    width={640}
                    height={1437}
                    className="dccp-phone-shot"
                    style={{ opacity: 0 }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Feature Spotlight Copy Panels (Positioned Opposite the Phone on Desktop) */}
          <div className="pointer-events-none relative h-[210px] w-full max-w-md md:absolute md:inset-0 md:h-auto md:max-w-none">
            {CHAPTERS.map((chapter, idx) => (
              <article
                key={chapter.id}
                ref={(el) => {
                  panelRefs.current[idx] = el
                }}
                className={cn(
                  "absolute inset-x-0 top-0 mx-auto flex max-w-md flex-col items-center text-center md:inset-x-auto md:top-1/2 md:mx-0 md:w-[min(420px,43%)] md:-translate-y-1/2 md:items-start md:text-left",
                  chapter.side === "right" ? "md:right-[3%]" : "md:left-[3%]",
                )}
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-secondary">
                  {chapter.kicker}
                </p>
                <h2 className="mt-3 font-serif text-4xl leading-[0.98] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[3.35rem]">
                  {chapter.headingLine1}{" "}
                  <br className="hidden md:inline" />
                  <span className="text-primary">{chapter.headingLine2}</span>
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground sm:text-base">
                  {chapter.description}
                </p>

                <ul className="mt-6 hidden space-y-2.5 text-sm text-foreground/90 md:block">
                  {chapter.points.map((point) => (
                    <li key={point} className="flex items-center gap-3">
                      <span
                        className="size-1.5 shrink-0 rounded-full bg-secondary"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom Minimalist Chapter Rail + Scrub Progress + Direct APK Action */}
        <div className="flex w-full max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <div
              role="tablist"
              aria-label="App feature chapters"
              className="flex items-center gap-1 rounded-full border border-border bg-background/80 p-1"
            >
              {CHAPTERS.map((chapter, idx) => {
                const isActive = idx === activeIdx
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    role="tab"
                    id={`preview-tab-${chapter.id}`}
                    aria-selected={isActive}
                    onClick={() => scrollToChapter(idx)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span className="mr-1.5 hidden font-mono text-[10px] opacity-70 sm:inline">
                      {chapter.number}
                    </span>
                    {chapter.tabLabel}
                  </button>
                )
              })}
            </div>
            <div
              aria-hidden="true"
              className="h-[2px] w-48 overflow-hidden rounded-full bg-border/80 sm:ml-2"
            >
              <div
                ref={fillRef}
                className="h-full w-full origin-left scale-x-0 bg-primary"
              />
            </div>
          </div>

          <a
            href={release.apkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-full border border-foreground/15 bg-background px-5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary sm:inline-flex"
          >
            <Download className="size-3.5 text-secondary" aria-hidden="true" />
            Download Beta APK
          </a>
        </div>
      </div>
    </section>
  )
}
