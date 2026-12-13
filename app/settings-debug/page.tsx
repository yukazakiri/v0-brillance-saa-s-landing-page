import { notFound } from "next/navigation"

// Never expose raw CMS settings through the public website.
export default function SettingsDebugPage() {
  notFound()
}
