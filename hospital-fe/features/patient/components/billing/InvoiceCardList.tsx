"use client";

import React from "react";
import {
  Banknote,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Loader2,
  Maximize2,
  QrCode,
  Receipt,
  Stethoscope,
  XCircle,
} from "lucide-react";
import { PatientInvoiceDTO } from "../../types";
import { isUnpaidStatus } from "../../hooks/usePatientBilling";
import { formatBillingDateTime, formatVndAmount } from "./BillingHeader";

interface InvoiceCardListProps {
  loading: boolean;
  invoices: PatientInvoiceDTO[];
  page: number;
  totalPages: number;
  totalElements: number;
  qrLoadingId: string | null;
  qrByInvoiceId: Record<string, string>;
  qrLoadingIds: Record<string, boolean>;
  onPageChange: React.Dispatch<React.SetStateAction<number>>;
  onViewDetail: (inv: PatientInvoiceDTO) => void;
  onViewService: (inv: PatientInvoiceDTO) => void;
  onPayQrCode: (inv: PatientInvoiceDTO) => void;
}

function getStatusBadge(inv: PatientInvoiceDTO) {
  const s = (inv.status || "").toUpperCase();
  if (s === "PAID") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Đã thanh toán
      </span>
    );
  }
  if (s === "AWAITING_CASH" || (isUnpaidStatus(s) && inv.preferredPaymentMethod === "CASH")) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">
        <Banknote className="w-3.5 h-3.5" />
        Tiền mặt tại quầy
      </span>
    );
  }
  if (isUnpaidStatus(s) && inv.preferredPaymentMethod === "BANK_TRANSFER") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
        <QrCode className="w-3.5 h-3.5" />
        Chờ quét mã QR
      </span>
    );
  }
  if (isUnpaidStatus(s)) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
        <Clock className="w-3.5 h-3.5" />
        Chờ thu ngân
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
      <XCircle className="w-3.5 h-3.5" />
      {s || "Unknown"}
    </span>
  );
}

export function InvoiceCardList({
  loading,
  invoices,
  page,
  totalPages,
  totalElements,
  qrLoadingId,
  qrByInvoiceId,
  qrLoadingIds,
  onPageChange,
  onViewDetail,
  onViewService,
  onPayQrCode,
}: InvoiceCardListProps) {
  if (loading) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-teal-600" />
        <span>Đang tải danh sách hóa đơn...</span>
      </div>
    );
  }

  if (invoices.length === 0) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
        <CreditCard className="w-10 h-10 text-slate-300 mx-auto" />
        <h3 className="font-bold text-slate-700">Chưa có hóa đơn nào</h3>
        <p className="text-xs text-slate-400">
          Các hóa đơn sau khi bác sĩ hoàn thành khám sẽ tự động hiển thị tại đây.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {invoices.map((inv) => {
        const unpaid = isUnpaidStatus(inv.status);
        const isQrMode = unpaid && inv.preferredPaymentMethod === "BANK_TRANSFER";
        const isCashMode =
          unpaid &&
          (inv.status === "AWAITING_CASH" || inv.preferredPaymentMethod === "CASH");
        const inlineQrUrl = qrByInvoiceId[inv.invoiceId];
        const inlineQrLoading = Boolean(qrLoadingIds[inv.invoiceId]);
        const transferContent = `HD ${inv.invoiceId.slice(0, 8)}`;

        return (
          <div
            key={inv.invoiceId}
            className={`bg-white rounded-3xl border p-5 sm:p-6 shadow-xs transition-all space-y-4 ${
              isQrMode
                ? "border-teal-400 ring-2 ring-teal-100"
                : isCashMode
                ? "border-sky-300 ring-1 ring-sky-100"
                : unpaid
                ? "border-amber-300 ring-1 ring-amber-100"
                : "border-slate-200/80 hover:border-teal-300"
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              {/* Invoice Summary Info */}
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {getStatusBadge(inv)}
                  <span className="text-xs text-slate-500 font-mono font-semibold">
                    Code:{" "}
                    {inv.invoiceCode ||
                      `INV-${inv.invoiceId.slice(0, 8).toUpperCase()}`}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base">
                  Invoice{" "}
                  {inv.invoiceCode ||
                    `#${inv.invoiceId.slice(0, 8).toUpperCase()}`}
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                  <div className="bg-slate-50 px-3 py-2 rounded-xl">
                    <span className="text-[10px] text-slate-400 block">
                      Ngày tạo
                    </span>
                    <span className="font-semibold text-slate-700">
                      {formatBillingDateTime(inv.createdAt)}
                    </span>
                  </div>
                  <div className="bg-slate-50 px-3 py-2 rounded-xl">
                    <span className="text-[10px] text-slate-400 block">
                      Tạm tính
                    </span>
                    <span className="font-semibold text-slate-700">
                      {formatVndAmount(inv.totalAmount)}
                    </span>
                  </div>
                  <div className="bg-slate-50 px-3 py-2 rounded-xl">
                    <span className="text-[10px] text-slate-400 block">
                      Giảm giá / VAT
                    </span>
                    <span className="font-semibold text-slate-700">
                      -{Number(inv.discountAmount ?? 0).toLocaleString("en-US")} /
                      +{Number(inv.vat ?? 0).toLocaleString("en-US")}
                    </span>
                  </div>
                  <div className="bg-slate-50 px-3 py-2 rounded-xl">
                    <span className="text-[10px] text-slate-400 block">
                      Tổng thanh toán
                    </span>
                    <span
                      className={`font-black ${
                        unpaid ? "text-rose-600" : "text-teal-700"
                      }`}
                    >
                      {formatVndAmount(inv.grandTotal ?? inv.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap md:flex-col items-center md:items-stretch justify-end gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 md:min-w-[180px]">
                <button
                  type="button"
                  onClick={() => onViewDetail(inv)}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Receipt className="w-3.5 h-3.5 text-teal-600" />
                  <span>Xem hóa đơn</span>
                </button>

                <button
                  type="button"
                  onClick={() => onViewService(inv)}
                  className="px-4 py-2 rounded-xl border border-teal-200 bg-teal-50/60 hover:bg-teal-100/80 text-teal-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  <span>Xem dịch vụ</span>
                </button>

                {isQrMode && (
                  <button
                    type="button"
                    disabled={qrLoadingId === inv.invoiceId}
                    onClick={() => onPayQrCode(inv)}
                    className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold shadow-sm shadow-teal-600/20 flex items-center justify-center gap-1.5 transition-all"
                  >
                    {qrLoadingId === inv.invoiceId ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Maximize2 className="w-3.5 h-3.5" />
                    )}
                    <span>Mở trang QR lớn</span>
                  </button>
                )}
              </div>
            </div>

            {/* Cashier-driven Payment Banner / Inline Live VietQR */}
            {isQrMode && (
              <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4 flex flex-col sm:flex-row items-center gap-5">
                <div className="w-44 h-44 shrink-0 rounded-2xl bg-white border border-teal-100 p-2 flex items-center justify-center shadow-xs">
                  {inlineQrLoading ? (
                    <div className="flex flex-col items-center gap-2 text-[11px] text-slate-500">
                      <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
                      <span>Đang tạo QR...</span>
                    </div>
                  ) : inlineQrUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={inlineQrUrl}
                      alt="VietQR thanh toán hóa đơn"
                      className="w-full h-full object-contain rounded-xl"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPayQrCode(inv)}
                      className="text-xs font-semibold text-teal-700 underline"
                    >
                      Bấm để tải mã QR
                    </button>
                  )}
                </div>

                <div className="flex-1 space-y-1.5 text-center sm:text-left">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-800">
                    <QrCode className="w-4 h-4 text-teal-600" />
                    <span>Thu ngân đã mở thanh toán chuyển khoản VietQR</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Mở ứng dụng ngân hàng và quét mã QR bên cạnh để thanh toán. Hệ thống sẽ tự động cập nhật trạng thái <strong>Đã thanh toán</strong> ngay sau khi nhận tiền.
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 pt-1 text-xs">
                    <span>
                      Nội dung CK:{" "}
                      <strong className="font-mono text-teal-800">{transferContent}</strong>
                    </span>
                    <span>
                      Số tiền:{" "}
                      <strong className="text-rose-600">
                        {formatVndAmount(inv.grandTotal ?? inv.totalAmount)}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            )}

            {isCashMode && (
              <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 flex items-start gap-3 text-xs text-sky-900">
                <Banknote className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Thanh toán tiền mặt tại quầy</p>
                  <p className="text-sky-800/90 mt-0.5">
                    Vui lòng thanh toán trực tiếp số tiền{" "}
                    <strong>{formatVndAmount(inv.grandTotal ?? inv.totalAmount)}</strong> tại quầy thu ngân. Hóa đơn sẽ tự động cập nhật sang <strong>Đã thanh toán</strong> sau khi thu ngân xác nhận.
                  </p>
                </div>
              </div>
            )}

            {unpaid && !isQrMode && !isCashMode && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-3 text-xs text-amber-900">
                <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Đang chờ thu ngân chọn phương thức thanh toán</p>
                  <p className="text-amber-800/90 mt-0.5">
                    Vui lòng đến quầy thu ngân. Khi thu ngân chọn <strong>Chuyển khoản QR</strong> hoặc <strong>Tiền mặt</strong>, màn hình này sẽ tự động cập nhật.
                  </p>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
          <span>
            Trang <strong className="text-slate-800">{page}</strong> /{" "}
            <strong className="text-slate-800">{totalPages}</strong> (
            {totalElements} hóa đơn)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange((p) => Math.max(1, p - 1))}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange((p) => Math.min(totalPages, p + 1))}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
