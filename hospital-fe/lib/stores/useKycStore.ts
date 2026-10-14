import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface ExtractedKycData {
  fullName?: string;
  identityCard?: string;
  citizenId?: string;
  dob?: string;
  dateOfBirth?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  address?: string;
}

interface KycStore {
  email: string;
  extractedData: ExtractedKycData | null;
  setEmail: (email: string) => void;
  setExtractedData: (data: ExtractedKycData | null) => void;
  clearStore: () => void;
}

export const useKycStore = create<KycStore>()(
  persist(
    (set) => ({
      email: "",
      extractedData: null,
      setEmail: (email) => set({ email }),
      setExtractedData: (data) =>
        set({
          extractedData: data
            ? {
                ...data,
                identityCard: data.identityCard || data.citizenId,
                citizenId: data.citizenId || data.identityCard,
                dob: data.dob || data.dateOfBirth,
                dateOfBirth: data.dateOfBirth || data.dob,
              }
            : null,
        }),
      clearStore: () => set({ email: "", extractedData: null }),
    }),
    {
      name: "kyc-storage",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
