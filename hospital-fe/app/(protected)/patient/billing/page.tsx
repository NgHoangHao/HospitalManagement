"use client";

import React from "react";
import { usePatientBilling } from "@/features/patient/hooks/usePatientBilling";
import { BillingHeader } from "@/features/patient/components/billing/BillingHeader";
import { BillingFilterTabs } from "@/features/patient/components/billing/BillingFilterTabs";
import { InvoiceCardList } from "@/features/patient/components/billing/InvoiceCardList";
import { PaymentDetailsModal } from "@/features/patient/components/billing/PaymentDetailsModal";
import { ServiceListModal } from "@/features/patient/components/billing/ServiceListModal";

export default function PatientBillingPage() {
  const {
    filteredInvoices,
    statusFilter,
    loading,
    page,
    setPage,
    totalPages,
    totalElements,
    detailInvoice,
    setDetailInvoice,
    serviceInvoice,
    setServiceInvoice,
    qrLoadingId,
    closedAppointments,
    closingId,
    choosingMethodId,
    appointmentStatus,
    handleTabChange,
    handlePayQrCode,
    handleConfirmClosure,
    handleChooseMethod,
  } = usePatientBilling();

  return (
    <div className="space-y-6">
      <BillingHeader />

      <BillingFilterTabs
        statusFilter={statusFilter}
        onTabChange={handleTabChange}
      />

      <InvoiceCardList
        loading={loading}
        invoices={filteredInvoices}
        page={page}
        totalPages={totalPages}
        totalElements={totalElements}
        qrLoadingId={qrLoadingId}
        closingId={closingId}
        choosingMethodId={choosingMethodId}
        closedAppointments={closedAppointments}
        appointmentStatus={appointmentStatus}
        onPageChange={setPage}
        onViewDetail={setDetailInvoice}
        onViewService={setServiceInvoice}
        onConfirmClosure={handleConfirmClosure}
        onChooseMethod={handleChooseMethod}
        onPayQrCode={handlePayQrCode}
      />

      <PaymentDetailsModal
        invoice={detailInvoice}
        onClose={() => setDetailInvoice(null)}
      />

      <ServiceListModal
        invoice={serviceInvoice}
        onClose={() => setServiceInvoice(null)}
      />
    </div>
  );
}
