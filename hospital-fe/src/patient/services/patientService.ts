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
  mockAppointments,
  mockActiveQueueTicket,
  mockInvoices,
  mockMedicalRecords,
  mockConversations,
  mockChatMessages,
  mockNotifications,
} from "../data/mockData";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const STORAGE_KEYS = {
  PROFILE: "patient_mock_profile",
  APPOINTMENTS: "patient_mock_appointments",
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
    await delay(150);
    // Return slots with slight randomness or mock slots
    return mockTimeSlots;
  },

  async getAppointments(): Promise<Appointment[]> {
    await delay(150);
    return getFromStorage(STORAGE_KEYS.APPOINTMENTS, mockAppointments);
  },

  async createAppointment(form: BookingFormState): Promise<{
    appointment: Appointment;
    invoice: Invoice;
    queueTicket: QueueTicket;
  }> {
    await delay(300);
    const doctor = mockDoctors.find((d) => d.id === form.doctorId) || mockDoctors[0];
    const dept = mockDepartments.find((d) => d.id === form.departmentId) || mockDepartments[0];
    const service = mockServices.find((s) => s.id === form.serviceId) || mockServices[0];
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

    // Update storage
    const currentApts = getFromStorage<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, mockAppointments);
    saveToStorage(STORAGE_KEYS.APPOINTMENTS, [newAppointment, ...currentApts]);

    const currentInvoices = getFromStorage<Invoice[]>(STORAGE_KEYS.INVOICES, mockInvoices);
    saveToStorage(STORAGE_KEYS.INVOICES, [newInvoice, ...currentInvoices]);

    saveToStorage(STORAGE_KEYS.QUEUE, newQueueTicket);

    return { appointment: newAppointment, invoice: newInvoice, queueTicket: newQueueTicket };
  },

  async getQueueTicket(): Promise<QueueTicket | null> {
    await delay(150);
    return getFromStorage(STORAGE_KEYS.QUEUE, mockActiveQueueTicket);
  },

  async getInvoices(): Promise<Invoice[]> {
    await delay(150);
    return getFromStorage(STORAGE_KEYS.INVOICES, mockInvoices);
  },

  async getInvoiceById(invoiceId: string): Promise<Invoice | undefined> {
    await delay(150);
    const invoices = getFromStorage(STORAGE_KEYS.INVOICES, mockInvoices);
    return invoices.find((inv) => inv.id === invoiceId);
  },

  async payInvoice(invoiceId: string): Promise<boolean> {
    await delay(400);
    const invoices = getFromStorage<Invoice[]>(STORAGE_KEYS.INVOICES, mockInvoices);
    const updated = invoices.map((inv) =>
      inv.id === invoiceId
        ? {
            ...inv,
            status: "PAID" as const,
            paidAt: new Date().toISOString().replace("T", " ").slice(0, 16),
            paymentMethod: "VietQR Online Banking (Payment Verified)",
          }
        : inv
    );
    saveToStorage(STORAGE_KEYS.INVOICES, updated);
    return true;
  },

  async getMedicalRecords(): Promise<MedicalRecord[]> {
    await delay(150);
    return mockMedicalRecords;
  },

  async getMedicalRecordById(id: string): Promise<MedicalRecord | undefined> {
    await delay(150);
    return mockMedicalRecords.find((r) => r.id === id);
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

  async sendChatMessage(conversationId: string, text: string): Promise<ChatMessage> {
    await delay(150);
    const allMessages = getFromStorage<Record<string, ChatMessage[]>>(STORAGE_KEYS.CHATS, mockChatMessages);
    const convList = allMessages[conversationId] || [];

    const newMsg: ChatMessage = {
      id: `MSG-${Date.now()}`,
      conversationId,
      senderId: mockPatientProfile.id,
      senderName: mockPatientProfile.fullName,
      senderRole: "PATIENT",
      text,
      timestamp: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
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
    const list = getFromStorage<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, mockNotifications);
    const updated = list.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, updated);
  },
};
