import { DoctorListItem, DoctorDetail, DoctorResponse, DoctorAvailabilityStatus, DoctorCreateInput, DoctorUpdateInput, DoctorGender } from "@/features/admin/types/doctor";
import { MOCK_DOCTORS, MOCK_DOCTOR_DETAILS } from "@/features/admin/data/mock/doctors";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";

// In-memory store — still used by getDoctorById() (line 21) and addDoctor() (lines 103, 108)
let doctorsStore: DoctorListItem[] = [...MOCK_DOCTORS];

// ── Helper functions ──────────────────────────────────────────────────────────

/** Returns trimmed value or fallback when val is null, undefined, or whitespace-only. */
function normalizeString(val: string | null | undefined, fallback: string): string {
  const trimmed = (val ?? "").trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

/**
 * Resolves an avatar value to a URL that is allowed by next.config.ts remotePatterns,
 * or returns "" so that DoctorCard falls back to initials.
 *
 * Allowed patterns (from next.config.ts):
 *   http://localhost:8080/uploads/**
 *   https://images.unsplash.com  (any path, standard port 443 only)
 *
 * Relative paths are accepted only when they start with /uploads/.
 * Absolute URLs with credentials, wrong hostname, wrong port, or paths
 * outside /uploads/ are rejected.
 */
const ALLOWED_HTTPS_HOSTS = new Set(["images.unsplash.com"]);

function resolveAvatar(avatar: string | null | undefined): string {
  if (!avatar || avatar.trim() === "") return "";

  // Relative path: only /uploads/... is within the configured remotePattern
  if (avatar.startsWith("/")) {
    if (!avatar.startsWith("/uploads/")) return "";
    return `http://localhost:8080${avatar}`;
  }

  // Absolute URL — parse and validate against remotePatterns
  let url: URL;
  try {
    url = new URL(avatar);
  } catch {
    return ""; // Unparseable string
  }

  // Reject URLs carrying credentials
  if (url.username || url.password) return "";

  // http://localhost:8080/uploads/**
  if (
    url.protocol === "http:" &&
    url.hostname === "localhost" &&
    url.port === "8080" &&
    url.pathname.startsWith("/uploads/")
  ) return avatar;

  // https://images.unsplash.com (no custom port; any pathname is allowed)
  if (
    url.protocol === "https:" &&
    !url.port &&
    ALLOWED_HTTPS_HOSTS.has(url.hostname)
  ) return avatar;

  return ""; // All other cases → initials fallback in DoctorCard
}

function mapStatus(status: string): DoctorAvailabilityStatus {
  // ACTIVE = user account is active. Other states (INACTIVE, DELETED, FORGOT_PASS)
  // map to Unavailable. Note: this reflects account status, not clinical availability.
  return status === "ACTIVE" ? "Available" : "Unavailable";
}

function mapToListItem(d: DoctorResponse): DoctorListItem {
  return {
    id: d.doctorId,
    name: normalizeString(d.fullName, "(Chưa có tên)"),
    avatar: resolveAvatar(d.avatar),
    department: normalizeString(d.departmentName, "Chưa phân khoa"),
    specialty: normalizeString(d.specialty, "(Chưa có chuyên khoa)"),
    status: mapStatus(d.status),
    userStatus: d.status,
    // workingDays / workingHours: DoctorCard renders these two string fields.
    // The API does not expose a schedule, so we surface experienceYears and
    // monthlyTargetHours here without altering DoctorCard.
    workingDays: `Kinh nghiệm: ${d.experienceYears} năm`,
    workingHours: `Định mức: ${d.monthlyTargetHours} giờ/tháng`,
    experienceYears: d.experienceYears,
    monthlyTargetHours: d.monthlyTargetHours,
  };
}

// ── Public API ────────────────────────────────────────────────────────────────

/** Fetches the live doctor list from GET /api/v1/doctors (baseURL already includes /api/v1). */
export async function getDoctors(): Promise<DoctorListItem[]> {
  const res = await api.get<ApiResponse<DoctorResponse[]>>("/doctors");
  const list: DoctorResponse[] = res.data.data ?? [];
  return list.map(mapToListItem);
}

/**
 * Safely parses and formats dateOfBirth coming from Jackson serialization.
 * Handles ISO string, Array [year, month, day], timestamp number, or custom string.
 */
function formatDateOfBirth(val: unknown): string {
  if (val == null) return "(Chưa cập nhật)";

  // Array representation from Jackson: [year, month, day, ...]
  if (Array.isArray(val) && val.length >= 3) {
    const [year, month, day] = val;
    const d = String(day).padStart(2, "0");
    const m = String(month).padStart(2, "0");
    return `${d}/${m}/${year}`;
  }

  // Timestamp number
  if (typeof val === "number") {
    const date = new Date(val);
    if (!isNaN(date.getTime())) {
      const d = String(date.getDate()).padStart(2, "0");
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const y = date.getFullYear();
      return `${d}/${m}/${y}`;
    }
  }

  // String (ISO 8601 or standard date format)
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return "(Chưa cập nhật)";
    const date = new Date(trimmed);
    if (!isNaN(date.getTime())) {
      const d = String(date.getDate()).padStart(2, "0");
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const y = date.getFullYear();
      return `${d}/${m}/${y}`;
    }
    return trimmed;
  }

  return "(Chưa cập nhật)";
}

function mapGender(gender: string | null | undefined): string {
  if (!gender) return "(Chưa cập nhật)";
  const upper = gender.trim().toUpperCase();
  if (upper === "MALE") return "Nam";
  if (upper === "FEMALE") return "Nữ";
  if (upper === "OTHER") return "Khác";
  return normalizeString(gender, "(Chưa cập nhật)");
}

function mapToDoctorDetail(d: DoctorResponse): DoctorDetail {
  const fullName = normalizeString(d.fullName, "(Chưa có tên)");
  const departmentName = normalizeString(d.departmentName, "Chưa phân khoa");
  const specialty = normalizeString(d.specialty, "(Chưa có chuyên khoa)");
  const licenseNumber = normalizeString(d.licenseNumber, "(Chưa có số CCHN)");
  const phone = normalizeString(d.phone, "(Chưa cập nhật)");
  const address = normalizeString(d.address, "(Chưa cập nhật)");
  const formattedDob = formatDateOfBirth(d.dateOfBirth);

  return {
    id: d.doctorId,
    doctorId: d.doctorId,
    name: fullName,
    fullName: fullName,
    avatar: resolveAvatar(d.avatar),
    department: departmentName,
    departmentName: departmentName,
    departmentId: d.departmentId,
    specialty: specialty,
    licenseNumber: licenseNumber,
    experienceYears: d.experienceYears ?? 0,
    monthlyTargetHours: d.monthlyTargetHours ?? 0,
    status: mapStatus(d.status),
    userStatus: d.status,
    gender: mapGender(d.gender),
    rawGender: (d.gender as DoctorGender) || null,
    bio: d.fullName
      ? `Bác sĩ ${d.fullName} là chuyên gia thuộc khoa ${departmentName}, chuyên môn ${specialty}. Định mức công tác: ${d.monthlyTargetHours ?? 0} giờ/tháng.`
      : "(Chưa có thông tin giới thiệu)",
    roomNumber: "(Chưa xếp phòng)",
    phone: phone,
    email: normalizeString(d.email, "(Chưa có email)"),
    dateOfBirth: typeof d.dateOfBirth === "string" ? d.dateOfBirth : null,
    dob: formattedDob,
    emergencyContact: "(Chưa cập nhật)",
    address: address,
    performance: {
      satisfactionRate: 100,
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

/**
 * Fetches doctor detail by ID.
 * - If ID matches an explicitly defined demo mock (DR-1021 ... DR-1032), returns the demo mock.
 * - Otherwise calls live backend API: GET /api/v1/doctors/{id}.
 * - DOES NOT fallback to mock upon API failure; errors are thrown to be handled by the UI.
 */
export async function getDoctorById(id: string): Promise<DoctorDetail> {
  const trimmedId = id.trim();

  // Explicit demo mechanism: only when ID is in the predefined mock dataset
  if (MOCK_DOCTOR_DETAILS[trimmedId]) {
    return { ...MOCK_DOCTOR_DETAILS[trimmedId] };
  }

  const res = await api.get<ApiResponse<DoctorResponse>>(`/doctors/${trimmedId}`);
  if (!res.data?.data) {
    throw new Error("Không có dữ liệu bác sĩ trong phản hồi từ máy chủ");
  }

  return mapToDoctorDetail(res.data.data);
}

export async function addDoctor(doctor: Omit<DoctorListItem, "id">): Promise<DoctorListItem> {
  await new Promise((resolve) => setTimeout(resolve, 150));
  const newId = `DR-${1021 + doctorsStore.length}`;
  const newDoctor: DoctorListItem = {
    ...doctor,
    id: newId,
  };
  doctorsStore = [newDoctor, ...doctorsStore];
  return newDoctor;
}

/**
 * Creates a new doctor in the backend database.
 * Submits multipart/form-data with all 12 required fields.
 * Does not create mock records or alter doctorsStore.
 */
export async function createDoctor(input: DoctorCreateInput): Promise<void> {
  const formData = new FormData();
  formData.append("fullName", input.fullName.trim());
  formData.append("email", input.email.trim());
  formData.append("phone", input.phone.trim());

  // ISO 8601 date-time format for Spring Boot @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
  const formattedDob = input.dateOfBirth.includes("T")
    ? input.dateOfBirth
    : `${input.dateOfBirth}T00:00:00`;
  formData.append("dateOfBirth", formattedDob);

  formData.append("gender", input.gender);
  formData.append("address", input.address.trim());
  formData.append("specialty", input.specialty.trim());
  formData.append("licenseNumber", input.licenseNumber.trim());
  formData.append("experienceYears", String(input.experienceYears));
  formData.append("monthlyTargetHours", String(input.monthlyTargetHours));
  formData.append("departmentId", input.departmentId.trim());
  formData.append("avatar", input.avatar);

  await api.post<ApiResponse<void>>("/doctors", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

/**
 * Updates an existing doctor in the backend database.
 * Submits multipart/form-data via PUT /api/v1/doctors/{doctorId}.
 * Does not alter doctorsStore or create mock records.
 */
export async function updateDoctor(doctorId: string, input: DoctorUpdateInput): Promise<DoctorResponse> {
  const formData = new FormData();
  formData.append("fullName", input.fullName.trim());
  formData.append("phone", input.phone.trim());

  // ISO 8601 date-time format for Spring Boot @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
  const formattedDob = input.dateOfBirth.includes("T")
    ? input.dateOfBirth
    : `${input.dateOfBirth}T00:00:00`;
  formData.append("dateOfBirth", formattedDob);

  formData.append("gender", input.gender);
  formData.append("address", input.address.trim());
  formData.append("specialty", input.specialty.trim());
  formData.append("licenseNumber", input.licenseNumber.trim());
  formData.append("experienceYears", String(input.experienceYears));
  formData.append("monthlyTargetHours", String(input.monthlyTargetHours));
  formData.append("departmentId", input.departmentId.trim());

  // Optional avatar: only attach if user uploaded a new File
  if (input.avatar instanceof File) {
    formData.append("avatar", input.avatar);
  }

  const res = await api.put<ApiResponse<DoctorResponse>>(`/doctors/${doctorId.trim()}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  if (!res.data?.data) {
    throw new Error("Không nhận được dữ liệu phản hồi từ máy chủ sau khi cập nhật");
  }

  return res.data.data;
}

/**
 * Deactivates an existing doctor in the backend database.
 * Submits DELETE /api/v1/doctors/{doctorId}.
 * Backend performs soft-delete by setting user.status = INACTIVE.
 * Does not alter doctorsStore or create fake records.
 */
export async function deactivateDoctor(doctorId: string): Promise<void> {
  await api.delete<ApiResponse<void>>(`/doctors/${doctorId.trim()}`);
}

/**
 * Activates an existing doctor in the backend database.
 * Submits PATCH /api/v1/doctors/{doctorId}/activate.
 * Backend sets user.status = ACTIVE.
 * Does not alter doctorsStore or create fake records.
 */
export async function activateDoctor(doctorId: string): Promise<void> {
  await api.patch<ApiResponse<void>>(`/doctors/${doctorId.trim()}/activate`);
}



