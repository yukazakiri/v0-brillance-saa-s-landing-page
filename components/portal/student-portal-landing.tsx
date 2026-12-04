import "@/components/portal/portal-minimal.css"

import FooterSection from "@/components/footer-section"
import HeroStage from "@/components/portal/hero-stage"
import MinimalCapabilitiesAndPlatforms from "@/components/portal/minimal-capabilities-and-platforms"
import MobileAppShowcase from "@/components/portal/mobile-app-showcase"
import PortalHeader from "@/components/portal/portal-header"
import { DCCP_PORTAL_URL, type DccpHubRelease } from "@/lib/dccp-hub-release"
import { PORTAL_FAQS } from "@/lib/portal-content"
import type { Settings, StudentPortalPage } from "@/lib/sanity/types"

type StudentPortalLandingProps = {
  page: StudentPortalPage | null
  settings: Settings
  release: DccpHubRelease
}

export default function StudentPortalLanding({
  page,
  settings,
  release,
}: StudentPortalLandingProps) {
  const portalHref =
    page?.accessInfo?.accessLink ||
    page?.hero?.ctas?.find((cta) => cta.url)?.url ||
    DCCP_PORTAL_URL

  const primaryContact =
    settings.contactDirectory?.find((contact) => contact.email || contact.phone) ??
    settings.contactDirectory?.[0]
  const supportEmail = page?.supportInfo?.supportEmail || primaryContact?.email
  const supportPhone = primaryContact?.phone
  const supportHref = supportEmail
    ? `mailto:${supportEmail}`
    : supportPhone
      ? `tel:${supportPhone}`
      : "#portal-support"

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <PortalHeader
        portalHref={portalHref}
        supportHref={supportHref}
        apkHref={release.apkUrl}
        hubHref={release.hubUrl}
      />

      <main className="w-full flex-1">
        <HeroStage portalHref={portalHref} release={release} />

        <MobileAppShowcase release={release} />

        <MinimalCapabilitiesAndPlatforms
          portalHref={portalHref}
          release={release}
          faqs={PORTAL_FAQS}
          supportPhone={supportPhone}
          supportEmail={supportEmail}
        />
      </main>

      <FooterSection settings={settings} />
    </div>
  )
}
