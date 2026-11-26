import {
  DoctorAvailabilityStatus,
  DoctorDetail,
  DoctorGender,
  DoctorListItem,
  DoctorResponse,
} from "@/features/department-manager/types/doctor";

import { resolveAvatar } from "@/lib/avatar";

/** Returns trimmed value or fallback when val is null, undefined, or whitespace-only. */
export function normalizeString(val: string | null | undefined, fallback: string): string {
  const trimmed = (val ?? "").trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

export function mapStatus(status: string): DoctorAvailabilityStatus {
  return status === "ACTIVE" ? "Available" : "Unavailable";
}

export function formatDateOfBirth(val: unknown): string {
  if (val == null) return "(Not updated)";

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

export function mapGender(gender: string | null | undefined): string {
  if (!gender) return "(Not updated)";
  const upper = gender.trim().toUpperCase();
  if (upper === "MALE") return "Male";
  if (upper === "FEMALE") return "Female";
  if (upper === "OTHER") return "Other";
  return normalizeString(gender, "(Not updated)");
}

export function mapToListItem(d: DoctorResponse): DoctorListItem {
  return {
    id: d.doctorId,
    name: normalizeString(d.fullName, "(No name)"),
    avatar: resolveAvatar(d.avatar),
    department: normalizeString(d.departmentName, "Unassigned department"),
    specialty: normalizeString(d.specialty, "(No specialty)"),
    status: mapStatus(d.status),
    userStatus: d.status,
    workingDays: `Experience: ${d.experienceYears ?? 0} years`,
    workingHours: `Target: ${d.monthlyTargetHours ?? 0} hours/month`,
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
  const fullName = normalizeString(d.fullName, "(No name)");
  const departmentName = normalizeString(d.departmentName, "Unassigned department");
  const specialty = normalizeString(d.specialty, "(No specialty)");
  const licenseNumber = normalizeString(d.licenseNumber, "(No license number)");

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
      ? `Dr. ${d.fullName} is a specialist in the ${departmentName} department, specializing in ${specialty}. Target workload: ${d.monthlyTargetHours ?? 0} hours/month.`
      : "(No biography available)",
    roomNumber: "(No room assigned)",
    phone: normalizeString(d.phone, "(Not updated)"),
    email: normalizeString(d.email, "(No email)"),
    dateOfBirth: typeof d.dateOfBirth === "string" ? d.dateOfBirth : null,
    dob: formatDateOfBirth(d.dateOfBirth),
    emergencyContact: "(Not updated)",
    address: normalizeString(d.address, "(Not updated)"),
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
