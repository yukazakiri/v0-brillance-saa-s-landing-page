export type KoakademyOpenCourse = {
  id: number;
  code: string;
  title: string;
  curriculum_kind: string;
  department_code: string | null;
  department_name: string | null;
  tuition_per_unit: number | null;
  lab_per_unit: number | null;
  program_fee: number | null;
  miscellaneous_fee: number;
  duration_years: number | null;
  duration_hours: number | null;
};

export type KoakademyDiscount = {
  id: number;
  name: string;
  percentage: number;
};

export type KoakademyEnrollmentStatus = {
  source: "live" | "fallback";
  online_enrollment_enabled: boolean;
  college_enrollment_enabled: boolean;
  tesda_enrollment_enabled: boolean;
  shs_online_enrollment_enabled: false;
  shs_enrollment_mode: "custom_inquiry";
  portal_maintenance: boolean;
  portal_url: string;
  school_year: string;
  semester: string;
  semester_number: number;
  open_course_codes: string[];
  open_courses: KoakademyOpenCourse[];
  discounts: KoakademyDiscount[];
};

export type KoakademyPublicAnnouncement = {
  id: number;
  title: string;
  content: string;
  type: "info" | "warning" | "danger" | "success" | "maintenance" | "enrollment" | "update" | string;
  priority: "urgent" | "high" | "medium" | "low" | string;
  display_mode: "banner" | "toast" | "modal" | string;
  requires_acknowledgment: boolean;
  link: string | null;
  action_label: string | null;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
};

export type KoakademyPublicEvent = {
  id: number;
  title: string;
  description: string | null;
  type: string | null;
  category: string | null;
  location: string | null;
  start_datetime: string;
  end_datetime: string | null;
  is_all_day: boolean;
  requires_rsvp: boolean;
  max_attendees: number | null;
  available_spots: number | null;
  has_available_spots: boolean;
};
