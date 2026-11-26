import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  Department,
  Doctor,
  MedicalService,
  TimeSlot,
  Appointment,
  BookingFormState,
  QueueTicket,
  Invoice,
  AppointmentResponseDTO,
  AppointmentDetailResponseDTO,
  TodayAppointmentSummaryDTO,
  AppointmentPageRequest,
  PageResponse,
} from "../types";
import {
  mockPatientProfile,
  mockDepartments,
  mockServices,
  mockDoctors,
  mockTimeSlots,
  mockInvoices,
} from "../data/mockData";
import { resolveImageUrl } from "../data/booking";
import { delay, getFromStorage, saveToStorage, STORAGE_KEYS } from "./storage";

const DEFAULT_DOCTOR_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Ccircle cx='64' cy='64' r='64' fill='%23CCFBF1'/%3E%3Ccircle cx='64' cy='52' r='24' fill='%230D9488'/%3E%3Cpath d='M24 108c0-22.091 17.909-40 40-40s40 17.909 40 40z' fill='%230D9488'/%3E%3C/svg%3E";

function formatFloor(floor: string | null | undefined): string {
  if (!floor || !String(floor).trim()) return "";
  const f = String(floor).trim();
  return /^floor/i.test(f) ? f : `Floor ${f}`;
}

export function mapAppointmentDto(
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

export const appointmentService = {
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

  async getTodayAppointmentSummary(): Promise<{
    latestAppointment: Appointment | null;
    totalToday: number;
  }> {
    try {
      const res = await api.get<ApiResponse<TodayAppointmentSummaryDTO>>(
        "/appointments/today/latest"
      );
      const data = res.data.data;
      return {
        latestAppointment: data?.latestAppointment
          ? mapAppointmentDto(data.latestAppointment)
          : null,
        totalToday: Number(data?.totalToday ?? 0),
      };
    } catch (error) {
      console.error("Failed to fetch today's latest appointment:", error);
      return { latestAppointment: null, totalToday: 0 };
    }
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
  async getAppointmentDetailDto(
    id: string
  ): Promise<AppointmentDetailResponseDTO> {
    const res = await api.get<ApiResponse<AppointmentDetailResponseDTO>>(
      `/appointments/detail/${encodeURIComponent(id)}`
    );
    return res.data.data;
  },

  /**
   * Closes a visit the doctor already completed. CLOSED is final and unlocks the
   * payment method step; a cashier may close it on the patient's behalf.
   */
  async confirmVisitClosure(
    appointmentId: string
  ): Promise<AppointmentDetailResponseDTO> {
    const res = await api.post<ApiResponse<AppointmentDetailResponseDTO>>(
      `/appointments/${encodeURIComponent(appointmentId)}/confirm-closure`
    );
    return res.data.data;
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
};

