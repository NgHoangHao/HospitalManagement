import { mockPatientsList, mockPatientDetails } from "@/features/admin/data/mock/patients";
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

export const DEFAULT_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Ccircle cx='64' cy='64' r='64' fill='%23E2E8F0'/%3E%3Ccircle cx='64' cy='52' r='24' fill='%2394A3B8'/%3E%3Cpath d='M24 108c0-22.091 17.909-40 40-40s40 17.909 40 40z' fill='%2394A3B8'/%3E%3C/svg%3E";

export function resolveAvatar(avatarUrl: string | null | undefined): string {
  if (!avatarUrl || avatarUrl.trim() === "") {
    return DEFAULT_AVATAR;
  }
  if (avatarUrl.startsWith("/uploads/")) {
    return `http://localhost:8080${avatarUrl}`;
  }
  return avatarUrl;
}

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
    avatar: resolveAvatar(dto.avatarUrl),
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
  const avatar = resolveAvatar(isDto ? item.avatarUrl : item.avatar);
  const email =
    (item.email || "").trim() ||
    `${name.toLowerCase().replace(/\s+/g, ".")}@hospital.com`;
  const phone = (item.phone || "").trim() || "+84 901 234 567";
  const address = (isDto ? item.address : undefined) || "Việt Nam";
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
      : "Chưa có bác sĩ điều trị";
  const location =
    item.location && item.location !== "—"
      ? item.location
      : "Phòng khám Đa khoa";
  const createdAt = (isDto ? item.createdAt : item.createdAt) || "Hôm nay";

  return {
    id,
    name,
    avatar,
    phone,
    email,
    address,
    emergencyContact: phone ? `${phone} (Gia đình)` : "+84 909 000 000 (Gia đình)",
    age,
    gender,
    dob,
    bloodType: "O+",
    occupation: "Kinh doanh tự do",
    status,
    insurance: citizenId ? `BHYT - ${citizenId}` : "BHYT Toàn dân",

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
        name: location ? `Theo dõi tại ${location}` : "Khám sức khỏe định kỳ",
        note: "Đang được theo dõi sức khỏe",
      },
    ],

    allergies: ["Không có ghi nhận dị ứng"],

    medications: [],

    healthReports: [],

    doctorNote: {
      doctorName,
      date: createdAt,
      content:
        doctorName !== "Chưa có bác sĩ điều trị"
          ? `Bệnh nhân ${name} đang được quản lý và theo dõi sức khỏe bởi ${doctorName} tại ${location}.`
          : `Hồ sơ bệnh nhân ${name} đã được tạo thành công trên hệ thống MedLink.`,
    },

    appointments: [
      {
        id: `apt-${id.slice(0, 6)}`,
        date: createdAt,
        time: "08:30",
        type: "Khám bệnh",
        doctor: doctorName,
        department: location,
        status: "Scheduled",
        note: "Khám định kỳ theo lịch hẹn",
      },
    ],
  };
}

export async function getPatients(): Promise<PatientListItem[]> {
  try {
    const res = await getPatientsPage({ page: 1, size: 50 });
    return res.data;
  } catch (error) {
    console.error("Failed to load patients via API, using fallback:", error);
    return Promise.resolve(mockPatientsList);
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

  // 4. Fallback to mock data if id exists in mock
  const detail = mockPatientDetails[id];
  if (detail) {
    return Promise.resolve(detail);
  }
  const listItem = mockPatientsList.find((p) => p.id === id);
  if (listItem) {
    return Promise.resolve(mapToPatientDetail(listItem));
  }

  return null;
}
