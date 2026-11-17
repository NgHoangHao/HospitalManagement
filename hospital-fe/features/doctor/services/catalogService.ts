import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { ICD10Code, LabTestItem, MedicineItem } from "../types";

/**
 * Clinical catalogs used by the consultation desk.
 *
 * The hospital backend does not expose a catalog API yet, so the reference data is
 * served from static JSON under /public/catalogs and read here. When the backend adds
 * GET /catalogs/{icd10|medicines|lab-tests} only this file has to change.
 */
const CATALOG_BASE = "/catalogs";

async function loadJson<T>(file: string): Promise<T> {
  const response = await fetch(`${CATALOG_BASE}/${file}`, { cache: "force-cache" });
  if (!response.ok) {
    throw new Error(`Failed to load catalog ${file}`);
  }
  return (await response.json()) as T;
}

export const catalogService = {
  async getIcd10Codes(): Promise<ICD10Code[]> {
    return loadJson<ICD10Code[]>("icd10.json");
  },

  async getMedicines(): Promise<MedicineItem[]> {
    return loadJson<MedicineItem[]>("medicines.json");
  },

  async getLabTests(): Promise<LabTestItem[]> {
    return loadJson<LabTestItem[]>("lab-tests.json");
  },
};

/**
 * Server-backed hospital services (billable items a doctor can order for a visit).
 * Kept here so the consultation desk does not need to import the admin module.
 */
export const consultationCatalogService = {
  async getActiveServices(): Promise<Array<{ serviceId: string; serviceName: string; price: number }>> {
    const res = await api.get<ApiResponse<Array<{ serviceId: string; serviceName: string; price: number }>>>(
      "/services/get-all",
      { params: { isActive: true } }
    );
    return res.data.data ?? [];
  },
};
