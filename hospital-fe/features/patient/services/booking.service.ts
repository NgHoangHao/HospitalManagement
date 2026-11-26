import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  AppointmentInfo,
  BookingDepartment,
  BookingDoctor,
  BookSlotResult,
  SlotsByDate,
} from "../types/booking";

// Backend base URL already contains /api/v1
export const bookingService = {
  getDepartments: async (): Promise<BookingDepartment[]> => {
    const res = await api.get<ApiResponse<BookingDepartment[]>>(
      "/departments/get-all"
    );
    return res.data.data;
  },

  getSlots: async (
    departmentId: string,
    startDate: string,
    endDate: string
  ): Promise<SlotsByDate> => {
    const res = await api.get<ApiResponse<SlotsByDate>>("/appointments/slots", {
      params: { departmentId, startDate, endDate },
    });
    return res.data.data;
  },

  getDoctorsBySlot: async (
    departmentId: string,
    startTime: string,
    endTime: string
  ): Promise<BookingDoctor[]> => {
    const res = await api.get<ApiResponse<BookingDoctor[]>>(
      "/appointments/slots/doctors",
      { params: { departmentId, startTime, endTime } }
    );
    return res.data.data;
  },

  getAppointment: async (slotId: string): Promise<AppointmentInfo> => {
    const res = await api.get<ApiResponse<AppointmentInfo>>(
      `/appointments/${encodeURIComponent(slotId)}`
    );
    return res.data.data;
  },

  bookSlot: async (slotId: string, reason = "HEAL"): Promise<BookSlotResult> => {
    const res = await api.post<ApiResponse<BookSlotResult>>(
      "/appointments/slots/book",
      { slotId, reason }
    );
    return res.data.data;
  },

  isBooked: async (slotId: string): Promise<boolean> => {
    const res = await api.get<ApiResponse<boolean>>(
      `/appointments/${encodeURIComponent(slotId)}/is-booked`
    );
    return res.data.data === true;
  },
};

