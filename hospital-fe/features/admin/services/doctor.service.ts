import { DoctorListItem, DoctorDetail, DoctorResponse, DoctorAvailabilityStatus, DoctorCreateInput, DoctorUpdateInput, DoctorGender } from "@/features/admin/types/doctor";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { resolveAvatar } from "@/lib/avatar";


// ── Helper functions ──────────────────────────────────────────────────────────

/** Returns trimmed value or fallback when val is null, undefined, or whitespace-only. */
function normalizeString(val: string | null | undefined, fallback: string): string {
  const trimmed = (val ?? "").trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function mapStatus(status: string): DoctorAvailabilityStatus {
  // ACTIVE = user account is active. Other states (INACTIVE, DELETED, FORGOT_PASS)
  // map to Unavailable. Note: this reflects account status, not clinical availability.
  return status === "ACTIVE" ? "Available" : "Unavailable";
}

function mapToListItem(d: DoctorResponse): DoctorListItem {
  return {
    id: d.doctorId,
    name: normalizeString(d.fullName, "(Unnamed)"),
    avatar: resolveAvatar(d.avatar),
    department: normalizeString(d.departmentName, "Unassigned"),
    specialty: normalizeString(d.specialty, "(No specialty)"),
    status: mapStatus(d.status),
    userStatus: d.status,
    // workingDays / workingHours: DoctorCard renders these two string fields.
    // The API does not expose a schedule, so we surface experienceYears and
    // monthlyTargetHours here without altering DoctorCard.
    workingDays: `Experience: ${d.experienceYears} ${d.experienceYears === 1 ? "year" : "years"}`,
    workingHours: `Quota: ${d.monthlyTargetHours} hrs/month`,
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
  if (val == null) return "(Not updated)";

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
    if (!trimmed) return "(Not updated)";
    const date = new Date(trimmed);
    if (!isNaN(date.getTime())) {
      const d = String(date.getDate()).padStart(2, "0");
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const y = date.getFullYear();
      return `${d}/${m}/${y}`;
    }
    return trimmed;
  }

  return "(Not updated)";
}

function mapGender(gender: string | null | undefined): string {
  if (!gender) return "(Not updated)";
  const upper = gender.trim().toUpperCase();
  if (upper === "MALE") return "Male";
  if (upper === "FEMALE") return "Female";
  if (upper === "OTHER") return "Other";
  return normalizeString(gender, "(Not updated)");
}

function mapToDoctorDetail(d: DoctorResponse): DoctorDetail {
  const fullName = normalizeString(d.fullName, "(Unnamed)");
  const departmentName = normalizeString(d.departmentName, "Unassigned");
  const specialty = normalizeString(d.specialty, "(No specialty)");
  const licenseNumber = normalizeString(d.licenseNumber, "(No license number)");
  const phone = normalizeString(d.phone, "(Not updated)");
  const address = normalizeString(d.address, "(Not updated)");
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
      ? `Dr. ${d.fullName} is a specialist in ${departmentName} (${specialty}). Monthly target: ${d.monthlyTargetHours ?? 0} hrs/month.`
      : "(No bio available)",
    roomNumber: "(Not assigned)",
    phone: phone,
    email: normalizeString(d.email, "(No email)"),
    dateOfBirth: typeof d.dateOfBirth === "string" ? d.dateOfBirth : null,
    dob: formattedDob,
    emergencyContact: "(Not updated)",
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
 * Fetches doctor detail by ID from the backend: GET /api/v1/doctors/{id}.
 * There is no mock/demo fallback: failures are thrown so the UI can show an error state.
 */
export async function getDoctorById(id: string): Promise<DoctorDetail> {
  const trimmedId = id.trim();

  const res = await api.get<ApiResponse<DoctorResponse>>(`/doctors/${trimmedId}`);
  if (!res.data?.data) {
    throw new Error("The server did not return data for this doctor");
  }

  return mapToDoctorDetail(res.data.data);
}


/**
 * Creates a new doctor in the backend database.
 * Submits multipart/form-data with all 12 required fields.
 * Does not create any in-memory fallback record.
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
 * Does not create any in-memory fallback record.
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
    throw new Error("No response data received from server after update.");
  }

  return res.data.data;
}

/**
 * Deactivates an existing doctor in the backend database.
 * Submits DELETE /api/v1/doctors/{doctorId}.
 * Backend performs soft-delete by setting user.status = INACTIVE.
 * Does not create any in-memory fallback record.
 */
export async function deactivateDoctor(doctorId: string): Promise<void> {
  await api.delete<ApiResponse<void>>(`/doctors/${doctorId.trim()}`);
}

/**
 * Activates an existing doctor in the backend database.
 * Submits PATCH /api/v1/doctors/{doctorId}/activate.
 * Backend sets user.status = ACTIVE.
 * Does not create any in-memory fallback record.
 */
export async function activateDoctor(doctorId: string): Promise<void> {
  await api.patch<ApiResponse<void>>(`/doctors/${doctorId.trim()}/activate`);
}



