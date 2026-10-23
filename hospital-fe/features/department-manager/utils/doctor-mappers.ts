import {
  DoctorAvailabilityStatus,
  DoctorDetail,
  DoctorGender,
  DoctorListItem,
  DoctorResponse,
} from "@/features/department-manager/types/doctor";

const UPLOAD_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1"
).replace(/\/api\/v1\/?$/, "");

const ALLOWED_HTTPS_HOSTS = new Set(["images.unsplash.com"]);

/** Returns trimmed value or fallback when val is null, undefined, or whitespace-only. */
export function normalizeString(val: string | null | undefined, fallback: string): string {
  const trimmed = (val ?? "").trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

/**
 * Resolves the avatar to a URL that satisfies next.config.ts remotePatterns,
 * or returns "" so that the card falls back to initials.
 */
export function resolveAvatar(avatar: string | null | undefined): string {
  if (!avatar || avatar.trim() === "") return "";

  if (avatar.startsWith("/")) {
    if (!avatar.startsWith("/uploads/")) return "";
    return `${UPLOAD_BASE_URL}${avatar}`;
  }

  let url: URL;
  try {
    url = new URL(avatar);
  } catch {
    return "";
  }

  if (url.username || url.password) return "";

  if (
    url.protocol === "http:" &&
    url.hostname === "localhost" &&
    url.port === "8080" &&
    url.pathname.startsWith("/uploads/")
  ) return avatar;

  if (
    url.protocol === "https:" &&
    !url.port &&
    ALLOWED_HTTPS_HOSTS.has(url.hostname)
  ) return avatar;

  return "";
}

export function mapStatus(status: string): DoctorAvailabilityStatus {
  return status === "ACTIVE" ? "Available" : "Unavailable";
}

export function formatDateOfBirth(val: unknown): string {
  if (val == null) return "(ChÆ°a cáº­p nháº­t)";

  if (Array.isArray(val) && val.length >= 3) {
    const [year, month, day] = val;
    const d = String(day).padStart(2, "0");
    const m = String(month).padStart(2, "0");
    return `${d}/${m}/${year}`;
  }

  if (typeof val === "number") {
    const date = new Date(val);
    if (!isNaN(date.getTime())) {
      const d = String(date.getDate()).padStart(2, "0");
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const y = date.getFullYear();
      return `${d}/${m}/${y}`;
    }
  }

  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return "(ChÆ°a cáº­p nháº­t)";
    const date = new Date(trimmed);
    if (!isNaN(date.getTime())) {
      const d = String(date.getDate()).padStart(2, "0");
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const y = date.getFullYear();
      return `${d}/${m}/${y}`;
    }
    return trimmed;
  }

  return "(ChÆ°a cáº­p nháº­t)";
}

export function mapGender(gender: string | null | undefined): string {
  if (!gender) return "(ChÆ°a cáº­p nháº­t)";
  const upper = gender.trim().toUpperCase();
  if (upper === "MALE") return "Nam";
  if (upper === "FEMALE") return "Ná»¯";
  if (upper === "OTHER") return "KhÃ¡c";
  return normalizeString(gender, "(ChÆ°a cáº­p nháº­t)");
}

export function mapToListItem(d: DoctorResponse): DoctorListItem {
  return {
    id: d.doctorId,
    name: normalizeString(d.fullName, "(ChÆ°a cÃ³ tÃªn)"),
    avatar: resolveAvatar(d.avatar),
    department: normalizeString(d.departmentName, "ChÆ°a phÃ¢n khoa"),
    specialty: normalizeString(d.specialty, "(ChÆ°a cÃ³ chuyÃªn khoa)"),
    status: mapStatus(d.status),
    userStatus: d.status,
    workingDays: `Kinh nghiá»‡m: ${d.experienceYears ?? 0} nÄƒm`,
    workingHours: `Äá»‹nh má»©c: ${d.monthlyTargetHours ?? 0} giá»/thÃ¡ng`,
    experienceYears: d.experienceYears,
    monthlyTargetHours: d.monthlyTargetHours,
  };
}

/**
 * Maps the API payload onto the detail view model. Fields without a backend
 * source (schedule, patients, feedback, performance) are left empty on purpose:
 * the UI renders an empty state instead of fabricated data.
 */
export function mapToDoctorDetail(d: DoctorResponse): DoctorDetail {
  const fullName = normalizeString(d.fullName, "(ChÆ°a cÃ³ tÃªn)");
  const departmentName = normalizeString(d.departmentName, "ChÆ°a phÃ¢n khoa");
  const specialty = normalizeString(d.specialty, "(ChÆ°a cÃ³ chuyÃªn khoa)");
  const licenseNumber = normalizeString(d.licenseNumber, "(ChÆ°a cÃ³ sá»‘ CCHN)");

  return {
    id: d.doctorId,
    doctorId: d.doctorId,
    name: fullName,
    fullName,
    avatar: resolveAvatar(d.avatar),
    department: departmentName,
    departmentName,
    departmentId: d.departmentId,
    specialty,
    licenseNumber,
    experienceYears: d.experienceYears ?? 0,
    monthlyTargetHours: d.monthlyTargetHours ?? 0,
    status: mapStatus(d.status),
    userStatus: d.status,
    gender: mapGender(d.gender),
    rawGender: (d.gender as DoctorGender) || null,
    bio: d.fullName
      ? `BÃ¡c sÄ© ${d.fullName} lÃ  chuyÃªn gia thuá»™c khoa ${departmentName}, chuyÃªn mÃ´n ${specialty}. Äá»‹nh má»©c cÃ´ng tÃ¡c: ${d.monthlyTargetHours ?? 0} giá»/thÃ¡ng.`
      : "(ChÆ°a cÃ³ thÃ´ng tin giá»›i thiá»‡u)",
    roomNumber: "(ChÆ°a xáº¿p phÃ²ng)",
    phone: normalizeString(d.phone, "(ChÆ°a cáº­p nháº­t)"),
    email: normalizeString(d.email, "(ChÆ°a cÃ³ email)"),
    dateOfBirth: typeof d.dateOfBirth === "string" ? d.dateOfBirth : null,
    dob: formatDateOfBirth(d.dateOfBirth),
    emergencyContact: "(ChÆ°a cáº­p nháº­t)",
    address: normalizeString(d.address, "(ChÆ°a cáº­p nháº­t)"),
    performance: {
      satisfactionRate: 0,
      changeRate: "0%",
      satisfiedPatientsCount: 0,
    },
    stats: {
      totalAppointments: 0,
      appointmentsChange: "0%",
      totalPatients: 0,
      patientsChange: "0%",
    },
    todaySchedule: [],
    patientOverviewChart: [],
    assignedPatients: [],
    feedback: [],
  };
}
