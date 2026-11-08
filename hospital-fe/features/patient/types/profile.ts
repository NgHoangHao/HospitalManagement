export interface PatientProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatar: string;
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other" | "Nam" | "Nữ" | "Khác";
  identityCardNumber: string; // National/Citizen ID
  healthInsuranceNumber: string; // Số thẻ BHYT
  address: string;
  bloodGroup: string;
  allergies: string[];
  chronicDiseases: string[];
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
}

export interface PatientMeResponse {
  userId: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  gender: "MALE" | "FEMALE" | "OTHER" | null;
  address: string | null;
  avatar: string | null;
  bloodType: string | null;
  citizenId: string | null;
  bloodSugar: number | null;
  weight: number | null;
  temperature: number | null;
  roles?: string[];
}

