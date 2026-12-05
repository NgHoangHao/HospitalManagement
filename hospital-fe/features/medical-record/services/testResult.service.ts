import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  PageResponse,
  TestResult,
  TestResultCreatePayload,
  TestResultPageRequest,
  TestResultUpdatePayload,
} from "../types";

function extractApiError(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) {
      return response.data.message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export const testResultService = {
  async getPage(request: TestResultPageRequest = {}): Promise<PageResponse<TestResult>> {
    const payload = {
      page: request.page ?? 1,
      size: request.size ?? 20,
      sortDirection: request.sortDirection ?? "DESC",
      search: request.search?.trim() || undefined,
      filter: request.filter && Object.keys(request.filter).length > 0 ? request.filter : undefined,
    };
    try {
      const res = await api.post<ApiResponse<PageResponse<TestResult>>>("/test-results/page", payload);
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load test results"));
    }
  },

  async getById(testResultId: string): Promise<TestResult> {
    try {
      const res = await api.get<ApiResponse<TestResult>>(`/test-results/${testResultId}`);
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load the test result"));
    }
  },

  async getByRecord(recordId: string): Promise<TestResult[]> {
    try {
      const res = await api.get<ApiResponse<TestResult[]>>(`/test-results/record/${recordId}`);
      return res.data.data ?? [];
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to load test results"));
    }
  },

  async create(payload: TestResultCreatePayload): Promise<TestResult> {
    try {
      if (payload.image) {
        const formData = new FormData();
        formData.append("medicalRecordId", payload.medicalRecordId);
        formData.append("testName", payload.testName);
        if (payload.testType) {
          formData.append("testType", payload.testType);
        }
        if (payload.testDate) {
          formData.append("testDate", payload.testDate);
        }
        if (payload.interpretation) {
          formData.append("interpretation", payload.interpretation);
        }
        formData.append("items", JSON.stringify(payload.items));
        formData.append("image", payload.image);

        const res = await api.post<ApiResponse<TestResult>>("/test-results", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        return res.data.data;
      }

      const { image: _ignored, ...jsonPayload } = payload;
      const res = await api.post<ApiResponse<TestResult>>("/test-results", jsonPayload);
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to create the test result"));
    }
  },

  async update(testResultId: string, payload: TestResultUpdatePayload): Promise<TestResult> {
    try {
      const res = await api.put<ApiResponse<TestResult>>(`/test-results/${testResultId}`, payload);
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to update the test result"));
    }
  },

  async verify(testResultId: string): Promise<TestResult> {
    try {
      const res = await api.post<ApiResponse<TestResult>>(`/test-results/${testResultId}/verify`);
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to verify the test result"));
    }
  },

  async cancel(testResultId: string, reason: string): Promise<TestResult> {
    try {
      const res = await api.post<ApiResponse<TestResult>>(`/test-results/${testResultId}/cancel`, {
        reason,
      });
      return res.data.data;
    } catch (error) {
      throw new Error(extractApiError(error, "Failed to cancel the test result"));
    }
  },
};
