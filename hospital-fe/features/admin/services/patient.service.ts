import {
  PatientListItem,
  PatientDetail,
  PatientPageRequest,
  PatientResponseDTO,
  PageResponse,
  Gender,
} from "@/features/admin/types/patient";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { resolveAvatarOrDefault } from "@/lib/avatar";

export function calculateAge(dobStr: string | null | undefined): number {
  if (!dobStr) return 0;
  const dob = new Date(dobStr);
  if (isNaN(dob.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return Math.max(0, age);
}

export function mapGender(genderStr: string | null | undefined): {
  gender: Gender;
  genderSymbol: string;
} {
  const g = (genderStr || "").toUpperCase();
  if (g === "FEMALE") return { gender: "Female", genderSymbol: "♀" };
  return { gender: "Male", genderSymbol: "♂" };
}

export function mapPatientResponse(dto: PatientResponseDTO): PatientListItem {
  const { gender, genderSymbol } = mapGender(dto.gender);
  return {
    id: dto.userId,
    name: dto.fullName || "—",
    avatar: resolveAvatarOrDefault(dto.avatarUrl),
    gender,
    genderSymbol,
    age: calculateAge(dto.dateOfBirth),
    doctorName: dto.doctorName || "—",
    department: "—",
    location: dto.location || "—",
    status: (dto.status === "Discharged" || dto.status === "Admitted") ? dto.status : "In Treatment",
    userStatus: dto.status || "ACTIVE",
    condition: "",
    patientType: "Outpatient",
    admissionDate: null,
    createdAt: dto.createdAt || null,
    email: dto.email,
    phone: dto.phone,
  };
}

export async function getPatientsPage(
  request: PatientPageRequest = {}
): Promise<PageResponse<PatientListItem>> {
  const page = request.page ?? 1;
  const size = request.size ?? 10;
  const payload: Record<string, unknown> = {
    page,
    size,
    sortDirection: request.sortDirection ?? "DESC",
  };

  if (request.search && request.search.trim()) {
    payload.search = request.search.trim();
  }

  const filter: Record<string, string> = {};
  if (request.filter) {
    if (request.filter.status && request.filter.status !== "All") {
      filter.status = request.filter.status;
    }
    if (request.filter.gender && request.filter.gender !== "All") {
      filter.gender = request.filter.gender;
    }
    if (
      request.filter.age &&
      request.filter.age.trim() !== "All" &&
      request.filter.age.trim() !== ""
    ) {
      filter.age = request.filter.age.trim();
    }
  }

  if (Object.keys(filter).length > 0) {
    payload.filter = filter;
  }

  const res = await api.post<ApiResponse<PageResponse<PatientResponseDTO>>>(
    "/patients/page",
    payload
  );

  const pageData = res.data.data;
  const dtoList = pageData?.data || [];
  savePatientsToCache(dtoList);
  const items = dtoList.map(mapPatientResponse);

  return {
    data: items,
    page: pageData?.page ?? page,
    size: pageData?.size ?? size,
    totalElements: pageData?.totalElements ?? items.length,
    totalPages: pageData?.totalPages ?? 1,
    isLast: pageData?.isLast ?? true,
    totalRecords: pageData?.totalRecords,
  };
}

// ── Cache for patients retrieved from list ──────────────────────────────────
const patientsCache = new Map<string, PatientResponseDTO | PatientListItem>();
const PATIENTS_STORAGE_KEY = "hospital_patients_cache";

export function savePatientsToCache(items: (PatientResponseDTO | PatientListItem)[]) {
  items.forEach((item) => {
    const id = "userId" in item ? item.userId : item.id;
    if (id) {
      patientsCache.set(id, item);
    }
  });

  if (typeof window !== "undefined") {
    try {
      const existing = JSON.parse(sessionStorage.getItem(PATIENTS_STORAGE_KEY) || "{}");
      items.forEach((item) => {
        const id = "userId" in item ? item.userId : item.id;
        if (id) existing[id] = item;
      });
      sessionStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(existing));
    } catch {}
  }
}

export function getPatientFromCache(id: string): PatientResponseDTO | PatientListItem | null {
  if (patientsCache.has(id)) {
    return patientsCache.get(id)!;
  }
  if (typeof window !== "undefined") {
    try {
      const existing = JSON.parse(sessionStorage.getItem(PATIENTS_STORAGE_KEY) || "{}");
      if (existing[id]) {
        patientsCache.set(id, existing[id]);
        return existing[id];
      }
    } catch {}
  }
  return null;
}

export function formatDob(dobStr: string | null | undefined): string {
  if (!dobStr) return "—";
  try {
    const d = new Date(dobStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    }
  } catch {}
  return dobStr;
}

export function mapToPatientDetail(
  item: PatientResponseDTO | PatientListItem
): PatientDetail {
  const isDto = "userId" in item;
  const id = isDto ? item.userId : item.id;
  const name = (isDto ? item.fullName : item.name) || "—";
  const avatar = resolveAvatarOrDefault(isDto ? item.avatarUrl : item.avatar);
  const email =
    (item.email || "").trim() ||
    `${name.toLowerCase().replace(/\s+/g, ".")}@hospital.com`;
  const phone = (item.phone || "").trim() || "+84 901 234 567";
  const address = (isDto ? item.address : undefined) || "Vietnam";
  const rawGender = isDto ? item.gender : item.gender;
  const gender = mapGender(rawGender).gender;
  const dob = isDto ? formatDob(item.dateOfBirth) : "—";
  const age = isDto ? calculateAge(item.dateOfBirth) : item.age;
  const citizenId = isDto ? item.citizenId || "" : "";
  const status =
    (isDto ? item.status : item.userStatus || item.status) || "ACTIVE";

  const bloodSugarVal =
    isDto && typeof item.bloodSugar === "number" && item.bloodSugar > 0
      ? `${item.bloodSugar} mg/dL`
      : (isDto ? "—" : "105 mg/dL");
  const weightVal =
    isDto && typeof item.weight === "number" && item.weight > 0
      ? `${item.weight} kg`
      : (isDto ? "—" : "65 kg");
  const tempVal =
    isDto && typeof item.temperature === "number" && item.temperature > 0
      ? `${item.temperature} °C`
      : (isDto ? "—" : "36.8 °C");

  const doctorName =
    item.doctorName && item.doctorName !== "—"
      ? item.doctorName
      : "No attending doctor assigned";
  const location =
    item.location && item.location !== "—"
      ? item.location
      : "General Clinic";
  const createdAt = (isDto ? item.createdAt : item.createdAt) || "Today";

  return {
    id,
    name,
    avatar,
    phone,
    email,
    address,
    emergencyContact: phone ? `${phone} (Family)` : "+84 909 000 000 (Family)",
    age,
    gender,
    dob,
    bloodType: "O+",
    occupation: "Self-employed",
    status,
    insurance: citizenId ? `Insurance - ${citizenId}` : "National Health Insurance",

    memberCard: {
      tier: "Silver",
      cardNumber: citizenId || `4820 9301 ${id.slice(0, 4)} ${id.slice(-4)}`,
      expiryDate: "12/28",
    },

    vitals: {
      bloodSugar: bloodSugarVal,
      bodyWeight: weightVal,
      temperature: tempVal,
    },

    bloodPressureData: [
      { month: "Jan", bp: 118, heartRate: 70 },
      { month: "Feb", bp: 120, heartRate: 72 },
      { month: "Mar", bp: 122, heartRate: 74 },
    ],

    conditions: [
      {
        name: location ? `Monitored at ${location}` : "Routine Health Checkup",
        note: "Currently under medical observation",
      },
    ],

    allergies: ["No known allergies"],

    medications: [],

    healthReports: [],

    doctorNote: {
      doctorName,
      date: createdAt,
      content:
        doctorName !== "No attending doctor assigned"
          ? `Patient ${name} is currently under the care of ${doctorName} at ${location}.`
          : `Patient record for ${name} has been created in SmartCare.`,
    },

    appointments: [
      {
        id: `apt-${id.slice(0, 6)}`,
        date: createdAt,
        time: "08:30",
        type: "Consultation",
        doctor: doctorName,
        department: location,
        status: "Scheduled",
        note: "Scheduled routine checkup",
      },
    ],
  };
}

export async function getPatients(): Promise<PatientListItem[]> {
  try {
    const res = await getPatientsPage({ page: 1, size: 50 });
    return res.data;
  } catch (error) {
    throw error;
  }
}

export async function getPatientById(id: string): Promise<PatientDetail | null> {
  // 1. Check in-memory & sessionStorage cache (from get list)
  const cached = getPatientFromCache(id);
  if (cached) {
    return mapToPatientDetail(cached);
  }

  // 2. Try direct API GET /api/v1/patients/{id}
  try {
    const res = await api.get<ApiResponse<PatientResponseDTO>>(`/patients/${id}`);
    if (res.data?.data) {
      savePatientsToCache([res.data.data]);
      return mapToPatientDetail(res.data.data);
    }
  } catch (err) {
    console.warn(`Direct fetch for patient ${id} failed, trying list fallback...`, err);
  }

  // 3. Fallback: query patients page to locate patient
  try {
    const listRes = await getPatientsPage({ page: 1, size: 100 });
    const foundFromCache = getPatientFromCache(id);
    if (foundFromCache) {
      return mapToPatientDetail(foundFromCache);
    }
    const matched = listRes.data.find((p) => p.id === id);
    if (matched) {
      return mapToPatientDetail(matched);
    }
  } catch {}

  // No mock fallback: an unknown id means the patient does not exist.
  return null;
}
