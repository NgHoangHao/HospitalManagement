import {
  Appointment,
  AppointmentStat,
  AppointmentTrendsData,
  AppointmentTypeCategory,
} from "@/features/admin/types/appointment";
import { mockAppointments } from "@/features/admin/data/mock/appointments";
import {
  mockAppointmentStats,
  mockAppointmentTrends,
  mockAppointmentTypeCategories,
} from "@/features/admin/data/mock/appointment-stats";

/**
 * Service to manage Appointments data.
 * Ready to be wired up with Axios or Fetch API once backend endpoints are available.
 */
export const appointmentService = {
  async getAppointments(): Promise<Appointment[]> {
    // Simulated async API call
    return Promise.resolve([...mockAppointments]);
  },

  async getAppointmentStats(): Promise<AppointmentStat[]> {
    return Promise.resolve([...mockAppointmentStats]);
  },

  async getAppointmentTrends(): Promise<AppointmentTrendsData[]> {
    return Promise.resolve([...mockAppointmentTrends]);
  },

  async getAppointmentTypeDistribution(): Promise<AppointmentTypeCategory[]> {
    return Promise.resolve([...mockAppointmentTypeCategories]);
  },

  async updateAppointmentStatus(
    id: string,
    status: Appointment["status"]
  ): Promise<Appointment | null> {
    const item = mockAppointments.find((a) => a.id === id);
    if (item) {
      item.status = status;
      return Promise.resolve({ ...item });
    }
    return Promise.resolve(null);
  },

  async deleteAppointment(id: string): Promise<boolean> {
    const index = mockAppointments.findIndex((a) => a.id === id);
    if (index !== -1) {
      mockAppointments.splice(index, 1);
      return Promise.resolve(true);
    }
    return Promise.resolve(false);
  },
};
