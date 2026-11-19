"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Clock,
  Loader2,
  QrCode,
  ShieldCheck,
  XCircle,
} from "lucide-react";

interface InvoiceQRPaymentCardProps {
  displayCode: string;
  displayAmount: number | null;
  transferContent: string;
  qrCodeUrl: string | null;
  status: string;
  preferredMethod: "CASH" | "BANK_TRANSFER" | null;
  loading: boolean;
  error: string | null;
}

export function InvoiceQRPaymentCard({
  displayCode,
  displayAmount,
  transferContent,
  qrCodeUrl,
  status,
  preferredMethod,
  loading,
  error,
}: InvoiceQRPaymentCardProps) {
  const isPaid = status === "PAID";
  const isCancelled = status === "CANCELLED";
  const isCash = status === "AWAITING_CASH" || preferredMethod === "CASH";
  const waitingForMethod = !isPaid && !isCancelled && !isCash && preferredMethod !== "BANK_TRANSFER";

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Top navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/patient/billing"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách hóa đơn</span>
        </Link>
      </div>

      {/* Main Payment Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Header */}
        <div
          className={`p-6 text-white flex items-center justify-between ${
            isPaid
              ? "bg-gradient-to-r from-emerald-600 to-teal-600"
              : "bg-gradient-to-r from-teal-700 to-cyan-700"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center">
              {isPaid ? (
                <CheckCircle2 className="w-6 h-6 text-white" />
              ) : isCash ? (
                <Banknote className="w-6 h-6 text-white" />
              ) : (
                <QrCode className="w-6 h-6 text-white" />
              )}
            </div>
            <div>
              <h1 className="font-bold text-lg">
                {isPaid
                  ? "Đã thanh toán hóa đơn"
                  : isCash
                  ? "Thanh toán tiền mặt tại quầy"
                  : "Thanh toán VietQR"}
              </h1>
              <p className="text-xs text-teal-100 font-mono">
                Hóa đơn: {displayCode}
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{isPaid ? "Hoàn tất" : "Tự động cập nhật"}</span>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 text-center">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500 text-xs">
              <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
              <span>Đang tải thông tin thanh toán...</span>
            </div>
          ) : error ? (
            <div className="py-12 space-y-3 text-center">
              <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
              <p className="text-sm font-bold text-rose-700">{error}</p>
            </div>
          ) : isPaid ? (
            <div className="py-8 space-y-3 text-center">
              <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
              <h2 className="text-lg font-bold text-emerald-800">
                Thanh toán thành công!
              </h2>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Hóa đơn <strong className="font-mono">{displayCode}</strong> đã được thanh toán đầy đủ.
              </p>
            </div>
          ) : isCancelled ? (
            <div className="py-10 space-y-3 text-center">
              <XCircle className="w-12 h-12 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-700">Hóa đơn này đã bị hủy.</p>
            </div>
          ) : isCash ? (
            <div className="py-8 space-y-3 text-center">
              <Banknote className="w-12 h-12 text-sky-600 mx-auto" />
              <h2 className="text-base font-bold text-slate-900">
                Thanh toán tiền mặt tại quầy
              </h2>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Thu ngân đã chọn hình thức tiền mặt. Vui lòng thanh toán trực tiếp tại quầy — trang này sẽ tự động cập nhật ngay khi thu ngân xác nhận.
              </p>
            </div>
          ) : waitingForMethod ? (
            <div className="py-10 space-y-3 text-center">
              <Clock className="w-12 h-12 text-amber-500 mx-auto" />
              <h2 className="text-base font-bold text-slate-900">
                Đang chờ thu ngân chọn phương thức thanh toán
              </h2>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Khi thu ngân chọn Chuyển khoản QR, mã QR sẽ tự động xuất hiện ngay tại đây.
              </p>
            </div>
          ) : (
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 flex flex-col items-center">
              {qrCodeUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrCodeUrl}
                  alt="Invoice VietQR"
                  className="w-full max-w-[340px] aspect-square object-contain rounded-xl bg-white p-3 border border-slate-100 shadow-xs"
                />
              ) : (
                <p className="text-xs text-rose-600 py-10">
                  Không tải được mã QR.
                </p>
              )}
              <p className="text-xs text-slate-500 mt-3 max-w-xs">
                Quét mã QR bằng ứng dụng ngân hàng để thanh toán. Trang này sẽ tự động cập nhật ngay khi hệ thống xác nhận giao dịch.
              </p>
            </div>
          )}

          {/* Invoice Summary Box */}
          <div className="space-y-2 text-xs text-left bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div className="flex justify-between py-1 border-b border-slate-200/60">
              <span className="text-slate-500">Mã hóa đơn:</span>
              <span className="font-mono font-bold text-slate-800">
                {displayCode}
              </span>
            </div>
            {transferContent && !isPaid && !isCash && !isCancelled && (
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Nội dung chuyển khoản:</span>
                <span className="font-mono font-bold text-teal-700">
                  {transferContent}
                </span>
              </div>
            )}
            {displayAmount !== null && (
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Tổng số tiền:</span>
                <span
                  className={`font-black text-sm ${
                    isPaid ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {Number(displayAmount).toLocaleString("vi-VN")} ₫
                </span>
              </div>
            )}
          </div>

          {/* Back Button */}
          <div className="pt-2 border-t border-slate-100">
            <Link
              href="/patient/billing"
              className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại danh sách hóa đơn</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
