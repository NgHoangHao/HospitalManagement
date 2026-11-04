/**
 * Cashier-facing patient contracts.
 *
 * The cashier screens read from the same patient store as the admin module, so
 * this file re-exports those shapes behind a cashier-owned entry point. Pages
 * and components must import from here rather than reaching into `features/admin`.
 */
export type {
  AppointmentStatus,
  BloodPressurePoint,
  Gender,
  HealthReport,
  Medication,
  MedicationStatus,
  PageResponse,
  PatientAppointment,
  PatientDetail,
  PatientListItem,
  PatientPageRequest,
  PatientResponseDTO,
  PatientStatus,
  PatientType,
} from "@/features/admin/types/patient";
