"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Printer,
  Download,
  CheckCircle2,
  Clock,
  QrCode,
  Building2,
  Receipt,
  FileCheck,
} from "lucide-react";
import { patientService } from "@/patient/services/patientService";
import { Invoice } from "@/patient/types";
import { QRPaymentModal } from "@/components/patient/payment/QRPaymentModal";

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const invoiceId = params.invoiceId as string;

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  useEffect(() => {
    patientService.getInvoiceById(invoiceId).then((data) => {
      setInvoice(data || null);
      setLoading(false);
    });
  }, [invoiceId]);

  const handlePaymentSuccess = async () => {
    setIsQrModalOpen(false);
    await patientService.payInvoice(invoiceId);
    // Reload invoice
    const updated = await patientService.getInvoiceById(invoiceId);
    setInvoice(updated || null);
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">Đang tải chi tiết hóa đơn viện phí...</p>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="max-w-md mx-auto py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
        <Receipt className="w-12 h-12 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Không tìm thấy hóa đơn</h2>
        <p className="text-xs text-slate-500">Mã hóa đơn không tồn tại hoặc đã bị xóa khỏi hệ thống.</p>
        <Link
          href="/patient/billing"
          className="inline-block px-5 py-2.5 bg-teal-600 text-white rounded-2xl text-xs font-bold"
        >
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/patient/billing"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Viện phí & Hóa đơn</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>In phiếu</span>
          </button>
        </div>
      </div>

      {/* Main Electronic Invoice Paper */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-10 space-y-8 relative overflow-hidden">
        {/* Paid Watermark Stamp */}
        {invoice.status === "PAID" && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-10 rotate-[-25deg] select-none">
            <span className="text-7xl sm:text-8xl font-black text-emerald-800 border-8 border-emerald-800 p-4 rounded-3xl">
              ĐÃ THANH TOÁN
            </span>
          </div>
        )}

        {/* Invoice Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b-2 border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white font-black text-base shadow-xs">
                M
              </div>
              <div>
                <h2 className="font-extrabold text-base text-slate-900 tracking-tight">
                  BỆNH VIỆN QUỐC TẾ MEDLINK
                </h2>
                <p className="text-[11px] text-slate-400">Trực thuộc Trường Đại học Quốc tế Miền Đông (EIU)</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-2">Đường Nam Kỳ Khởi Nghĩa, P. Hòa Phú, TP. Thủ Dầu Một, Bình Dương</p>
          </div>

          <div className="text-left sm:text-right space-y-1">
            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              HÓA ĐƠN ĐIỆN TỬ
            </span>
            <p className="font-mono font-bold text-sm text-slate-800">{invoice.code}</p>
            <p className="text-xs text-slate-400">Ngày phát hành: {invoice.createdAt}</p>
          </div>
        </div>

        {/* Invoice Title & Type */}
        <div className="text-center space-y-1">
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 uppercase">
            {invoice.title}
          </h1>
          <p className="text-xs text-teal-700 font-semibold">
            {invoice.type === "INITIAL" ? "Giai đoạn 1: Phí khám ban đầu" : "Giai đoạn 2: Quyết toán viện phí & Đơn thuốc"}
          </p>
        </div>

        {/* Patient & Doctor metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
          <div className="space-y-1">
            <p><strong>Bệnh nhân:</strong> {invoice.patientName}</p>
            <p><strong>Mã hồ sơ:</strong> {invoice.patientId}</p>
            <p><strong>Đối tượng:</strong> BHYT / Khám dịch vụ</p>
          </div>
          <div className="space-y-1">
            <p><strong>Khoa khám:</strong> {invoice.departmentName || "Đa khoa"}</p>
            <p><strong>Bác sĩ phụ trách:</strong> {invoice.doctorName || "Hệ thống"}</p>
            <p>
              <strong>Trạng thái: </strong>
              <span className={invoice.status === "PAID" ? "text-emerald-700 font-bold" : "text-amber-700 font-bold"}>
                {invoice.status === "PAID" ? "Đã thanh toán đầy đủ" : "Chờ thanh toán qua VietQR"}
              </span>
            </p>
          </div>
        </div>

        {/* Itemized Table */}
        <div className="space-y-3">
          <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
            Bảng Kê Chi Tiết Các Khoản Chi Phí
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b-2 border-slate-200 text-slate-500">
                  <th className="py-2.5 font-bold">STT</th>
                  <th className="py-2.5 font-bold">Nội dung chi phí / Tên thuốc</th>
                  <th className="py-2.5 font-bold text-center">Phân loại</th>
                  <th className="py-2.5 font-bold text-center">Số lượng</th>
                  <th className="py-2.5 font-bold text-right">Đơn giá</th>
                  <th className="py-2.5 font-bold text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoice.items.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="py-3 text-slate-400">{idx + 1}</td>
                    <td className="py-3 font-semibold text-slate-800">{item.name}</td>
                    <td className="py-3 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                        {item.category === "CONSULTATION"
                          ? "Khám bệnh"
                          : item.category === "LAB_TEST"
                          ? "Xét nghiệm / CĐHA"
                          : "Thuốc kê đơn"}
                      </span>
                    </td>
                    <td className="py-3 text-center font-medium">{item.quantity}</td>
                    <td className="py-3 text-right text-slate-600">
                      {item.unitPrice.toLocaleString("vi-VN")} đ
                    </td>
                    <td className="py-3 text-right font-bold text-slate-900">
                      {item.totalPrice.toLocaleString("vi-VN")} đ
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Total Summary Breakdown */}
        <div className="pt-4 border-t-2 border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="text-xs text-slate-500 space-y-1">
            {invoice.status === "PAID" && (
              <>
                <p className="flex items-center gap-1 text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  Giao dịch hoàn tất lúc {invoice.paidAt}
                </p>
                <p>Phương thức: {invoice.paymentMethod}</p>
              </>
            )}
          </div>

          <div className="text-right space-y-1 w-full sm:w-auto">
            <span className="text-xs text-slate-400 block">Tổng thanh toán:</span>
            <span className="text-2xl sm:text-3xl font-black text-rose-600">
              {invoice.totalAmount.toLocaleString("vi-VN")} đ
            </span>
          </div>
        </div>

        {/* Action button if pending */}
        {invoice.status === "PENDING" && (
          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsQrModalOpen(true)}
              className="w-full py-4 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-xl shadow-amber-600/30 flex items-center justify-center gap-2 transition-all"
            >
              <QrCode className="w-5 h-5" />
              <span>Quét Mã VietQR Thanh Toán Hóa Đơn Này Ngay</span>
            </button>
          </div>
        )}
      </div>

      {/* QR Payment Modal */}
      <QRPaymentModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
        amount={invoice.totalAmount}
        invoiceCode={invoice.code}
        title={invoice.title}
        patientName={invoice.patientName}
        isFinalPayment={invoice.type === "FINAL"}
      />
    </div>
  );
}
