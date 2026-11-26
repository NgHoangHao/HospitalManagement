import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { BookingDepartment, BookSlotResult } from "../types/types";

interface BookingState {
  departmentId: string | null;
  departmentName: string | null;
  startTime: string | null;
  endTime: string | null;
  slotId: string | null;
  doctorName: string | null;
  queueNumber: string | number | null;
  payment: BookSlotResult | null;
  searchQuery: string;

  setDepartment: (d: BookingDepartment) => void;
  setTime: (startTime: string, endTime: string) => void;
  setDoctor: (slotId: string, doctorName: string) => void;
  setQueueNumber: (q: string | number | null) => void;
  setPayment: (p: BookSlotResult) => void;
  setSearchQuery: (q: string) => void;
  reset: () => void;
}

const initial = {
  departmentId: null,
  departmentName: null,
  startTime: null,
  endTime: null,
  slotId: null,
  doctorName: null,
  queueNumber: null,
  payment: null,
  searchQuery: "",
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      ...initial,
      setDepartment: (d) =>
        set((state) => ({
          ...initial,
          searchQuery: state.searchQuery,
          departmentId: d.departmentId,
          departmentName: d.departmentName,
        })),
      setTime: (startTime, endTime) =>
        set({
          startTime,
          endTime,
          slotId: null,
          doctorName: null,
          queueNumber: null,
          payment: null,
        }),
      setDoctor: (slotId, doctorName) =>
        set({ slotId, doctorName, queueNumber: null, payment: null }),
      setQueueNumber: (queueNumber) => set({ queueNumber }),
      setPayment: (payment) => set({ payment }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      reset: () => set({ ...initial }),
    }),
    {
      name: "patient-booking",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);

