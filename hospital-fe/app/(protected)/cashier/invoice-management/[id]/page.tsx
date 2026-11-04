import { InvoiceDetailPage } from "@/features/cashier/components/invoices/detail/InvoiceDetailPage";

interface InvoiceDetailRouteProps {
  params: Promise<{ id: string }>;
}

export default async function InvoiceDetailRoute({ params }: InvoiceDetailRouteProps) {
  const { id } = await params;

  return <InvoiceDetailPage invoiceId={id} />;
}
