import {
  DoctorProfile,
  QueuePatient,
  DoctorAppointment,
  ConsultationSession,
  DoctorChatMessage,
  DoctorStatus,
  TicketStatus,
} from '../types';
import {
  mockDoctorProfile,
  initialMockQueue,
  mockAppointments,
  mockDoctorChatMessages,
} from '../data/mockDoctorData';
import { doctorScheduleService } from './doctorScheduleService';

const STORAGE_KEYS = {
  PROFILE: 'medlink_doctor_profile',
  QUEUE: 'medlink_doctor_queue',
  APPOINTMENTS: 'medlink_doctor_appointments',
  SESSIONS: 'medlink_doctor_sessions',
  ACTIVE_SESSION: 'medlink_doctor_active_session',
  CHATS: 'medlink_doctor_chat_messages',
};

const isBrowser = typeof window !== 'undefined';

function getStorage<T>(key: string, fallback: T): T {
  if (!isBrowser) return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setStorage<T>(key: string, value: T): void {
  if (!isBrowser) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error saving to localStorage [${key}]:`, err);
  }
}

export const doctorService = {
  getProfile(): DoctorProfile {
    return getStorage<DoctorProfile>(STORAGE_KEYS.PROFILE, mockDoctorProfile);
  },

  updateProfile(profile: Partial<DoctorProfile>): DoctorProfile {
    const current = this.getProfile();
    const updated = { ...current, ...profile };
    setStorage(STORAGE_KEYS.PROFILE, updated);
    return updated;
  },

  updateStatus(status: DoctorStatus): DoctorProfile {
    return this.updateProfile({ status });
  },

  getQueue(): QueuePatient[] {
    return getStorage<QueuePatient[]>(STORAGE_KEYS.QUEUE, initialMockQueue);
  },

  getCurrentPatient(): QueuePatient | null {
    const queue = this.getQueue();
    return queue.find((p) => p.status === 'in_consultation') || null;
  },

  callNextPatient(): QueuePatient | null {
    const queue = this.getQueue();
    // Complete any currently active consultation
    const updated = queue.map((p) => {
      if (p.status === 'in_consultation') {
        return { ...p, status: 'completed' as TicketStatus };
      }
      return p;
    });

    // Find first waiting patient (prioritizing emergency -> priority -> others)
    const nextIdx = updated.findIndex((p) => p.status === 'waiting');
    if (nextIdx !== -1) {
      updated[nextIdx] = { ...updated[nextIdx], status: 'in_consultation' };
      setStorage(STORAGE_KEYS.QUEUE, updated);
      return updated[nextIdx];
    }

    setStorage(STORAGE_KEYS.QUEUE, updated);
    return null;
  },

  updatePatientStatus(ticketId: string, status: TicketStatus): QueuePatient[] {
    const queue = this.getQueue();
    const updated = queue.map((p) => (p.ticketId === ticketId ? { ...p, status } : p));
    setStorage(STORAGE_KEYS.QUEUE, updated);
    return updated;
  },

  getAppointments(): DoctorAppointment[] {
    return getStorage<DoctorAppointment[]>(STORAGE_KEYS.APPOINTMENTS, mockAppointments);
  },

  updateAppointmentStatus(id: string, status: DoctorAppointment['status']): DoctorAppointment[] {
    const list = this.getAppointments();
    const updated = list.map((a) => (a.id === id ? { ...a, status } : a));
    setStorage(STORAGE_KEYS.APPOINTMENTS, updated);
    return updated;
  },

  getChatMessages(): DoctorChatMessage[] {
    return getStorage<DoctorChatMessage[]>(STORAGE_KEYS.CHATS, mockDoctorChatMessages);
  },

  sendChatMessage(text: string, receiverId: string): DoctorChatMessage {
    const messages = this.getChatMessages();
    const profile = this.getProfile();
    const newMsg: DoctorChatMessage = {
      id: `MSG-${Date.now()}`,
      senderId: profile.id,
      senderName: profile.name,
      senderRole: 'doctor',
      receiverId,
      timestamp: 'Just now',
      text,
    };
    const updated = [...messages, newMsg];
    setStorage(STORAGE_KEYS.CHATS, updated);
    return newMsg;
  },

  saveConsultationSession(session: ConsultationSession): void {
    const sessions = getStorage<ConsultationSession[]>(STORAGE_KEYS.SESSIONS, []);
    const existingIndex = sessions.findIndex((s) => s.sessionId === session.sessionId);
    let updated: ConsultationSession[];
    if (existingIndex >= 0) {
      updated = [...sessions];
      updated[existingIndex] = session;
    } else {
      updated = [session, ...sessions];
    }
    setStorage(STORAGE_KEYS.SESSIONS, updated);

    // Also mark ticket completed in queue
    this.updatePatientStatus(session.ticketId, 'completed');
  },

  getPastSessions(): ConsultationSession[] {
    return getStorage<ConsultationSession[]>(STORAGE_KEYS.SESSIONS, []);
  },

  async getDoctorSchedule(from?: string, to?: string) {
    return doctorScheduleService.getDoctorSchedule({ from, to });
  },
};

export { doctorScheduleService };
