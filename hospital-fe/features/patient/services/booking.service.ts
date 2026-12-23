import { api } from "@/lib/axios";
import { tokenManager } from "@/lib/token-manager";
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

  confirmPayment: async (
    slotId: string,
    reason = "HEAL"
  ): Promise<{ appointmentId?: string; queueNumber?: string | number | null }> => {
    const res = await api.post<
      ApiResponse<{ appointmentId?: string; queueNumber?: string | number | null }>
    >("/appointments/slots/confirm-payment", { slotId, reason });
    return res.data.data;
  },

  subscribePaymentStream: (
    slotId: string,
    onPaid: (payload: {
      slotId?: string;
      status?: string;
      queueNumber?: string | number | null;
      appointmentId?: string;
    }) => void
  ): (() => void) => {
    const controller = new AbortController();
    let closed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
    const url = `${baseUrl}/appointments/${encodeURIComponent(slotId)}/payment-stream`;

    const connect = async () => {
      if (closed) return;
      try {
        const accessToken = tokenManager.getAccessToken();
        const response = await fetch(url, {
          method: "GET",
          headers: {
            Accept: "text/event-stream",
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          throw new Error(`SSE connection failed: HTTP ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (!closed) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split(/\r?\n\r?\n/);
          buffer = frames.pop() ?? "";

          for (const frame of frames) {
            if (!frame.trim()) continue;
            let eventName = "message";
            const dataLines: string[] = [];

            for (const line of frame.split(/\r?\n/)) {
              if (line.startsWith("event:")) {
                eventName = line.slice(6).trim();
              } else if (line.startsWith("data:")) {
                dataLines.push(line.slice(5).trim());
              }
            }

            if (eventName === "paid") {
              let payload: {
                slotId?: string;
                status?: string;
                queueNumber?: string | number | null;
                appointmentId?: string;
              } = {};
              const rawData = dataLines.join("\n");
              if (rawData) {
                try {
                  payload = JSON.parse(rawData);
                } catch {
                  /* ignore malformed JSON */
                }
              }
              closed = true;
              controller.abort();
              onPaid(payload);
              return;
            }
          }
        }
      } catch {
        /* reconnect below if still active */
      }

      if (!closed) {
        reconnectTimer = setTimeout(connect, 2_000);
      }
    };

    connect();

    return () => {
      closed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      controller.abort();
    };
  },
};

