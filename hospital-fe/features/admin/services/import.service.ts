import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  ExcelImportResult,
  ImportEntity,
  ImportEntitySpec,
} from "@/features/admin/types/import";

const GENDER_ENUM = "gender (MALE / FEMALE)";

export const IMPORT_SPECS: Record<ImportEntity, ImportEntitySpec> = {
  doctors: {
    key: "doctors",
    title: "Import Doctors",
    description:
      "Upload a .xlsx file to create doctor accounts in bulk. The first row must be the header row.",
    endpoint: "/doctors/import",
    columns: [
      { name: "fullName" },
      { name: "email" },
      { name: "phone" },
      { name: "dateOfBirth", type: "date", description: "yyyy-MM-dd or Excel date" },
      { name: GENDER_ENUM, type: "enum" },
      { name: "address" },
      { name: "specialty" },
      { name: "licenseNumber" },
      { name: "experienceYears", type: "number" },
      { name: "monthlyTargetHours", type: "number" },
      { name: "departmentName", description: "Department name or department ID" },
    ],
    notes: [
      "Maximum 500 data rows per file.",
      "Email, phone and license number must be unique in the file and in the system.",
    ],
  },
  cashiers: {
    key: "cashiers",
    title: "Import Cashiers",
    description:
      "Upload a .xlsx file to create cashier accounts in bulk. The first row must be the header row.",
    endpoint: "/cashier/import",
    columns: [
      { name: "fullName" },
      { name: "email" },
      { name: "phone" },
      { name: "dateOfBirth", type: "date", description: "yyyy-MM-dd or Excel date" },
      { name: GENDER_ENUM, type: "enum" },
      { name: "address" },
      { name: "employeeCode" },
      { name: "avatarUrl", description: "Optional, public image URL" },
    ],
    notes: [
      "Maximum 500 data rows per file.",
      "The whole file is rejected if any row fails.",
    ],
  },
  "department-doctors": {
    key: "department-doctors",
    title: "Import Department Doctors",
    description:
      "Upload a .xlsx file to bulk-create doctors in your own department. The first row must be the header row.",
    endpoint: "/doctors/import",
    columns: [
      { name: "fullName" },
      { name: "email" },
      { name: "phone" },
      { name: "dateOfBirth", type: "date", description: "yyyy-MM-dd or Excel date" },
      { name: GENDER_ENUM, type: "enum" },
      { name: "address" },
      { name: "specialty" },
      { name: "licenseNumber" },
      { name: "experienceYears", type: "number" },
      { name: "monthlyTargetHours", type: "number" },
    ],
    notes: [
      "Maximum 500 data rows per file.",
      "Email, phone and license number must be unique in the file and in the system.",
      "Every imported doctor is assigned to your department automatically.",
    ],
  },
  "department-managers": {
    key: "department-managers",
    title: "Import Department Managers",
    description:
      "Upload a .xlsx file to create department manager accounts in bulk. The first row must be the header row.",
    endpoint: "/department-manager/import",
    columns: [
      { name: "fullName" },
      { name: "email" },
      { name: "phone" },
      { name: "dateOfBirth", type: "date", description: "yyyy-MM-dd or Excel date" },
      { name: GENDER_ENUM, type: "enum" },
      { name: "address" },
      { name: "employeeCode" },
      { name: "departmentName", description: "Must match an existing department" },
      { name: "avatarUrl", description: "Optional, public image URL" },
    ],
    notes: [
      "Maximum 500 data rows per file.",
      "The department name must already exist.",
    ],
  },
};

export const EXCEL_MIME_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export function isExcelFile(file: File): boolean {
  return file.name.toLowerCase().endsWith(".xlsx");
}

function extractErrors(payload: unknown): string[] {
  if (payload == null) return [];
  const data = (payload as { data?: unknown }).data;
  if (Array.isArray(data)) {
    return data.filter((item): item is string => typeof item === "string");
  }
  if (typeof data === "string" && data.trim() !== "") {
    return [data];
  }
  return [];
}

function extractMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object") {
    const message = (payload as { message?: unknown }).message;
    if (typeof message === "string" && message.trim() !== "") {
      return message;
    }
  }
  return fallback;
}

export async function importExcel(
  entity: ImportEntity,
  file: File
): Promise<ExcelImportResult> {
  if (!isExcelFile(file)) {
    return {
      ok: false,
      message: "Invalid file type",
      errors: ["Please upload an Excel file (.xlsx)."],
    };
  }

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await api.post<ApiResponse<unknown>>(
      IMPORT_SPECS[entity].endpoint,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    const body = res.data;
    if (body?.success === false) {
      return {
        ok: false,
        message: extractMessage(body, "Excel validation failed"),
        errors: extractErrors(body),
      };
    }

    return {
      ok: true,
      message: extractMessage(body, "Import completed successfully"),
      errors: [],
    };
  } catch (error) {
    const response = (
      error as { response?: { status?: number; data?: unknown } }
    )?.response;
    const errors = extractErrors(response?.data);
    const message = extractMessage(
      response?.data,
      response?.status === 403
        ? "You do not have permission to import data."
        : "Import failed. Please check the file and try again."
    );

    return {
      ok: false,
      message,
      errors: errors.length > 0 ? errors : [message],
    };
  }
}
