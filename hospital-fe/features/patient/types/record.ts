import {
  MedicalRecordStatus,
  TestResultItemFlag,
  TestStatus,
} from "@/features/medical-record/types";
import { PageRequestParams } from "./common";

export type RecordFilterTab = "ALL" | "DRAFT" | "CONFIRMED" | "CANCELLED";

export interface VitalSigns {
  bloodPressure: string; // e.g. "120/80 mmHg"
  heartRate: number; // bpm
  temperature: number; // Celsius
  spo2: number; // %
  weight: number; // kg
  height: number; // cm
  bmi: number;
}

export interface PrescriptionMedicine {
  id: string;
  name: string;
  dosage: string; // "500mg"
  usage: string; // "1 viên x 2 lần/ngày (sau khi ăn sáng, tối)"
  quantity: number;
  unit: string; // "viên", "hộp", "gói"
  note?: string;
}

export interface LabResult {
  id: string;
  testName: string;
  category: string;
  resultValue: string;
  normalRange: string;
  unit: string;
  status: "NORMAL" | "HIGH" | "LOW";
  imageUrl?: string;
  completedAt: string;
}

export interface MedicalRecord {
  id: string;
  appointmentId: string;
  code: string; // e.g. "MR-2026-0042"
  visitDate: string;
  doctorName: string;
  doctorTitle: string;
  departmentName: string;
  diagnosis: string;
  symptoms: string;
  doctorAdvice: string;
  vitals: VitalSigns;
  prescription?: {
    id: string;
    medicines: PrescriptionMedicine[];
    daysCount: number;
    advice: string;
  };
  labResults?: LabResult[];
  followUpDate?: string;
}

export interface PatientRecordDTO {
  recordId: string;
  recordCode: string | null;
  doctorName: string | null;
  departmentName: string | null;
  appointmentId: string | null;
  visitDate: string | null;
  symptoms: string | null;
  clinicalFindings: string | null;
  diagnosis: string | null;
  treatmentPlan: string | null;
  treatment: string | null;
  notes: string | null;
  status: MedicalRecordStatus;
}

export interface ResultItemDTO {
  itemId: string;
  name: string;
  value: string | null;
  unit: string | null;
  referenceRange: string | null;
  flag: TestResultItemFlag | null;
  displayOrder: number | null;
}

export interface ResultResponseDTO {
  testResultId: string;
  medicalRecordId: string;
  recordCode: string | null;
  testType: string | null;
  testName: string;
  testDate: string | null;
  unit: string | null;
  normalRange: string | null;
  interpretation: string | null;
  testResultUrl: string | null;
  result: string | null;
  status: TestStatus;
  items: ResultItemDTO[];
}

export interface PrescriptionDetailDTO {
  prescriptionDetailId: string;
  medicineName: string;
  quantity: number | null;
  instruction: string | null;
}

export interface PrescriptionResponseDTO {
  prescriptionId: string;
  medicalId: string;
  medicineName?: string | null;
  quantity?: number | null;
  instruction?: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  prescriptionDetail?: PrescriptionDetailDTO[];
}

export type MedicalRecordPageRequest = PageRequestParams;

