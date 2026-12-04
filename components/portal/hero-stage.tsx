"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowUpRight, Download, Globe, ShieldCheck } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { AndroidIcon, AppleIcon, WindowsIcon } from "@/components/portal/platform-icons"
import type { DccpHubRelease } from "@/lib/dccp-hub-release"
import { cn } from "@/lib/utils"

type HeroStageProps = {
  portalHref: string
  release: DccpHubRelease
}

type StageMode = "web" | "mobile"

export default function HeroStage({ portalHref, release }: HeroStageProps) {
  const [mode, setMode] = useState<StageMode>("web")
  const rootRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const magneticPrimaryRef = useRef<HTMLAnchorElement>(null)
  const magneticSecondaryRef = useRef<HTMLAnchorElement>(null)

  // GSAP mount choreography, magnetic buttons, cursor 3D tilt, and scroll parallax
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const ctx = gsap.context(() => {
      if (!reduce) {
        // 1. Minimalist editorial entrance timeline
        const intro = gsap.timeline({ defaults: { ease: "power4.out" } })
        intro
          .from("[data-hero-eyebrow]", { y: 18, opacity: 0, duration: 0.7 })
          .from(
            "[data-hero-line]",
            { yPercent: 108, duration: 0.95, stagger: 0.1 },
            "-=0.45",
          )
          .from(
            "[data-hero-sub]",
            { y: 18, opacity: 0, duration: 0.75 },
            "-=0.55",
          )
          .from(
            "[data-hero-actions]",
            { y: 18, opacity: 0, duration: 0.7 },
            "-=0.55",
          )
          .from(
            "[data-hero-stage]",
            { y: 42, opacity: 0, scale: 0.97, duration: 1.0, ease: "power3.out" },
            "-=0.5",
          )

        // 2. Ambient floating motion graphics pills
        gsap.to("[data-float-chip]", {
          y: -8,
          duration: 2.8,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          stagger: 0.55,
        })

        // 3. Scroll-linked subtle perspective flattening on hero stage
        if (stageRef.current && tiltRef.current) {
          gsap.fromTo(
            tiltRef.current,
            { rotateX: 5, scale: 0.985 },
            {
              rotateX: 0,
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: stageRef.current,
                start: "top 85%",
                end: "center 35%",
                scrub: 0.6,
              },
            },
          )
        }
      }
    }, rootRef)

    // 4. Interactive GSAP magnetic pull on primary pills (desktop pointers)
    const cleanups: Array<() => void> = []
    if (!reduce && window.matchMedia("(pointer: fine)").matches) {
      ;[magneticPrimaryRef.current, magneticSecondaryRef.current].forEach((node) => {
        if (!node) return
        const xTo = gsap.quickTo(node, "x", { duration: 0.35, ease: "power3.out" })
        const yTo = gsap.quickTo(node, "y", { duration: 0.35, ease: "power3.out" })
        const onMove = (e: MouseEvent) => {
          const rect = node.getBoundingClientRect()
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24
          xTo(dx)
          yTo(dy)
        }
        const onLeave = () => {
          xTo(0)
          yTo(0)
        }
        node.addEventListener("mousemove", onMove)
        node.addEventListener("mouseleave", onLeave)
        cleanups.push(() => {
          node.removeEventListener("mousemove", onMove)
          node.removeEventListener("mouseleave", onLeave)
        })
      })

      // 5. Interactive 3D tilt & spotlight tracking over the Hero Stage
      const stageNode = stageRef.current
      const tiltNode = tiltRef.current
      const glowNode = glowRef.current
      if (stageNode && tiltNode) {
        const rxTo = gsap.quickTo(tiltNode, "rotateX", { duration: 0.5, ease: "power3.out" })
        const ryTo = gsap.quickTo(tiltNode, "rotateY", { duration: 0.5, ease: "power3.out" })
        const gxTo = glowNode ? gsap.quickTo(glowNode, "x", { duration: 0.6, ease: "power2.out" }) : null
        const gyTo = glowNode ? gsap.quickTo(glowNode, "y", { duration: 0.6, ease: "power2.out" }) : null

        const onStageMove = (e: MouseEvent) => {
          const rect = stageNode.getBoundingClientRect()
          const nx = (e.clientX - rect.left) / rect.width - 0.5
          const ny = (e.clientY - rect.top) / rect.height - 0.5
          ryTo(nx * 7)
          rxTo(-ny * 5)
          if (gxTo && gyTo) {
            gxTo(nx * 140)
            gyTo(ny * 80)
          }
        }
        const onStageLeave = () => {
          rxTo(0)
          ryTo(0)
          if (gxTo && gyTo) {
            gxTo(0)
            gyTo(0)
          }
        }
        stageNode.addEventListener("mousemove", onStageMove)
        stageNode.addEventListener("mouseleave", onStageLeave)
        cleanups.push(() => {
          stageNode.removeEventListener("mousemove", onStageMove)
          stageNode.removeEventListener("mouseleave", onStageLeave)
        })
      }
    }

    return () => {
      cleanups.forEach((fn) => fn())
      ctx.revert()
    }
  }, [])

  // GSAP morph transition when toggling between Web Portal and Mobile App Beta
  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) return

    gsap.fromTo(
      panel,
      { opacity: 0, y: 18, scale: 0.985 },
      { opacity: 1, y: 0, scale: 1, duration: 0.52, ease: "power3.out" },
    )
  }, [mode])

  const scrollToPreview = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("preview")
    if (!target) return
    event.preventDefault()
    const targetY = target.getBoundingClientRect().top + window.scrollY
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) {
      window.scrollTo(0, targetY)
      return
    }
    const proxy = { y: window.scrollY }
    gsap.to(proxy, {
      y: targetY,
      duration: 0.9,
      ease: "power3.inOut",
      onUpdate: () => window.scrollTo(0, proxy.y),
    })
  }

  return (
    <section
      ref={rootRef}
      aria-labelledby="portal-hero-heading"
      className="relative w-full pt-28 pb-16 sm:pt-36 sm:pb-24 lg:pt-40 lg:pb-28"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-10">
        {/* Centered Minimalist Editorial Header */}
        <div className="mx-auto max-w-4xl text-center">
          <div data-hero-eyebrow className="inline-flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
              <span className="size-1.5 animate-pulse rounded-full bg-secondary" aria-hidden="true" />
              DCCPHub · Web Live &amp; Android Beta
              {release.version ? (
                <span className="font-mono text-[11px] text-primary">v{release.version}</span>
              ) : null}
            </span>
          </div>

          <h1
            id="portal-hero-heading"
            className="mt-7 font-serif text-[3.5rem] leading-[0.94] tracking-[-0.042em] text-foreground sm:text-7xl lg:text-[6.25rem]"
          >
            <span className="dccp-line-mask">
              <span data-hero-line className="block">
                Your campus.
              </span>
            </span>
            <span className="dccp-line-mask">
              <span data-hero-line className="block text-primary">
                Always in hand.
              </span>
            </span>
          </h1>

          <p
            data-hero-sub
            className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            The official student portal of Data Center College of the Philippines of Baguio City,
            Inc. Grades, tuition, schedules, and enrollment — open on the web or in the{" "}
            <span className="font-medium text-foreground">DCCP Hub</span> mobile app.
          </p>

          {/* Minimalist Magnetic Pill Actions */}
          <div
            data-hero-actions
            className="mt-9 flex flex-col items-center gap-6"
          >
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <a
                ref={magneticPrimaryRef}
                href={portalHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-13 items-center gap-2 rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground shadow-[0_14px_32px_-12px_rgba(26,58,82,0.45)] transition-colors hover:bg-primary/95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
              >
                Open Web Portal
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>

              <a
                ref={magneticSecondaryRef}
                href={release.apkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-13 items-center gap-2.5 rounded-full border border-foreground/20 bg-card px-7 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
              >
                <AndroidIcon className="size-4 text-secondary" />
                Download Android Beta
              </a>
            </div>

            {/* Ultra-Minimal Platform Availability Line */}
            <div
              aria-label="Available and upcoming platforms"
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground"
            >
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <Globe className="size-3.5 text-primary" aria-hidden="true" />
                Web <span className="text-muted-foreground">· Live</span>
              </span>
              <span className="text-border" aria-hidden="true">•</span>
              <a
                href="#preview"
                onClick={scrollToPreview}
                className="inline-flex items-center gap-1.5 text-foreground transition-colors hover:text-primary"
              >
                <AndroidIcon className="size-3.5 text-secondary" />
                Android <span className="font-medium text-primary">· Beta Access</span>
              </a>
              <span className="text-border" aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1.5">
                <AppleIcon className="size-3.5 opacity-60" />
                iOS <span className="opacity-75">· Coming soon</span>
              </span>
              <span className="text-border" aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1.5">
                <WindowsIcon className="size-3.5 opacity-60" />
                Windows <span className="opacity-75">· Coming soon</span>
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Minimalist Web ↔ Mobile 3D Perspective Stage */}
        <div
          ref={stageRef}
          data-hero-stage
          className="relative mx-auto mt-14 max-w-5xl sm:mt-16"
          style={{ perspective: "1400px" }}
        >
          {/* Quiet Segmented Mode Toggle */}
          <div className="mb-6 flex items-center justify-center">
            <div
              role="tablist"
              aria-label="Preview Web Portal or Mobile App"
              className="inline-flex items-center rounded-full border border-border bg-card p-1 shadow-[0_4px_16px_rgba(0,0,0,0.03)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "web"}
                onClick={() => setMode("web")}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  mode === "web"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Globe className="size-3.5" aria-hidden="true" />
                Web Portal
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "mobile"}
                onClick={() => setMode("mobile")}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  mode === "mobile"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <AndroidIcon className="size-3.5" />
                Mobile App · Beta
              </button>
            </div>
          </div>

          {/* Cursor-following soft ambient light */}
          <div
            ref={glowRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[360px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-3xl"
            style={{
              background:
                mode === "web"
                  ? "radial-gradient(closest-side, rgba(26,58,82,0.14), rgba(199,146,68,0.10) 55%, transparent 100%)"
                  : "radial-gradient(closest-side, rgba(199,146,68,0.20), rgba(26,58,82,0.14) 55%, transparent 100%)",
            }}
          />

          {/* 3D Tilt Surface */}
          <div
            ref={tiltRef}
            style={{ transformStyle: "preserve-3d" }}
            className="relative"
          >
            <div ref={panelRef}>
              {mode === "web" ? (
                <div className="relative mx-auto max-w-4xl">
                  {/* Minimalist Floating Browser Frame */}
                  <div className="overflow-hidden rounded-[1.5rem] border border-border/80 bg-card shadow-[0_32px_90px_-30px_rgba(26,58,82,0.24)]">
                    <div className="flex items-center justify-between border-b border-border/60 bg-background/60 px-5 py-3">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="size-2.5 rounded-full bg-border" />
                        <span className="size-2.5 rounded-full bg-border" />
                        <span className="size-2.5 rounded-full bg-border" />
                      </div>
                      <a
                        href={portalHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-border/70 bg-card px-4 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-primary"
                      >
                        portal.dccp.edu.ph
                      </a>
                      <span className="text-[11px] font-medium text-muted-foreground">
                        Live
                      </span>
                    </div>
                    <Image
                      src="/images/student-portal-dashboard.png"
                      alt="DCCPHub Web Portal dashboard with classes, schedule, GPA, attendance, and announcements"
                      width={1536}
                      height={1024}
                      loading="eager"
                      className="h-auto w-full"
                    />
                  </div>

                  {/* Minimal Floating GSAP Motion Chips (Desktop only for pure airiness) */}
                  <div
                    data-float-chip
                    className="pointer-events-none absolute -left-5 bottom-10 hidden items-center gap-2.5 rounded-full border border-border/80 bg-card/95 px-4 py-2.5 shadow-[0_14px_34px_-12px_rgba(26,58,82,0.22)] backdrop-blur-md lg:flex"
                  >
                    <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
                    <span className="text-xs font-medium text-foreground">
                      Locked to DCCP Server
                    </span>
                  </div>

                  <button
                    type="button"
                    data-float-chip
                    onClick={() => setMode("mobile")}
                    className="absolute -right-4 bottom-8 hidden cursor-pointer items-center gap-2.5 rounded-full border border-secondary/50 bg-card/95 px-4 py-2.5 text-left shadow-[0_14px_34px_-12px_rgba(26,58,82,0.22)] backdrop-blur-md transition-colors hover:border-secondary lg:flex"
                  >
                    <AndroidIcon className="size-4 text-secondary" />
                    <span className="text-xs font-medium text-foreground">
                      Preview Android Beta →
                    </span>
                  </button>
                </div>
              ) : (
                /* Mobile App Beta Kinetic Dual-Handset Stage */
                <div className="mx-auto flex max-w-4xl flex-col items-center rounded-[2rem] border border-border/70 bg-card/85 px-6 py-10 shadow-[0_32px_90px_-30px_rgba(26,58,82,0.18)] backdrop-blur-sm sm:py-12">
                  <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
                    {/* Left Handset: Grades */}
                    <div className="w-[210px] -rotate-2 rounded-[2rem] border-[6px] border-[#0e131c] bg-[#0e131c] p-1.5 shadow-[0_24px_60px_-16px_rgba(14,19,28,0.4)] transition-transform duration-500 hover:rotate-0 sm:w-[238px]">
                      <div className="overflow-hidden rounded-[1.55rem] bg-white">
                        <Image
                          src="/images/dccp-hub/grades-overview.jpg"
                          alt="DCCP Hub Android Beta Grades & Term GWA screen"
                          width={640}
                          height={1437}
                          className="aspect-[640/1300] h-auto w-full object-cover object-top"
                        />
                      </div>
                    </div>

                    {/* Right Handset: Tuition */}
                    <div className="hidden w-[210px] translate-y-4 rotate-2 rounded-[2rem] border-[6px] border-[#0e131c] bg-[#0e131c] p-1.5 shadow-[0_24px_60px_-16px_rgba(14,19,28,0.4)] transition-transform duration-500 hover:rotate-0 sm:block sm:w-[238px]">
                      <div className="overflow-hidden rounded-[1.55rem] bg-white">
                        <Image
                          src="/images/dccp-hub/tuition-finance.jpg"
                          alt="DCCP Hub Android Beta Tuition & Finance screen"
                          width={640}
                          height={1437}
                          className="aspect-[640/1300] h-auto w-full object-cover object-top"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={release.apkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      <Download className="size-3.5" aria-hidden="true" />
                      Download Beta APK{release.version ? ` (v${release.version})` : ""}
                    </a>
                    <a
                      href={release.hubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border px-5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      hub.dccp.edu.ph
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
