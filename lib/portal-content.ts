export type PortalFaqItem = {
  question: string
  answer: string
}

export const PORTAL_FAQS: readonly PortalFaqItem[] = [
  {
    question: "What is the difference between portal.dccp.edu.ph and the DCCP Hub mobile app?",
    answer:
      "Both connect to the same official Data Center College of the Philippines student portal. Open portal.dccp.edu.ph in any web browser right away, or install the DCCP Hub Android app (now in Beta Access) for a faster native experience with Passkey sign-in and one-tap grade slips and SOA PDFs.",
  },
  {
    question: "How do I join the DCCP Hub Android Beta?",
    answer:
      "Tap Download Beta APK on this page or visit hub.dccp.edu.ph on your Android phone, open the downloaded APK, allow installs from your browser when prompted, and sign in with your DCCP student account. New beta builds publish automatically on GitHub Releases.",
  },
  {
    question: "When are the iOS (iPhone) and Windows versions coming?",
    answer:
      "Both the iOS and Windows versions of DCCP Hub are coming soon. While they are in development, iPhone, iPad, Mac, and Windows users can access all student portal tools directly through the Web Portal at portal.dccp.edu.ph.",
  },
  {
    question: "Is DCCP Hub the official mobile app of Data Center College of the Philippines?",
    answer:
      "Yes. DCCP Hub is DCCP's official branded build of KoAkademy Mobile for Data Center College of the Philippines of Baguio City, Inc. It is locked strictly to DCCP's campus server so students only ever sign in to the real institutional portal.",
  },
  {
    question: "How do I sign in or get help with my DCCP student account?",
    answer:
      "Sign in with your official DCCP student credentials. On the Android app, Google Passkeys are supported so you can unlock with your fingerprint, face, or screen lock. For password resets or enrollment help, reach the Registrar or IT Helpdesk below.",
  },
  {
    question: "What can I view inside DCCPHub?",
    answer:
      "Students can view term grades, GWA, Dean's list standing, full curriculum checklists with retake history, tuition balances, Prelim/Midterm/Finals installment schedules, downloadable Statement of Account (SOA) PDFs, class schedules, and campus announcements.",
  },
] as const
