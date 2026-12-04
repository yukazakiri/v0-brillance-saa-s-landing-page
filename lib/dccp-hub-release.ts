export const DCCP_PORTAL_URL = "https://portal.dccp.edu.ph"
export const DCCP_HUB_SITE_URL = "https://hub.dccp.edu.ph/"
export const DCCP_HUB_RELEASES_URL =
  "https://github.com/dccp-developers/DCCPHub/releases"
export const DCCP_HUB_LATEST_RELEASE_URL =
  "https://github.com/dccp-developers/DCCPHub/releases/latest"

export type DccpHubRelease = {
  tagName: string | null
  version: string | null
  publishedAt: string | null
  publishedDateLabel: string | null
  apkUrl: string
  apkSizeLabel: string | null
  aabUrl: string
  releasesUrl: string
  hubUrl: string
}

type GitHubReleaseAsset = {
  name?: string
  browser_download_url?: string
  size?: number
}

type GitHubReleaseResponse = {
  tag_name?: string
  draft?: boolean
  prerelease?: boolean
  published_at?: string
  assets?: GitHubReleaseAsset[]
}

const FALLBACK_RELEASE: DccpHubRelease = {
  tagName: null,
  version: null,
  publishedAt: null,
  publishedDateLabel: null,
  apkUrl: DCCP_HUB_LATEST_RELEASE_URL,
  apkSizeLabel: null,
  aabUrl: DCCP_HUB_LATEST_RELEASE_URL,
  releasesUrl: DCCP_HUB_RELEASES_URL,
  hubUrl: DCCP_HUB_SITE_URL,
}

function formatBytes(bytes?: number): string | null {
  if (!bytes || !Number.isFinite(bytes)) return null
  const units = ["B", "KB", "MB", "GB"]
  let value = bytes
  let index = 0
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024
    index += 1
  }
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`
}

function formatReleaseDate(iso?: string): string | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

export async function fetchDccpHubRelease(): Promise<DccpHubRelease> {
  try {
    const response = await fetch(
      "https://api.github.com/repos/dccp-developers/DCCPHub/releases?per_page=6",
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "dccp-edu-ph-portal",
        },
        next: { revalidate: 1800 },
      },
    )

    if (!response.ok) {
      return FALLBACK_RELEASE
    }

    const releases = (await response.json()) as GitHubReleaseResponse[]
    if (!Array.isArray(releases)) {
      return FALLBACK_RELEASE
    }

    const latest = releases.find((release) => {
      if (release.draft) return false
      const assets = release.assets ?? []
      return assets.some(
        (asset) =>
          asset.name?.toLowerCase().endsWith(".apk") ||
          asset.name?.toLowerCase().endsWith(".aab"),
      )
    })

    if (!latest) {
      return FALLBACK_RELEASE
    }

    const assets = latest.assets ?? []
    const apk = assets.find((asset) => asset.name?.toLowerCase().endsWith(".apk"))
    const aab = assets.find((asset) => asset.name?.toLowerCase().endsWith(".aab"))
    const tagName = latest.tag_name ?? null
    const version = tagName ? tagName.replace(/^v/i, "") : null

    return {
      tagName,
      version,
      publishedAt: latest.published_at ?? null,
      publishedDateLabel: formatReleaseDate(latest.published_at),
      apkUrl: apk?.browser_download_url || DCCP_HUB_LATEST_RELEASE_URL,
      apkSizeLabel: formatBytes(apk?.size),
      aabUrl: aab?.browser_download_url || DCCP_HUB_LATEST_RELEASE_URL,
      releasesUrl: DCCP_HUB_RELEASES_URL,
      hubUrl: DCCP_HUB_SITE_URL,
    }
  } catch (error) {
    console.error("Error fetching latest DCCP Hub release:", error)
    return FALLBACK_RELEASE
  }
}
