import {
  Department,
  Doctor,
  MedicalService,
  TimeSlot,
  Appointment,
  BookingFormState,
  QueueTicket,
  Invoice,
  MedicalRecord,
  ChatConversation,
  ChatMessage,
  NotificationItem,
  PatientProfile,
} from "../types";
import {
  mockPatientProfile,
  mockDepartments,
  mockServices,
  mockDoctors,
  mockTimeSlots,
  mockActiveQueueTicket,
  mockInvoices,
  mockConversations,
  mockChatMessages,
  mockNotifications,
} from "../data/mockData";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { resolveImageUrl } from "../booking/utils";
import {
  MedicalRecordStatus,
  TestResultItemFlag,
  TestStatus,
} from "@/features/medical-record/types";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const DEFAULT_DOCTOR_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Ccircle cx='64' cy='64' r='64' fill='%23CCFBF1'/%3E%3Ccircle cx='64' cy='52' r='24' fill='%230D9488'/%3E%3Cpath d='M24 108c0-22.091 17.909-40 40-40s40 17.909 40 40z' fill='%230D9488'/%3E%3C/svg%3E";

export interface AppointmentResponseDTO {
  appointmentId: string;
  appointmentCode: string | null;
  doctorName: string | null;
  specialty: string | null;
  doctorAvatar: string | null;
  departmentName: string | null;
  roomName: string | null;
  roomNumber: string | null;
  floor: string | null;
  queueNumber: string | number | null;
  status: "AVAILABLE" | "LOCKED" | "BOOKED" | "COMPLETED" | "CLOSED" | string;
  patientConfirmedAt: string | null;
  confirmedBy: string | null;
  reason: string | null;
  timeSlot: string | null;
  startTime: string | null;
  endTime: string | null;
  date: string | null;
}

export interface AppointmentDetailResponseDTO {
  appointmentId: string;
  appointmentCode: string | null;
  doctorName: string | null;
  doctorTitle: string | null;
  specialty: string | null;
  doctorAvatar: string | null;
  departmentName: string | null;
  roomName: string | null;
  roomNumber: string | null;
  floor: string | null;
  queueNumber: string | number | null;
  status: "AVAILABLE" | "LOCKED" | "BOOKED" | "COMPLETED" | "CLOSED" | string;
  patientConfirmedAt: string | null;
  confirmedBy: string | null;
  consultationFee: number | null;
  reason: string | null;
  timeSlot: string | null;
  startTime: string | null;
  endTime: string | null;
  date: string | null;
}

export interface PatientPaymentDTO {
  paymentId: string;
  paymentMethod: string;
  transactionId: string | null;
  isSuccess?: boolean;
  success?: boolean;
  createdAt: string | null;
}

export interface PatientInvoiceDetailDTO {
  invoiceDetailId: string;
  serviceId: string | null;
  serviceName: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  createdAt: string | null;
}

export interface PatientInvoiceDTO {
  invoiceId: string;
  invoiceCode: string | null;
  patientId: string | null;
  appointmentId: string | null;
  preferredPaymentMethod: "CASH" | "BANK_TRANSFER" | null;
  totalAmount: number;
  discountAmount: number;
  vat: number;
  grandTotal: number;
  status:
    | "PENDING"
    | "AWAITING_CASH"
    | "PAID"
    | "PARTIAL"
    | "REFUNDED"
    | "CANCELLED"
    | "FAILED"
    | string;
  createdAt: string | null;
  updatedAt: string | null;
  payments: PatientPaymentDTO[];
  details: PatientInvoiceDetailDTO[];
}

export interface PatientRecordDTO {
  recordId: string;
  recordCode: string | null;
  doctorName: string | null;
  departmentName: string | null;
  appointmentId: string | null;
  visitDate: string | null;
  symptoms: string | null;
  clinicalFindings: string | null;
  diagnosis: string | null;
  treatmentPlan: string | null;
  treatment: string | null;
  notes: string | null;
  status: MedicalRecordStatus;
}

export interface ResultItemDTO {
  itemId: string;
  name: string;
  value: string | null;
  unit: string | null;
  referenceRange: string | null;
  flag: TestResultItemFlag | null;
  displayOrder: number | null;
}

export interface ResultResponseDTO {
  testResultId: string;
  medicalRecordId: string;
  recordCode: string | null;
  testType: string | null;
  testName: string;
  testDate: string | null;
  unit: string | null;
  normalRange: string | null;
  interpretation: string | null;
  testResultUrl: string | null;
  result: string | null;
  status: TestStatus;
  items: ResultItemDTO[];
}

export interface PrescriptionDetailDTO {
  prescriptionDetailId: string;
  medicineName: string;
  quantity: number | null;
  instruction: string | null;
}

export interface PrescriptionResponseDTO {
  prescriptionId: string;
  medicalId: string;
  medicineName?: string | null;
  quantity?: number | null;
  instruction?: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  prescriptionDetail?: PrescriptionDetailDTO[];
}

export interface PageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  isLast: boolean;
  totalRecords?: number;
}

export interface PageRequestParams {
  page?: number;
  size?: number;
  search?: string;
  sortDirection?: "ASC" | "DESC";
  filter?: Record<string, string>;
}

export type AppointmentPageRequest = PageRequestParams;
export type InvoicePageRequest = PageRequestParams;
export type MedicalRecordPageRequest = PageRequestParams;

function formatFloor(floor: string | null | undefined): string {
  if (!floor || !String(floor).trim()) return "";
  const f = String(floor).trim();
  return /^floor/i.test(f) ? f : `Floor ${f}`;
}

function mapAppointmentDto(
  dto: AppointmentResponseDTO | AppointmentDetailResponseDTO
): Appointment {
  const isCompleted = dto.status === "COMPLETED";
  const doctorTitle =
    "doctorTitle" in dto && dto.doctorTitle ? dto.doctorTitle : "";
  const consultationFee =
    "consultationFee" in dto && typeof dto.consultationFee === "number"
      ? dto.consultationFee
      : 0;

  let timeSlot = dto.timeSlot || "";
  if (!timeSlot && dto.startTime && dto.endTime) {
    const start = dto.startTime.includes("T")
      ? dto.startTime.split("T")[1].slice(0, 5)
      : dto.startTime.slice(0, 5);
    const end = dto.endTime.includes("T")
      ? dto.endTime.split("T")[1].slice(0, 5)
      : dto.endTime.slice(0, 5);
    timeSlot = `${start} - ${end}`;
  }

  return {
    id: dto.appointmentId,
    code:
      dto.appointmentCode ||
      (dto.appointmentId
        ? `APT-${dto.appointmentId.slice(0, 8).toUpperCase()}`
        : "—"),
    patientId: "",
    patientName: "",
    patientPhone: "",
    doctorId: "",
    doctorName: dto.doctorName || "—",
    doctorTitle,
    doctorAvatar: resolveImageUrl(dto.doctorAvatar) || DEFAULT_DOCTOR_AVATAR,
    departmentId: "",
    departmentName: dto.departmentName || "—",
    serviceId: "",
    serviceName: dto.specialty || "General Consultation",
    date: dto.date || (dto.startTime ? dto.startTime.slice(0, 10) : "—"),
    timeSlot: timeSlot || "—",
    roomNumber: dto.roomNumber || dto.roomName || "—",
    floor: formatFloor(dto.floor),
    consultationFee,
    status: isCompleted ? "COMPLETED" : "UPCOMING",
    initialPaymentStatus: "PAID",
    queueTicketNumber:
      dto.queueNumber !== null && dto.queueNumber !== undefined
        ? String(dto.queueNumber)
        : undefined,
    notes: dto.reason || undefined,
    createdAt: "",
  };
}

function mapInvoiceDtoToLegacy(dto: PatientInvoiceDTO): Invoice {
  const status =
    dto.status === "PAID"
      ? "PAID"
      : dto.status === "CANCELLED"
      ? "CANCELLED"
      : "PENDING";

  return {
    id: dto.invoiceId,
    code:
      dto.invoiceCode ||
      `INV-${dto.invoiceId.slice(0, 8).toUpperCase()}`,
    appointmentId: "",
    patientId: dto.patientId || "",
    patientName: "",
    type: "FINAL",
    title: `Medical Invoice ${dto.invoiceCode || ""}`.trim(),
    totalAmount: Number(dto.grandTotal ?? dto.totalAmount ?? 0),
    status,
    createdAt: dto.createdAt || "",
    items: (dto.details || []).map((d) => ({
      id: d.invoiceDetailId,
      name: d.serviceName || "Medical Service",
      category: "TREATMENT" as const,
      quantity: d.quantity ?? 1,
      unitPrice: Number(d.unitPrice ?? 0),
      totalPrice: Number(d.lineTotal ?? d.unitPrice ?? 0),
    })),
  };
}

const STORAGE_KEYS = {
  PROFILE: "patient_mock_profile",
  QUEUE: "patient_mock_queue",
  INVOICES: "patient_mock_invoices",
  CHATS: "patient_mock_chats",
  NOTIFICATIONS: "patient_mock_notifications",
};

const getFromStorage = <T>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
};

const saveToStorage = <T>(key: string, data: T): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error("Storage error:", e);
  }
};

export const patientService = {
  async getProfile(): Promise<PatientProfile> {
    await delay(150);
    return getFromStorage(STORAGE_KEYS.PROFILE, mockPatientProfile);
  },

  async updateProfile(data: Partial<PatientProfile>): Promise<PatientProfile> {
    await delay(200);
    const current = getFromStorage(STORAGE_KEYS.PROFILE, mockPatientProfile);
    const updated = { ...current, ...data };
    saveToStorage(STORAGE_KEYS.PROFILE, updated);
    return updated;
  },

  async getDepartments(): Promise<Department[]> {
    await delay(100);
    return mockDepartments;
  },

  async getServices(departmentId?: string): Promise<MedicalService[]> {
    await delay(100);
    if (!departmentId) return mockServices;
    return mockServices.filter((s) => s.departmentId === departmentId);
  },

  async getDoctors(departmentId?: string): Promise<Doctor[]> {
    await delay(150);
    if (!departmentId) return mockDoctors;
    return mockDoctors.filter((d) => d.departmentId === departmentId);
  },

  async getDoctorById(doctorId: string): Promise<Doctor | undefined> {
    await delay(100);
    return mockDoctors.find((d) => d.id === doctorId);
  },

  async getTimeSlots(doctorId: string, date: string): Promise<TimeSlot[]> {
    void doctorId;
    void date;
    await delay(150);
    return mockTimeSlots;
  },

  async getAppointmentsPage(
    request: AppointmentPageRequest = {}
  ): Promise<PageResponse<Appointment>> {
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

    if (request.filter && Object.keys(request.filter).length > 0) {
      payload.filter = request.filter;
    }

    const res = await api.post<
      ApiResponse<PageResponse<AppointmentResponseDTO>>
    >("/appointments/page-by-patient", payload);

    const pageData = res.data.data;
    const dtoList = pageData?.data || [];
    const items = dtoList.map(mapAppointmentDto);

    return {
      data: items,
      page: pageData?.page ?? page,
      size: pageData?.size ?? size,
      totalElements: pageData?.totalElements ?? items.length,
      totalPages: pageData?.totalPages ?? 1,
      isLast: pageData?.isLast ?? true,
      totalRecords: pageData?.totalRecords,
    };
  },

  async getAppointments(): Promise<Appointment[]> {
    try {
      const res = await this.getAppointmentsPage({ page: 1, size: 100 });
      return res.data;
    } catch (error) {
      console.error("Failed to fetch patient appointments:", error);
      return [];
    }
  },

  async getAppointmentDetail(id: string): Promise<Appointment> {
    const res = await api.get<ApiResponse<AppointmentDetailResponseDTO>>(
      `/appointments/detail/${encodeURIComponent(id)}`
    );
    return mapAppointmentDto(res.data.data);
  },

  /** Raw appointment, including status and closure fields. */
  async getAppointmentDetailDto(id: string): Promise<AppointmentDetailResponseDTO> {
    const res = await api.get<ApiResponse<AppointmentDetailResponseDTO>>(
      `/appointments/detail/${encodeURIComponent(id)}`
    );
    return res.data.data;
  },

  /**
   * Closes a visit the doctor already completed. CLOSED is final and unlocks the
   * payment method step; a cashier may close it on the patient's behalf.
   */
  async confirmVisitClosure(appointmentId: string): Promise<AppointmentDetailResponseDTO> {
    const res = await api.post<ApiResponse<AppointmentDetailResponseDTO>>(
      `/appointments/${encodeURIComponent(appointmentId)}/confirm-closure`
    );
    return res.data.data;
  },

  /**
   * The patient picks how to pay after closing the visit: BANK_TRANSFER keeps the
   * invoice payable by QR, CASH moves it to the cashier's collection list.
   */
  async choosePaymentMethod(
    invoiceId: string,
    method: "CASH" | "BANK_TRANSFER"
  ): Promise<void> {
    await api.post(
      `/invoices/${encodeURIComponent(invoiceId)}/payment-method`,
      { method }
    );
  },

  async getInvoicesPage(
    request: InvoicePageRequest = {}
  ): Promise<PageResponse<PatientInvoiceDTO>> {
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

    if (request.filter && Object.keys(request.filter).length > 0) {
      payload.filter = request.filter;
    }

    const res = await api.post<
      ApiResponse<PageResponse<PatientInvoiceDTO>>
    >("/invoices/page-by-patient", payload);

    const pageData = res.data.data;
    const dtoList = pageData?.data || [];

    return {
      data: dtoList,
      page: pageData?.page ?? page,
      size: pageData?.size ?? size,
      totalElements: pageData?.totalElements ?? dtoList.length,
      totalPages: pageData?.totalPages ?? 1,
      isLast: pageData?.isLast ?? true,
      totalRecords: pageData?.totalRecords,
    };
  },

  async getInvoiceQRCode(invoiceId: string): Promise<string> {
    const res = await api.get<ApiResponse<string>>(
      `/invoices/${encodeURIComponent(invoiceId)}/qr-code`
    );
    return res.data.data;
  },

  async cancelInvoice(invoiceId: string, reason?: string): Promise<void> {
    await api.post(
      `/invoices/${encodeURIComponent(invoiceId)}/cancel`,
      undefined,
      { params: reason ? { reason } : undefined }
    );
  },

  async createAppointment(form: BookingFormState): Promise<{
    appointment: Appointment;
    invoice: Invoice;
    queueTicket: QueueTicket;
  }> {
    await delay(300);
    const doctor =
      mockDoctors.find((d) => d.id === form.doctorId) || mockDoctors[0];
    const dept =
      mockDepartments.find((d) => d.id === form.departmentId) ||
      mockDepartments[0];
    const service =
      mockServices.find((s) => s.id === form.serviceId) || mockServices[0];
    const profile = getFromStorage(STORAGE_KEYS.PROFILE, mockPatientProfile);

    const newAppointmentId = `APT-${Date.now().toString().slice(-6)}`;
    const newInvoiceId = `INV-INIT-${Date.now().toString().slice(-6)}`;
    const randomTicketNumber = `A-${Math.floor(Math.random() * 50 + 10)}`;

    const newAppointment: Appointment = {
      id: newAppointmentId,
      code: `APT-${Date.now().toString().slice(-8)}`,
      patientId: profile.id,
      patientName: profile.fullName,
      patientPhone: profile.phone,
      doctorId: doctor.id,
      doctorName: doctor.name,
      doctorTitle: doctor.title,
      doctorAvatar: doctor.avatar,
      departmentId: dept.id,
      departmentName: dept.name,
      serviceId: service.id,
      serviceName: service.name,
      date: form.date,
      timeSlot: form.timeSlot,
      roomNumber: doctor.roomNumber,
      floor: dept.floor,
      consultationFee: doctor.consultationFee,
      status: "UPCOMING",
      initialInvoiceId: newInvoiceId,
      initialPaymentStatus: "PAID",
      queueTicketNumber: randomTicketNumber,
      notes: form.symptoms,
      createdAt: new Date().toISOString().replace("T", " ").slice(0, 16),
    };

    const newInvoice: Invoice = {
      id: newInvoiceId,
      code: `INV-INIT-${Date.now().toString().slice(-6)}`,
      appointmentId: newAppointmentId,
      patientId: profile.id,
      patientName: profile.fullName,
      type: "INITIAL",
      title: `Initial Consultation Fee (${dept.name} - ${doctor.roomNumber})`,
      totalAmount: doctor.consultationFee,
      status: "PAID",
      createdAt: new Date().toISOString().replace("T", " ").slice(0, 16),
      paidAt: new Date().toISOString().replace("T", " ").slice(0, 16),
      paymentMethod: "VietQR Online Banking (Verified)",
      doctorName: `${doctor.title} ${doctor.name}`,
      departmentName: dept.name,
      items: [
        {
          id: `ITM-${Date.now()}`,
          name: service.name,
          category: "CONSULTATION",
          quantity: 1,
          unitPrice: doctor.consultationFee,
          totalPrice: doctor.consultationFee,
        },
      ],
    };

    const newQueueTicket: QueueTicket = {
      ticketNumber: randomTicketNumber,
      appointmentId: newAppointmentId,
      patientName: profile.fullName,
      doctorName: `${doctor.title} ${doctor.name}`,
      departmentName: dept.name,
      roomNumber: doctor.roomNumber,
      floor: dept.floor,
      currentServing: `A-0${Math.max(1, parseInt(randomTicketNumber.split("-")[1]) - 3)}`,
      patientsAhead: 3,
      estimatedWaitMinutes: 25,
      status: "WAITING",
      issuedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
    };

    const currentInvoices = getFromStorage<Invoice[]>(
      STORAGE_KEYS.INVOICES,
      mockInvoices
    );
    saveToStorage(STORAGE_KEYS.INVOICES, [newInvoice, ...currentInvoices]);
    saveToStorage(STORAGE_KEYS.QUEUE, newQueueTicket);

    return {
      appointment: newAppointment,
      invoice: newInvoice,
      queueTicket: newQueueTicket,
    };
  },

  async getQueueTicket(): Promise<QueueTicket | null> {
    await delay(150);
    return getFromStorage(STORAGE_KEYS.QUEUE, mockActiveQueueTicket);
  },

  async getInvoices(): Promise<Invoice[]> {
    try {
      const res = await this.getInvoicesPage({ page: 1, size: 100 });
      return res.data.map(mapInvoiceDtoToLegacy);
    } catch (error) {
      console.error("Failed to fetch patient invoices:", error);
      return [];
    }
  },

  async getInvoiceById(invoiceId: string): Promise<Invoice | undefined> {
    try {
      const res = await this.getInvoicesPage({ page: 1, size: 100 });
      const found = res.data.find((inv) => inv.invoiceId === invoiceId);
      return found ? mapInvoiceDtoToLegacy(found) : undefined;
    } catch {
      return undefined;
    }
  },

  async payInvoice(invoiceId: string): Promise<boolean> {
    void invoiceId;
    return true;
  },

  async getMedicalRecordsPage(
    request: MedicalRecordPageRequest = {}
  ): Promise<PageResponse<PatientRecordDTO>> {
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

    if (request.filter && Object.keys(request.filter).length > 0) {
      payload.filter = request.filter;
    }

    const res = await api.post<
      ApiResponse<PageResponse<PatientRecordDTO>>
    >("/medical-records/page-by-patient", payload);

    const pageData = res.data.data;
    const dtoList = pageData?.data || [];

    return {
      data: dtoList,
      page: pageData?.page ?? page,
      size: pageData?.size ?? size,
      totalElements: pageData?.totalElements ?? dtoList.length,
      totalPages: pageData?.totalPages ?? 1,
      isLast: pageData?.isLast ?? true,
      totalRecords: pageData?.totalRecords,
    };
  },

  async getTestResultsByMedicalRecord(
    medicalRecordId: string
  ): Promise<ResultResponseDTO[]> {
    const res = await api.get<ApiResponse<ResultResponseDTO[]>>(
      `/test-results/medical-record/${encodeURIComponent(medicalRecordId)}`
    );
    return res.data.data || [];
  },

  async getPrescriptionByMedicalRecord(
    medicalId: string
  ): Promise<PrescriptionResponseDTO | null> {
    const res = await api.get<ApiResponse<PrescriptionResponseDTO>>(
      `/prescriptions/record/${encodeURIComponent(medicalId)}`
    );
    return res.data.data || null;
  },

  async getMedicalRecords(): Promise<MedicalRecord[]> {
    // Medical records are served by the backend; mock data is intentionally not used.
    return [];
  },

  async getMedicalRecordById(id: string): Promise<MedicalRecord | undefined> {
    void id;
    return undefined;
  },

  async getChatConversations(): Promise<ChatConversation[]> {
    await delay(150);
    return mockConversations;
  },

  async getChatMessages(conversationId: string): Promise<ChatMessage[]> {
    await delay(100);
    const allMessages = getFromStorage(STORAGE_KEYS.CHATS, mockChatMessages);
    return allMessages[conversationId] || [];
  },

  async sendChatMessage(
    conversationId: string,
    text: string
  ): Promise<ChatMessage> {
    await delay(150);
    const allMessages = getFromStorage<Record<string, ChatMessage[]>>(
      STORAGE_KEYS.CHATS,
      mockChatMessages
    );
    const convList = allMessages[conversationId] || [];

    const newMsg: ChatMessage = {
      id: `MSG-${Date.now()}`,
      conversationId,
      senderId: mockPatientProfile.id,
      senderName: mockPatientProfile.fullName,
      senderRole: "PATIENT",
      text,
      timestamp: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      isRead: true,
    };

    allMessages[conversationId] = [...convList, newMsg];
    saveToStorage(STORAGE_KEYS.CHATS, allMessages);
    return newMsg;
  },

  async getNotifications(): Promise<NotificationItem[]> {
    await delay(100);
    return getFromStorage(STORAGE_KEYS.NOTIFICATIONS, mockNotifications);
  },

  async markNotificationAsRead(id: string): Promise<void> {
    const list = getFromStorage<NotificationItem[]>(
      STORAGE_KEYS.NOTIFICATIONS,
      mockNotifications
    );
    const updated = list.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, updated);
  },
};
