/**
 * Cashier patient data access.
 *
 * Wraps the shared patient API used by the admin module so cashier pages only
 * depend on a cashier-owned service entry point.
 */
export {
  calculateAge,
  getPatientById,
  getPatients,
  getPatientsPage,
  mapPatientResponse,
  resolveAvatar,
  savePatientsToCache,
} from "@/features/admin/services/patient.service";
