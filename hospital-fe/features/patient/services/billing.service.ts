import { api } from "@/lib/axios";
import { tokenManager } from "@/lib/token-manager";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  Invoice,
  PatientInvoiceDTO,
  InvoicePageRequest,
  PageResponse,
} from "../types";

export function mapInvoiceDtoToLegacy(dto: PatientInvoiceDTO): Invoice {
  const status =
    dto.status === "PAID"
      ? "PAID"
      : dto.status === "CANCELLED"
      ? "CANCELLED"
      : "PENDING";

  return {
    id: dto.invoiceId,
    code:
      dto.invoiceCode || `INV-${dto.invoiceId.slice(0, 8).toUpperCase()}`,
    appointmentId: "",
    patientId: dto.patientId || "",
    patientName: "",
    type: "FINAL",
    title: `Medical Invoice ${dto.invoiceCode || ""}`.trim(),
    totalAmount: Number(dto.grandTotal ?? dto.totalAmount ?? 0),
    status,
    createdAt: dto.createdAt || "",
    items: (dto.details || []).map((d) => ({
      id: d.invoiceDetailId,
      name: d.serviceName || "Medical Service",
      category: "TREATMENT" as const,
      quantity: d.quantity ?? 1,
      unitPrice: Number(d.unitPrice ?? 0),
      totalPrice: Number(d.lineTotal ?? d.unitPrice ?? 0),
    })),
  };
}

export const billingService = {
  async getPendingGrandTotal(): Promise<number> {
    try {
      const res = await api.get<ApiResponse<number>>("/invoices/pending/total");
      return Number(res.data.data ?? 0);
    } catch (error) {
      console.error("Failed to fetch pending invoice grand total:", error);
      return 0;
    }
  },

  /**
   * The patient picks how to pay after closing the visit: BANK_TRANSFER keeps the
   * invoice payable by QR, CASH moves it to the cashier's collection list.
   */
  async choosePaymentMethod(
    invoiceId: string,
    method: "CASH" | "BANK_TRANSFER"
  ): Promise<void> {
    await api.post(
      `/invoices/${encodeURIComponent(invoiceId)}/payment-method`,
      { method }
    );
  },

  async getInvoicesPage(
    request: InvoicePageRequest = {}
  ): Promise<PageResponse<PatientInvoiceDTO>> {
    const page = request.page ?? 1;
    const size = request.size ?? 10;
    const payload: Record<string, unknown> = {
      page,
      size,
      sortDirection: request.sortDirection ?? "DESC",
    };

    if (request.search && request.search.trim()) {
      payload.search = request.search.trim();
    }

    if (request.filter && Object.keys(request.filter).length > 0) {
      payload.filter = request.filter;
    }

    const res = await api.post<
      ApiResponse<PageResponse<PatientInvoiceDTO>>
    >("/invoices/page-by-patient", payload);

    const pageData = res.data.data;
    const dtoList = pageData?.data || [];

    return {
      data: dtoList,
      page: pageData?.page ?? page,
      size: pageData?.size ?? size,
      totalElements: pageData?.totalElements ?? dtoList.length,
      totalPages: pageData?.totalPages ?? 1,
      isLast: pageData?.isLast ?? true,
      totalRecords: pageData?.totalRecords,
    };
  },

  async getInvoiceQRCode(invoiceId: string): Promise<string> {
    const res = await api.get<ApiResponse<string>>(
      `/invoices/${encodeURIComponent(invoiceId)}/qr-code`
    );
    return res.data.data;
  },

  async cancelInvoice(invoiceId: string, reason?: string): Promise<void> {
    await api.post(
      `/invoices/${encodeURIComponent(invoiceId)}/cancel`,
      undefined,
      { params: reason ? { reason } : undefined }
    );
  },

  async confirmInvoicePayment(invoiceId: string): Promise<string> {
    const res = await api.post<ApiResponse<string>>(
      `/invoices/${encodeURIComponent(invoiceId)}/confirm-payment`
    );
    return res.data.data;
  },

  subscribeInvoicePaymentStream(
    invoiceId: string,
    onStatus: (payload: {
      invoiceId?: string;
      status?: string;
      message?: string;
    }) => void
  ): () => void {
    const controller = new AbortController();
    let closed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
    const url = `${baseUrl}/invoices/${encodeURIComponent(invoiceId)}/payment-stream`;

    const connect = async () => {
      if (closed) return;
      try {
        const accessToken = tokenManager.getAccessToken();
        const response = await fetch(url, {
          method: "GET",
          headers: {
            Accept: "text/event-stream",
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          throw new Error(`SSE connection failed: HTTP ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (!closed) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split(/\r?\n\r?\n/);
          buffer = frames.pop() ?? "";

          for (const frame of frames) {
            if (!frame.trim()) continue;
            let eventName = "message";
            const dataLines: string[] = [];

            for (const line of frame.split(/\r?\n/)) {
              if (line.startsWith("event:")) {
                eventName = line.slice(6).trim();
              } else if (line.startsWith("data:")) {
                dataLines.push(line.slice(5).trim());
              }
            }

            if (eventName === "status") {
              let payload: {
                invoiceId?: string;
                status?: string;
                message?: string;
              } = {};
              const rawData = dataLines.join("\n");
              if (rawData) {
                try {
                  payload = JSON.parse(rawData);
                } catch {
                  /* ignore malformed JSON */
                }
              }
              closed = true;
              controller.abort();
              onStatus(payload);
              return;
            }
          }
        }
      } catch {
        /* reconnect below if still active */
      }

      if (!closed) {
        reconnectTimer = setTimeout(connect, 2_000);
      }
    };

    connect();

    return () => {
      closed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      controller.abort();
    };
  },

  async getInvoices(): Promise<Invoice[]> {
    try {
      const res = await this.getInvoicesPage({ page: 1, size: 100 });
      return res.data.map(mapInvoiceDtoToLegacy);
    } catch (error) {
      console.error("Failed to fetch patient invoices:", error);
      return [];
    }
  },

  async getInvoiceById(invoiceId: string): Promise<Invoice | undefined> {
    try {
      const res = await this.getInvoicesPage({ page: 1, size: 100 });
      const found = res.data.find((inv) => inv.invoiceId === invoiceId);
      return found ? mapInvoiceDtoToLegacy(found) : undefined;
    } catch {
      return undefined;
    }
  },

  async payInvoice(invoiceId: string): Promise<boolean> {
    void invoiceId;
    return true;
  },
};

