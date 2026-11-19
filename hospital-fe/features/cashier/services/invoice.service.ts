import { api } from '@/lib/axios';
import { ApiResponse } from '@/components/types/ApiResponse';
import {
    Invoice,
    InvoiceDetailDTO,
    InvoiceStatsDTO,
    InvoiceSummaryDTO,
    SERVER_STATUS_LABEL,
    formatCurrency,
} from '@/features/cashier/types/invoice';

export interface PageResponse<T> {
    data: T[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    isLast: boolean;
}

export interface InvoicePageQuery {
    page?: number;
    size?: number;
    search?: string;
    status?: string;
    fromDate?: string;
    toDate?: string;
    patientId?: string;
}

export interface ConfirmCashPaymentPayload {
    amount: number;
    reference?: string;
    note?: string;
}

function extractApiError(error: unknown, fallback: string): string {
    if (typeof error === 'object' && error !== null && 'response' in error) {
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

function toInvoice(dto: InvoiceSummaryDTO): Invoice {
    const created = dto.createdAt ? new Date(dto.createdAt) : null;
    const valid = created !== null && !Number.isNaN(created.getTime());
    const status = SERVER_STATUS_LABEL[dto.status] ?? 'Pending';

    return {
        id: dto.invoiceId,
        invoiceCode: dto.invoiceCode,
        date: valid ? created.toISOString() : '',
        patientId: dto.patientId,
        patient: dto.patientName ?? 'Unknown patient',
        department: '',
        amount: formatCurrency(dto.grandTotal),
        paidAmount: formatCurrency(dto.paidAmount),
        status,
        paymentStatus: dto.status === 'PAID' ? 'Paid' : 'Unpaid',
        preferredPaymentMethod: dto.preferredPaymentMethod,
        serviceCount: dto.serviceCount,
    };
}

export const invoiceService = {
    async getPage(query: InvoicePageQuery = {}): Promise<PageResponse<Invoice>> {
        const filter: Record<string, string> = {};
        if (query.status && query.status !== 'All') filter.status = query.status;
        if (query.fromDate) filter.fromDate = query.fromDate;
        if (query.toDate) filter.toDate = query.toDate;
        if (query.patientId) filter.patientId = query.patientId;

        try {
            const res = await api.post<ApiResponse<PageResponse<InvoiceSummaryDTO>>>(
                '/invoices/page',
                {
                    page: query.page ?? 1,
                    size: query.size ?? 10,
                    sortDirection: 'DESC',
                    search: query.search?.trim() || undefined,
                    filter: Object.keys(filter).length > 0 ? filter : undefined,
                }
            );
            const page = res.data.data;
            return { ...page, data: (page.data ?? []).map(toInvoice) };
        } catch (error) {
            throw new Error(extractApiError(error, 'Failed to load invoices'));
        }
    },

    async getById(invoiceId: string): Promise<InvoiceDetailDTO> {
        try {
            const res = await api.get<ApiResponse<InvoiceDetailDTO>>(`/invoices/${invoiceId}`);
            return res.data.data;
        } catch (error) {
            throw new Error(extractApiError(error, 'Failed to load the invoice'));
        }
    },

    async getStats(): Promise<InvoiceStatsDTO> {
        try {
            const res = await api.get<ApiResponse<InvoiceStatsDTO>>('/invoices/stats');
            return res.data.data;
        } catch (error) {
            throw new Error(extractApiError(error, 'Failed to load invoice statistics'));
        }
    },

    /**
     * The cashier decides how a newly generated invoice will be settled.
     * CASH moves the invoice to AWAITING_CASH so the counter can collect it;
     * BANK_TRANSFER leaves it PENDING for the patient's QR payment.
     * The choice may still be changed while the invoice is unpaid.
     */
    async choosePaymentMethod(
        invoiceId: string,
        method: 'CASH' | 'BANK_TRANSFER'
    ): Promise<InvoiceDetailDTO> {
        try {
            const res = await api.post<ApiResponse<InvoiceDetailDTO>>(
                `/invoices/${invoiceId}/payment-method`,
                { method }
            );
            return res.data.data;
        } catch (error) {
            throw new Error(extractApiError(error, 'Failed to set the payment method'));
        }
    },

    /**
     * Confirms the cash payment a patient hands over at the counter.
     * The backend records it as CASH and only accepts invoices the patient
     * routed to the cashier (AWAITING_CASH, or PARTIAL after cash payments).
     */
    async confirmCashPayment(
        invoiceId: string,
        payload: ConfirmCashPaymentPayload
    ): Promise<InvoiceDetailDTO> {
        try {
            const res = await api.put<ApiResponse<InvoiceDetailDTO>>(
                `/invoices/${invoiceId}`,
                payload
            );
            return res.data.data;
        } catch (error) {
            throw new Error(extractApiError(error, 'Failed to confirm the cash payment'));
        }
    },

    async cancel(invoiceId: string, reason?: string): Promise<InvoiceDetailDTO> {
        try {
            const res = await api.post<ApiResponse<InvoiceDetailDTO>>(
                `/invoices/${invoiceId}/cancel`,
                undefined,
                { params: reason ? { reason } : undefined }
            );
            return res.data.data;
        } catch (error) {
            throw new Error(extractApiError(error, 'Failed to cancel the invoice'));
        }
    },
};
