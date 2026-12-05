export type MedicalRecordStatus = "DRAFT" | "CONFIRMED" | "CANCELLED";

export type TestStatus = "DRAFT" | "COMPLETED" | "VERIFIED" | "CANCELLED";

export type TestResultItemFlag = "HIGH" | "LOW" | "NORMAL" | "ABNORMAL" | "UNKNOWN";

export type RecordAuditAction = "CREATE" | "UPDATE" | "CONFIRM" | "CANCEL" | "VERIFY";

export interface TestResultItem {
  itemId: string;
  name: string;
  value: string | null;
  unit: string | null;
  referenceRange: string | null;
  flag: TestResultItemFlag | null;
  displayOrder: number | null;
}

export interface TestResultHistoryEntry {
  historyId: string;
  action: RecordAuditAction;
  actorId: string | null;
  reason: string | null;
  snapshotJson: string | null;
  createdAt: string;
}

export interface TestResult {
  testResultId: string;
  medicalRecordId: string;
  recordCode: string | null;
  testType: string | null;
  testName: string;
  testDate: string | null;
  unit: string | null;
  normalRange: string | null;
  interpretation: string | null;
  testResultUrl?: string | null;
  result: string | null;
  status: TestStatus;
  performedBy: string | null;
  performedByName: string | null;
  verifiedBy: string | null;
  verifiedByName: string | null;
  verifiedAt: string | null;
  cancelledAt: string | null;
  cancelledBy: string | null;
  cancelReason: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  items: TestResultItem[];
  history: TestResultHistoryEntry[];
}

export interface MedicalRecordHistoryEntry {
  historyId: string;
  action: RecordAuditAction;
  actorId: string | null;
  reason: string | null;
  snapshotJson: string | null;
  createdAt: string;
}

export interface MedicalRecordSummary {
  recordId: string;
  recordCode: string | null;
  patientId: string | null;
  patientName: string | null;
  doctorId: string | null;
  doctorName: string | null;
  departmentId: string | null;
  departmentName: string | null;
  appointmentId: string | null;
  visitDate: string | null;
  diagnosis: string | null;
  status: MedicalRecordStatus;
  testResultCount: number;
  createdAt: string | null;
  updatedAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
}

export interface MedicalRecord extends MedicalRecordSummary {
  patientCode: string | null;
  patientGender: string | null;
  appointmentStartTime: string | null;
  symptoms: string | null;
  clinicalFindings: string | null;
  treatmentPlan: string | null;
  treatment: string | null;
  notes: string | null;
  confirmedAt: string | null;
  confirmedBy: string | null;
  cancelledBy: string | null;
  invoiceId?: string | null;
  invoiceCode?: string | null;
  services?: MedicalRecordServiceEntry[];
  prescriptions?: PrescriptionEntry[];
  testResults: TestResult[];
  history: MedicalRecordHistoryEntry[];
}

export interface MedicalRecordPageFilter {
  status?: string;
  patientId?: string;
  doctorId?: string;
  departmentId?: string;
  fromDate?: string;
  toDate?: string;
}

export interface MedicalRecordPageRequest {
  page?: number;
  size?: number;
  search?: string;
  sortDirection?: "ASC" | "DESC";
  filter?: MedicalRecordPageFilter;
}

export interface TestResultPageFilter {
  status?: string;
  medicalRecordId?: string;
  patientId?: string;
  testType?: string;
  fromDate?: string;
  toDate?: string;
}

export interface TestResultPageRequest {
  page?: number;
  size?: number;
  search?: string;
  sortDirection?: "ASC" | "DESC";
  filter?: TestResultPageFilter;
}

export interface PageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  isLast: boolean;
  totalRecords?: number;
}

export interface MedicalRecordServiceEntry {
  serviceId: string | null;
  serviceName: string | null;
  quantity: number;
  unitPrice: number | null;
}

export interface PrescriptionEntry {
  medicineName: string;
  quantity: number;
  instruction: string | null;
}

/** Matches com.example.HospitalBE.medicalrecord.dto.request.PrescriptionRequest. */
export interface PrescriptionPayload {
  medicalId: string;
  prescriptionDetail: Array<{
    medicineName: string;
    quantity: number;
    instruction?: string;
  }>;
}

/** Matches com.example.HospitalBE.medicalrecord.dto.response.PrescriptionResponse. */
export interface PrescriptionResult {
  prescriptionId: string;
  medicalId: string;
  createdAt: string | null;
  updatedAt: string | null;
  prescriptionDetail: Array<{
    prescriptionDetailId?: string;
    medicineName: string;
    quantity: number;
    instruction: string | null;
  }>;
}

export interface PatientVisitHistory {
  recordId: string;
  recordCode: string | null;
  visitDate: string | null;
  doctorName: string | null;
  departmentName: string | null;
  status: MedicalRecordStatus;
  diagnosis: string | null;
  treatmentPlan: string | null;
  notes: string | null;
  testResultCount: number;
  services: MedicalRecordServiceEntry[];
  prescriptions: PrescriptionEntry[];
}

export interface MedicalRecordCreatePayload {
  appointmentId?: string;
  patientId?: string;
  doctorId?: string;
  visitDate?: string;
  symptoms?: string;
  clinicalFindings?: string;
  diagnosis?: string;
  treatmentPlan?: string;
  notes?: string;
  serviceIds?: string[];
}

export interface MedicalRecordUpdatePayload {
  visitDate?: string;
  serviceIds?: string[];
  symptoms?: string;
  clinicalFindings?: string;
  diagnosis?: string;
  treatmentPlan?: string;
  notes?: string;
}

export interface TestResultItemPayload {
  name: string;
  value?: string;
  unit?: string;
  referenceRange?: string;
  flag?: TestResultItemFlag;
}

export interface TestResultCreatePayload {
  medicalRecordId: string;
  testType?: string;
  testName: string;
  testDate?: string;
  interpretation?: string;
  image?: File | null;
  items: TestResultItemPayload[];
}

export interface TestResultUpdatePayload {
  medicalRecordId: string;
  testType?: string;
  testName?: string;
  testDate?: string;
  interpretation?: string;
  image?: File | null;
  items: TestResultItemPayload[];
  reason?: string;
}

export const TEST_TYPES: { value: string; label: string }[] = [
  { value: "CBC", label: "Complete Blood Count (CBC)" },
  { value: "GLUCOSE", label: "Blood Glucose" },
  { value: "LIPID", label: "Lipid Panel" },
  { value: "LIVER", label: "Liver Function" },
  { value: "RENAL", label: "Renal Function" },
  { value: "URINALYSIS", label: "Urinalysis" },
  { value: "IMAGING", label: "Imaging" },
  { value: "OTHER", label: "Other" },
];

export function isRecordEditable(status: MedicalRecordStatus): boolean {
  return status === "DRAFT";
}

export function isRecordCancellable(status: MedicalRecordStatus): boolean {
  return status === "DRAFT" || status === "CONFIRMED";
}

export function isTestResultEditable(status: TestStatus): boolean {
  return status === "DRAFT" || status === "COMPLETED";
}

export function isTestResultCancellable(status: TestStatus): boolean {
  return status !== "CANCELLED";
}
