import {
    InvoiceStatus,
    PaymentStatus,
} from '@/features/cashier/types/invoice';

interface InvoiceStatusBadgeProps {
    status:
        | InvoiceStatus
        | PaymentStatus;
}

export function InvoiceStatusBadge({
    status,
}: InvoiceStatusBadgeProps) {

    const styles: Record<
        string,
        string
    > = {
        Paid: 'bg-emerald-100/80 text-emerald-600',
        Pending: 'bg-amber-100/80 text-amber-600',
        Overdue: 'bg-rose-100/80 text-rose-600',
        Unpaid: 'bg-rose-100/80 text-rose-600',
    };

    return (
        <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-[12px] font-bold ${
                styles[status]
            }`}
        >
            {status}
        </span>
    );
}