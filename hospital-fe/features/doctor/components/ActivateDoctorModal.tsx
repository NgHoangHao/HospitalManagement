"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  UserCheck,
  Loader2,
  AlertCircle,
  Building2,
  Stethoscope,
  CheckCircle2,
} from "lucide-react";
import { DoctorListItem, DoctorDetail } from "@/features/admin/types/doctor";
import { activateDoctor } from "@/features/admin/services/doctor.service";
import { AxiosError } from "axios";

export interface ActivateDoctorModalProps {
  isOpen: boolean;
  doctor: DoctorListItem | DoctorDetail | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function ActivateDoctorModal({
  isOpen,
  doctor,
  onClose,
  onSuccess,
}: ActivateDoctorModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Reset state on open/close
  useEffect(() => {
    if (isOpen) {
      setApiError(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen || !doctor) return null;

  const doctorName = doctor.name || (doctor as DoctorDetail).fullName || "(Chưa có tên)";
  const doctorDepartment =
    doctor.department || (doctor as DoctorDetail).departmentName || "Chưa phân khoa";
  const doctorSpecialty = doctor.specialty || "(Chưa có chuyên khoa)";
  const doctorId = doctor.id || (doctor as DoctorDetail).doctorId || "";

  const handleConfirm = async () => {
    if (!doctorId) return;

    setIsSubmitting(true);
    setApiError(null);

    try {
      await activateDoctor(doctorId);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      const status = axiosErr?.response?.status;
      const serverMsg = axiosErr?.response?.data?.message || "";

      if (status === 404) {
        setApiError("Không tìm thấy thông tin bác sĩ trên hệ thống (Mã lỗi: 404).");
      } else if (status === 403) {
        setApiError("Bạn không có quyền hạn quản trị (ADMIN) để kích hoạt lại bác sĩ này.");
      } else if (status === 401) {
        setApiError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      } else if (status === 400) {
        setApiError(serverMsg || "Mã định danh bác sĩ không hợp lệ (Mã lỗi: 400).");
      } else {
        setApiError(serverMsg || axiosErr?.message || "Không thể kết nối đến máy chủ. Vui lòng thử lại sau.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div
        className="w-full max-w-lg flex flex-col rounded-2xl border border-border bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="activate-doctor-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="activate-doctor-title"
                className="text-base sm:text-lg font-bold text-foreground"
              >
                Kích hoạt lại bác sĩ?
              </h2>
              <p className="text-xs text-muted-foreground">
                Xác nhận mở lại tài khoản hoạt động của bác sĩ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-50 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {/* Global API Error Alert */}
          {apiError && (
            <div className="p-3.5 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <div className="flex-1 font-medium leading-relaxed">{apiError}</div>
            </div>
          )}

          {/* Doctor Info Card */}
          <div className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">{doctorName}</h3>
              <span className="font-mono text-[11px] text-muted-foreground">#{doctorId.slice(0, 8)}...</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-primary" />
                <span>{doctorDepartment}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1.5">
                <Stethoscope className="h-3.5 w-3.5 text-primary" />
                <span>{doctorSpecialty}</span>
              </div>
            </div>
          </div>

          {/* Explanation Text & Bullet Points */}
          <div className="space-y-2 text-xs text-muted-foreground leading-relaxed">
            <p className="text-foreground font-medium">
              Bạn có chắc chắn muốn kích hoạt lại tài khoản của bác sĩ{" "}
              <strong className="text-foreground">{doctorName}</strong> không?
            </p>

            <ul className="space-y-1.5 list-disc list-inside pl-1 text-[11px]">
              <li>
                Bác sĩ sẽ <strong className="text-foreground">có thể đăng nhập lại</strong> vào hệ thống bằng tài khoản của mình.
              </li>
              <li>
                Bác sĩ sẽ <strong className="text-foreground">đủ điều kiện tham gia phân ca làm việc tự động</strong> trong tương lai.
              </li>
              <li>
                Trạng thái tài khoản của bác sĩ sẽ chuyển sang <strong className="text-emerald-600 dark:text-emerald-400 font-semibold">Available (Hoạt động)</strong>.
              </li>
            </ul>

            <p className="text-[11px] italic text-muted-foreground pt-1">
              Bạn có thể tiếp tục hoặc hủy thao tác này.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-muted/10">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50 cursor-pointer"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Đang xử lý...</span>
              </>
            ) : (
              <>
                <UserCheck className="h-4 w-4" />
                <span>Kích hoạt lại</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
