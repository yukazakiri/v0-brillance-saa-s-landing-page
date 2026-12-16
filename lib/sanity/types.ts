// Sanity Asset types
export interface SanityImageAsset {
  _id: string;
  url: string;
  metadata?: {
    dimensions?: {
      width: number;
      height: number;
      aspectRatio: number;
    };
    lqip?: string;
  };
}

export interface SanityImage {
  _type?: string;
  asset?: SanityImageAsset;
  alt?: string;
  caption?: string;
  credit?: string;
  externalUrl?: string;
}

export interface SanityMuxVideoAsset {
  _id?: string;
  playbackId?: string;
  assetId?: string;
  filename?: string;
  status?: string | { phase?: string; state?: string };
  thumbTime?: number;
}

export interface SanityMuxVideo {
  _type?: string;
  title?: string;
  alt?: string;
  caption?: string;
  asset?: SanityMuxVideoAsset;
  video?: {
    asset?: SanityMuxVideoAsset;
  };
}

export interface SanityHighlightPhoto extends SanityImage {
  _key?: string;
}

export interface SanityEventHighlights {
  heading?: string;
  description?: string;
  photos?: SanityHighlightPhoto[];
}

// Sanity document types
export interface SanityPost {
  _id: string;
  _type: "post";
  _createdAt: string;
  _updatedAt: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: any[]; // Portable text blocks with resolved image assets
  eventHighlights?: SanityEventHighlights;
  postKind?: "news" | "story" | "announcement" | "alert";
  contentFocus?: "news" | "research" | "student-life" | "athletics" | "press" | "event";
  priority?: "normal" | "high" | "critical";
  category?: string; // Legacy field
  tags?: string[];
  publishedAt: string;
  updatedAt?: string;
  author?: string; // Legacy field
  authors?: Array<{
    _id: string;
    fullName?: string;
    preferredName?: string;
    pronouns?: string;
    roleType?: string;
    titles?: string[];
    headshot?: SanityImage;
    biography?: any;
    expertise?: string[];
    departments?: Array<{ _id: string; title?: string }>;
    contactInfo?: {
      email?: string;
      phone?: string;
      office?: string;
      website?: string;
    };
  }>; // Author profiles
  featuredImage?: SanityImage;
  video?: SanityMuxVideo;
  videoCredit?: string;
  featured?: boolean;
  status: "draft" | "scheduled" | "published" | "archived";
  primaryCategory?: {
    _id: string;
    title: string;
  };
  audiences?: string[];
  channels?: string[];
  activationWindow?: {
    start?: string;
    end?: string;
  };
  cta?: {
    label?: string;
    url?: string;
  };
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    metaImage?: SanityImage;
    canonicalUrl?: string;
  };
}

export interface AdjacentPostSummary {
  _id: string;
  title: string;
  slug: string;
  publishedAt: string;
  excerpt?: string;
  featuredImage?: SanityImage;
}

export interface AdjacentPosts {
  previous: AdjacentPostSummary | null;
  next: AdjacentPostSummary | null;
}

export interface SanityFAQ {
  _id: string;
  _type: "faq";
  question: string;
  answer: any;
  order?: number;
}

export interface CloudinaryAsset {
  _type: "cloudinary.asset";
  secure_url: string;
  url?: string;
  format?: string;
  width?: number;
  height?: number;
  public_id?: string;
}

export interface SanityPhotoGallery {
  _id: string;
  _type: "photoGallery";
  _createdAt: string;
  _updatedAt: string;
  title: string;
  slug: { current: string };
  summary: string;
  intro?: any[];
  photos: CloudinaryAsset[];
  relatedPosts?: Array<{
    _id: string;
    title: string;
    slug: { current: string };
  }>;
  publishedAt: string;
  featured?: boolean;
}

// Local article interface (with processed image URLs)
export interface Article {
  id: string;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  image: string;
  featured: boolean;
  content?: string;
  tags?: string[];
  eventHighlights?: SanityEventHighlights;
  seo?: {
    title?: string;
    description?: string;
    image?: string;
  };
}

export interface SiteConfig {
  _id: string;
  _type: "siteConfig";
  siteName: string;
  siteDescription: string;
  siteUrl: string;
  ogImage?: {
    asset: {
      _ref: string;
      _type: "reference";
    };
  };
}

export interface NewsListingPage {
  _id: string;
  _type: "newsListingPage";
  title: string;
  description: string;
  heroImage?: {
    asset: {
      _ref: string;
      _type: "reference";
    };
  };
}

// Global Settings types
export interface ContactDirectory {
  label?: string;
  email?: string;
  phone?: string;
  hours?: string;
  url?: string;
}

export interface Address {
  label?: string;
  address?: string;
  phone?: string;
}

export interface SocialLink {
  platform: string;
  handle?: string;
  url: string;
}

export interface Logos {
  primary?: SanityImage;
  horizontal?: SanityImage;
  icon?: SanityImage;
}

export interface ThemeColors {
  primary?: string;
  secondary?: string;
  accent?: string;
}

export interface DefaultSeo {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  shareImage?: SanityImage;
}

export interface EmergencyAlert {
  isActive?: boolean;
  severity?: "info" | "reminder" | "urgent" | "emergency";
  message?: string;
  audiences?: string[];
  linkLabel?: string;
  linkUrl?: string;
  startTime?: string;
  endTime?: string;
}

export interface Governance {
  contentOwner?: string;
  lastReviewed?: string;
  reviewCadence?: string;
}

export interface Analytics {
  googleAnalyticsId?: string;
  googleTagManagerId?: string;
  matomoSiteId?: string;
  metaPixelId?: string;
}

export interface InstitutionProfile {
  aboutTitle?: string;
  overview?: string;
  vision?: string;
  mission?: string;
  address?: string;
  chedPrograms?: Array<{
    name: string;
    majors?: string[];
    description?: string;
  }>;
  tesdaPrograms?: Array<{
    name: string;
    description?: string;
  }>;
  entryRequirements?: {
    freshmen?: string[];
    transferees?: string[];
    crossRegistrants?: string[];
    degreeHolders?: string[];
  };
}

export interface Settings {
  _id: string;
  _type: "settings";
  siteTitle?: string;
  shortTitle?: string;
  tagline?: string;
  logos?: Logos;
  themeColors?: ThemeColors;
  institutionProfile?: InstitutionProfile;
  contactDirectory?: ContactDirectory[];
  addresses?: Address[];
  campusLocations?: any[]; // Reference to campusLocation documents
  socialLinks?: SocialLink[];
  defaultSeo?: DefaultSeo;
  emergencyAlert?: EmergencyAlert;
  governance?: Governance;
  analytics?: Analytics;
}

// Course types - Full schema from Sanity
export type SubjectArea = "tech" | "business" | "hospitality";

export interface SanityCourse {
  _id: string;
  _type: "course";
  _createdAt: string;
  _updatedAt: string;
  title: string;
  slug: {
    _type: "slug";
    current: string;
  };
  heroImage?: SanityImage;
  offeringCategory: "ched" | "tesda" | "short" | "shs";
  subjectAreas?: string[] | null;
  degreeType?: "bachelor" | "master" | "doctorate" | "certificate";
  credential?: string;
  badge?: string;
  featured?: boolean;
  majors?: string[];
  tesdaQualification?: string;
  tesdaCompetencyLevel?: string;
  trainingHours?: string;
  department?: {
    _id: string;
    title: string;
  };
  deliveryMode?: "on-campus" | "hybrid" | "online" | "modular";
  duration?: string;
  level?: "undergrad" | "graduate" | "tvet";
  summary?: string;
  overview?: any[]; // Portable text
  highlights?: string[];
  learningOutcomes?: string[];
  careerPaths?: string[];
  targetAudience?: string[];
  curriculumStructure?: Array<{
    term?: string;
    description?: string;
    subjects?: string[];
  }>;
  relatedOfferings?: Array<{
    _id: string;
    title: string;
    slug: {
      current: string;
    };
  }>;
  code?: string;
  creditHours?: number;
  orderRank?: number;
  semesterAvailability?: string[];
  prerequisites?: Array<{
    _id: string;
    title: string;
    slug: {
      current: string;
    };
  }>;
  prerequisiteNotes?: string[];
  corequisites?: Array<{
    _id: string;
    title: string;
    slug: {
      current: string;
    };
  }>;
  instructors?: Array<{
    _id: string;
    name: string;
  }>;
  syllabus?: {
    asset: {
      _id: string;
      url: string;
    };
  };
  admissionsRequirements?: string[];
  applicationDeadlines?: string[];
  tuition?: string;
  financialAidHighlight?: string;
  scholarshipsAvailable?: boolean;
  intakeSchedule?: string;
  admissionsContact?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  cta?: {
    label?: string;
    url?: string;
  };
  enrollmentCtaMode?: "auto" | "online_portal" | "custom_inquiry";
  outcomes?: string[];
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    shareImage?: SanityImage;
  };
  status?: "active" | "inactive" | "archived";
}

export interface Course {
  id: string;
  slug: string;
  code?: string;
  title: string;
  category: "ched" | "tesda" | "short" | "shs";
  subjectAreas?: string[] | null;
  summary?: string;
  heroImage?: SanityImage;
  duration: string;
  creditHours?: number;
  trainingHours?: string;
  highlights: string[];
  credential?: string;
  scholarshipsAvailable?: boolean;
  tuition?: string;
  deliveryMode?: string;
  badge?: string;
  featured?: boolean;
  careerPaths?: string[];
  targetAudience?: string[];
  outcomes?: string[];
  intakeSchedule?: string;
  majors?: string[];
  level?: string;
  degreeType?: "bachelor" | "master" | "doctorate" | "certificate";
  financialAidHighlight?: string;
  learningOutcomes?: string[];
  curriculumStructure?: Array<{
    term?: string;
    description?: string;
    subjects?: string[];
  }>;
  admissionsRequirements?: string[];
  applicationDeadlines?: string[];
  admissionsContact?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  cta?: {
    label?: string;
    url?: string;
  };
  enrollmentCtaMode?: "auto" | "online_portal" | "custom_inquiry";
}

export interface SanityEvent {
  _id: string;
  _type: "event";
  title: string;
  slug?: string;
  summary?: string;
  eventType?: string;
  startDate: string;
  endDate?: string;
  allDay?: boolean;
  format?: "in-person" | "virtual" | "hybrid";
  location?: {
    building?: string;
    room?: string;
    address?: string;
    mapUrl?: string;
  };
  registration?: {
    isRequired?: boolean;
    url?: string;
    deadline?: string;
    capacity?: number;
  };
  featured?: boolean;
  status?: "draft" | "published" | "cancelled";
}

// Student Portal Page types
export interface LinkObject {
  label: string;
  style: "primary" | "secondary" | "text";
  linkType: "page" | "program" | "external" | "email";
  page?: { _ref: string }; // Reference to page
  program?: { _ref: string }; // Reference to course
  url?: string;
  email?: string;
  openInNewTab?: boolean;
}

export interface SoftwareFeature {
  featureName: string;
  shortDescription?: string;
  icon?: SanityImage;
  screenshot?: SanityImage;
  detailedDescription?: any[]; // Portable Text
  highlight?: boolean;
}

export interface SoftwareFeatureSection {
  _key: string;
  _type: "softwareFeatureSection";
  sectionTitle: string;
  sectionDescription?: string;
  layout: "grid" | "list" | "tabs";
  features: SoftwareFeature[];
}

export interface MediaItem {
  title?: string;
  description?: string;
  image?: SanityImage;
  videoUrl?: string;
  order?: number;
}

export interface SoftwareShowcaseSection {
  _key: string;
  _type: "softwareShowcaseSection";
  showcaseTitle: string;
  showcaseSubtitle?: string;
  showcaseType: "gallery" | "video" | "interactive" | "carousel";
  mediaItems: MediaItem[];
}

export interface TechnicalSpecItem {
  label: string;
  value: string;
  description?: string;
}

export interface TechnicalSpecCategory {
  category: string;
  items: TechnicalSpecItem[];
}

export interface TechnicalSpecsSection {
  _key: string;
  _type: "technicalSpecsSection";
  sectionTitle: string;
  sectionDescription?: string;
  specifications: TechnicalSpecCategory[];
}

export interface StudentTestimonial {
  studentName: string;
  studentProgram?: string;
  testimonial: string;
  studentPhoto?: SanityImage;
  rating?: number;
  highlight?: boolean;
}

export interface StudentTestimonialSection {
  _key: string;
  _type: "studentTestimonialSection";
  sectionTitle: string;
  sectionDescription?: string;
  testimonials: StudentTestimonial[];
}

export interface Resource {
  resourceTitle?: string;
  resourceUrl?: string;
  resourceType?: "documentation" | "tutorial" | "download" | "video";
}

export interface GettingStartedStep {
  stepNumber: number;
  stepTitle: string;
  stepDescription?: string;
  stepImage?: SanityImage;
  resources?: Resource[];
}

export interface GettingStartedSection {
  _key: string;
  _type: "gettingStartedSection";
  sectionTitle: string;
  sectionDescription?: string;
  steps: GettingStartedStep[];
}

export type PortalSection =
  | SoftwareFeatureSection
  | SoftwareShowcaseSection
  | TechnicalSpecsSection
  | StudentTestimonialSection
  | GettingStartedSection;

export interface HeroImage {
  image: SanityImage;
  title?: string;
  description?: string;
  cta?: { label?: string; url?: string };
  order?: number;
  isPrimary?: boolean;
}

export interface HeroSection {
  eyebrow?: string;
  heading: string;
  subheading?: string;
  heroLayout: "single" | "carousel" | "gallery" | "alternating";
  heroImages?: HeroImage[];
  heroImage?: SanityImage; // Primary image for 'single' layout
  backgroundImage?: SanityImage;
  carouselSettings?: {
    autoPlay?: boolean;
    interval?: number;
    showDots?: boolean;
    showArrows?: boolean;
  };
  ctas?: LinkObject[];
}

export interface OverviewSection {
  overviewTitle: string;
  overviewDescription: string;
  keyBenefits?: Array<{ benefit: string; description?: string }>;
}

export interface TargetAudience {
  audienceType: string;
  customAudience?: string;
}

export interface AccessInfo {
  accessMethod?:
    | "free-all"
    | "free-program"
    | "subscription"
    | "purchase"
    | "campus";
  accessLink?: string;
  accessInstructions?: string;
}

export interface SupportInfo {
  supportEmail?: string;
  documentationLink?: string;
  tutorialLink?: string;
  supportHours?: string;
}

export interface StudentPortalPage {
  _id: string;
  _type: "studentPortalPage";
  title: string;
  slug: { current: string };
  softwareName: string;
  hero?: HeroSection;
  softwareVersion?: string;
  softwareCategory?: string;
  overview?: OverviewSection;
  sections?: PortalSection[];
  targetAudience?: TargetAudience[];
  accessInfo?: AccessInfo;
  supportInfo?: SupportInfo;
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    shareImage?: SanityImage;
    noIndex?: boolean;
  };
  lastUpdated?: string;
}
