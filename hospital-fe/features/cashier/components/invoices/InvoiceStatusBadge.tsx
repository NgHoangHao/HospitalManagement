import {
    InvoiceStatus,
    PaymentStatus,
} from '@/features/cashier/types/invoice';

interface InvoiceStatusBadgeProps {
    status:
        | InvoiceStatus
        | PaymentStatus;
}

const STYLES: Record<
    InvoiceStatus | PaymentStatus,
    string
> = {
    Paid: 'bg-emerald-100/80 text-emerald-600',
    Partial: 'bg-sky-100/80 text-sky-600',
    Pending: 'bg-amber-100/80 text-amber-600',
    Overdue: 'bg-rose-100/80 text-rose-600',
  'Awaiting cash': 'bg-amber-100/80 text-amber-700',
    Unpaid: 'bg-rose-100/80 text-rose-600',
    Cancelled: 'bg-gray-100 text-gray-500',
    Refunded: 'bg-violet-100/80 text-violet-600',
    Failed: 'bg-rose-100/80 text-rose-600',
};

export function InvoiceStatusBadge({
    status,
}: InvoiceStatusBadgeProps) {

    return (
        <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-[12px] font-bold ${
                STYLES[status] ?? 'bg-gray-100 text-gray-500'
            }`}
        >
            {status}
        </span>
    );
}
