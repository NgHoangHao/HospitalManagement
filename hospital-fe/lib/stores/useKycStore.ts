import { create } from "zustand";

export interface ExtractedKycData {
  fullName?: string;
  identityCard?: string;
  dob?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  address?: string;
}

interface KycStore {
  extractedData: ExtractedKycData | null;
  setExtractedData: (data: ExtractedKycData | null) => void;
  clearStore: () => void;
}

export const useKycStore = create<KycStore>((set) => ({
  extractedData: null,
  setExtractedData: (data) => set({ extractedData: data }),
  clearStore: () => set({ extractedData: null }),
}));
