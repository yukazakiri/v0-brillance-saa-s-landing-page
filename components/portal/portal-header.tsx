"use client"

import gsap from "gsap"
import { ArrowLeft, ArrowUpRight, Menu, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"

import { AndroidIcon } from "@/components/portal/platform-icons"
import { DCCP_HUB_SITE_URL, DCCP_PORTAL_URL } from "@/lib/dccp-hub-release"

type PortalHeaderProps = {
  portalHref?: string
  supportHref?: string
  apkHref?: string
  hubHref?: string
}

const navigation = [
  { label: "Preview", href: "#preview" },
  { label: "Capabilities", href: "#features" },
  { label: "Platforms", href: "#platforms" },
  { label: "FAQ", href: "#portal-faq" },
]

export default function PortalHeader({
  portalHref = DCCP_PORTAL_URL,
  apkHref = DCCP_HUB_SITE_URL,
}: PortalHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const progressRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const updateScroll = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`
      }
    }

    updateScroll()
    window.addEventListener("scroll", updateScroll, { passive: true })
    window.addEventListener("resize", updateScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", updateScroll)
      window.removeEventListener("resize", updateScroll)
    }
  }, [])

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!href.startsWith("#")) return
    const target = document.querySelector(href)
    if (!target) return
    event.preventDefault()
    setMenuOpen(false)

    const targetY = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY - 88,
    )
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
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 px-4 sm:px-6">
      <div
        className={`pointer-events-auto relative mx-auto flex h-14 w-full max-w-5xl items-center justify-between overflow-hidden rounded-full border px-4 transition-all duration-300 sm:h-16 sm:px-6 ${
          scrolled
            ? "border-border/90 bg-card/90 shadow-[0_14px_38px_-14px_rgba(26,58,82,0.16)] backdrop-blur-xl"
            : "border-border/60 bg-card/75 shadow-[0_8px_24px_-12px_rgba(26,58,82,0.08)] backdrop-blur-md"
        }`}
      >
        {/* Left: Minimal Home Return + Wordmark */}
        <div className="flex items-center gap-3.5 sm:gap-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full text-xs font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Back to Data Center College website"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">DCCP</span>
          </Link>

          <span className="h-4 w-px bg-border" aria-hidden="true" />

          <Link
            href="/portal"
            className="group inline-flex items-baseline gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="DCCPHub home"
          >
            <span className="font-serif text-2xl leading-none tracking-[-0.03em] text-foreground transition-colors group-hover:text-primary">
              DCCPHub
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-secondary sm:inline">
              Beta
            </span>
          </Link>
        </div>

        {/* Center: Minimalist Links */}
        <nav aria-label="DCCPHub navigation" className="hidden items-center gap-7 md:flex">
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(event) => handleAnchorClick(event, item.href)}
              className="rounded-full text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Single Minimal Pill Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2">
          <a
            href={apkHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex"
          >
            <AndroidIcon className="size-3.5 text-secondary" />
            Get APK
          </a>

          <a
            href={portalHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary/95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:h-10 sm:px-5"
          >
            Open Portal
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            className="inline-flex size-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            aria-expanded={menuOpen}
            aria-controls="portal-minimal-mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
          </button>
        </div>

        {/* Hairline Scroll Progress Bar */}
        <div
          ref={progressRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-primary via-secondary to-primary"
        />
      </div>

      {/* Minimal Floating Mobile Drawer */}
      {menuOpen ? (
        <nav
          id="portal-minimal-mobile-nav"
          aria-label="Mobile navigation"
          className="pointer-events-auto mx-auto mt-2.5 w-full max-w-5xl rounded-3xl border border-border bg-card/95 p-5 shadow-xl backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-col divide-y divide-border/70">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(event) => handleAnchorClick(event, item.href)}
                className="py-3.5 font-serif text-2xl text-foreground transition-colors hover:text-primary"
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2.5 pt-2">
            <a
              href={apkHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-background text-sm font-medium text-foreground"
            >
              <AndroidIcon className="size-4 text-secondary" />
              Download Android Beta APK
            </a>
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-10 items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Return to DCCP Website
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  )
}
