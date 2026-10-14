"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  AlertCircle,
  User,
  CreditCard,
  Calendar,
  MapPin,
  Mail,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { RegisterBrand } from "../../RegisterBrand";
import { useKycStore } from "@/lib/stores/useKycStore";
import { authService } from "@/auth/services/auth.service";
import { toast } from "sonner";

export function KycForm() {
  const router = useRouter();
  const { email, extractedData, clearStore } = useKycStore();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const fullName = extractedData?.fullName || "";
  const citizenId = extractedData?.citizenId || extractedData?.identityCard || "";
  const dateOfBirth = extractedData?.dateOfBirth || extractedData?.dob || "";
  const gender = extractedData?.gender || "OTHER";
  const address = extractedData?.address || "";

  const handleConfirmRegistration = async () => {
    if (!email) {
      setServerError("Không tìm thấy thông tin email đăng ký. Vui lòng quay lại bước đăng ký ban đầu.");
      return;
    }

    if (!citizenId || !fullName) {
      setServerError("Thông tin CCCD chưa đầy đủ. Vui lòng quét lại thẻ CCCD.");
      return;
    }

    setSubmitting(true);
    setServerError(null);

    try {
      const response = await authService.registerPatientAfterVerify({
        email,
        fullName,
        dateOfBirth,
        gender: gender as "MALE" | "FEMALE" | "OTHER",
        address,
        citizenId,
      });

      toast.success(response.message || "Đăng ký thành công! Vui lòng đăng nhập.");
      clearStore();
      router.push("/login");
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Đăng ký thất bại. Vui lòng thử lại.";
      setServerError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const getGenderLabel = (g: string) => {
    if (g === "MALE") return "Nam";
    if (g === "FEMALE") return "Nữ";
    return "Khác";
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-md">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/register/kyc/scan")}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 -ml-2"
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Quét lại CCCD
        </Button>
        <RegisterBrand />
      </div>

      <div className="space-y-1 text-center">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
          Xác Nhận Thông Tin Đăng Ký
        </h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Thông tin được trích xuất tự động từ thẻ CCCD của bạn. Vui lòng kiểm tra lại trước khi hoàn tất đăng ký.
        </p>
      </div>

      {/* Verified from CCCD Badge */}
      <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-teal-50/80 border border-teal-200/80 text-xs font-semibold text-[#2fa79d]">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>Thông tin định danh CCCD đã được trích xuất thành công (Chế độ chỉ đọc).</span>
      </div>

      {/* Server Error Alert */}
      {serverError && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Read-only Information Display */}
      <div className="space-y-3.5">
        {/* Full Name */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white border border-slate-200/60 flex items-center justify-center text-slate-500">
              <User className="h-4 w-4 text-[#38BDB3]" />
            </div>
            <div>
              <span className="block text-[11px] font-medium text-slate-400">Họ và tên</span>
              <span className="text-sm font-bold text-slate-800 uppercase">
                {fullName || "—"}
              </span>
            </div>
          </div>
          <Lock className="h-3.5 w-3.5 text-slate-400" />
        </div>

        {/* Citizen ID */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white border border-slate-200/60 flex items-center justify-center text-slate-500">
              <CreditCard className="h-4 w-4 text-[#38BDB3]" />
            </div>
            <div>
              <span className="block text-[11px] font-medium text-slate-400">Số CCCD / Định danh</span>
              <span className="text-sm font-bold text-slate-800 tracking-wider">
                {citizenId || "—"}
              </span>
            </div>
          </div>
          <Lock className="h-3.5 w-3.5 text-slate-400" />
        </div>

        {/* DOB & Gender Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-white border border-slate-200/60 flex items-center justify-center text-slate-500">
                <Calendar className="h-4 w-4 text-[#38BDB3]" />
              </div>
              <div>
                <span className="block text-[11px] font-medium text-slate-400">Ngày sinh</span>
                <span className="text-sm font-semibold text-slate-800">
                  {dateOfBirth || "—"}
                </span>
              </div>
            </div>
            <Lock className="h-3.5 w-3.5 text-slate-400" />
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-white border border-slate-200/60 flex items-center justify-center text-slate-500">
                <User className="h-4 w-4 text-[#38BDB3]" />
              </div>
              <div>
                <span className="block text-[11px] font-medium text-slate-400">Giới tính</span>
                <span className="text-sm font-semibold text-slate-800">
                  {getGenderLabel(gender)}
                </span>
              </div>
            </div>
            <Lock className="h-3.5 w-3.5 text-slate-400" />
          </div>
        </div>

        {/* Address */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white border border-slate-200/60 flex items-center justify-center text-slate-500">
              <MapPin className="h-4 w-4 text-[#38BDB3]" />
            </div>
            <div>
              <span className="block text-[11px] font-medium text-slate-400">Nơi thường trú / Địa chỉ</span>
              <span className="text-sm font-medium text-slate-800">
                {address || "—"}
              </span>
            </div>
          </div>
          <Lock className="h-3.5 w-3.5 text-slate-400" />
        </div>

        {/* Registered Email */}
        {email && (
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-white border border-slate-200/60 flex items-center justify-center text-slate-500">
                <Mail className="h-4 w-4 text-[#38BDB3]" />
              </div>
              <div>
                <span className="block text-[11px] font-medium text-slate-400">Email đăng ký</span>
                <span className="text-sm font-medium text-slate-800">
                  {email}
                </span>
              </div>
            </div>
            <Lock className="h-3.5 w-3.5 text-slate-400" />
          </div>
        )}
      </div>

      {/* Confirmation CTA */}
      <div className="pt-2 space-y-3">
        <Button
          type="button"
          onClick={handleConfirmRegistration}
          disabled={submitting || !citizenId}
          className="w-full h-12 rounded-full bg-[#38BDB3] hover:bg-[#2fa79d] text-white font-bold text-sm shadow-md transition-all disabled:opacity-50"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Đang xác nhận thông tin...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              Xác Nhận Thông Tin & Hoàn Tất Đăng Ký
            </span>
          )}
        </Button>

        <p className="text-center text-[11px] text-slate-400">
          Bằng việc nhấn xác nhận, bạn xác nhận thông tin trên là chính xác và trùng khớp với CCCD của bạn.
        </p>
      </div>
    </div>
  );
}
