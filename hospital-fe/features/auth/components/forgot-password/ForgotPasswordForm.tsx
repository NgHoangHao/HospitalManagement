"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  Mail,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Check,
  X,
  ShieldAlert,
} from "lucide-react";
import { LoginBrand } from "../login/LoginBrand";
import { PasswordInput } from "../login/PasswordInput";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { OtpModal } from "../OtpModal";
import { authService } from "../../services/auth.service";
import {
  ResetPasswordSchema,
  ResetPasswordInput,
} from "@/lib/schemas/auth";
import { toast } from "sonner";

type ForgotStep = "REQUEST_EMAIL" | "RESET_PASSWORD";

function ForgotPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState<ForgotStep>("REQUEST_EMAIL");
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState("");
  const [isOtpOpen, setIsOtpOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Reset password states
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    handleSubmit: handleResetSubmit,
    watch: watchReset,
    setValue: setResetValue,
    formState: { errors: resetErrors, isSubmitting: isResetSubmitting },
    reset: resetPasswordForm,
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const newPasswordValue = watchReset("newPassword") || "";

  // Password rules validation for live strength feedback
  const hasMinLength = newPasswordValue.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPasswordValue);
  const hasNumber = /[0-9]/.test(newPasswordValue);

  useEffect(() => {
    const queryEmail = searchParams?.get("email");
    if (queryEmail) {
      setEmail(queryEmail);
    }
  }, [searchParams]);

  // Step 1: Submit email to request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      toast.error("Vui lòng nhập địa chỉ email của bạn.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      toast.error("Định dạng email không hợp lệ.");
      return;
    }

    setLoading(true);

    try {
      const response = await authService.resendForgotOtp(cleanEmail);
      toast.success(response.message || "Mã xác thực OTP đã được gửi đến email của bạn.");
      setSavedEmail(cleanEmail);
      setIsOtpOpen(true);
    } catch (err: any) {
      const message =
        err.response?.data?.message || err.message || "Không thể gửi mã OTP. Vui lòng thử lại.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // Called when OTP verification in OtpModal succeeds
  const handleOtpVerified = () => {
    setIsOtpOpen(false);
    setServerError(null);
    resetPasswordForm();
    setStep("RESET_PASSWORD");
  };

  // Step 3: Set new password and confirm password
  const onResetPasswordSubmit = async (data: ResetPasswordInput) => {
    setServerError(null);

    try {
      const response = await authService.forgotPassword({
        email: savedEmail,
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword,
      });

      toast.success(response.message || "Cập nhật mật khẩu thành công! Vui lòng đăng nhập.");
      // Navigate back to login page
      router.push("/login");
    } catch (err: any) {
      const message =
        err.response?.data?.message || err.message || "Cập nhật mật khẩu thất bại. Vui lòng thử lại.";
      setServerError(message);
      toast.error(message);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-white px-6 py-12">
      <div className="w-full max-w-[400px] space-y-6">
        {/* Brand Logo */}
        <LoginBrand />

        {step === "REQUEST_EMAIL" ? (
          <>
            {/* Header: Request Email */}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-[#38BDB3]">
                  <KeyRound className="h-4 w-4" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                  Forgot Password?
                </h1>
              </div>
              <p className="text-xs text-slate-500 font-normal pt-1">
                Enter your registered email address and we&apos;ll send you a 6-digit verification code to reset your password.
              </p>
            </div>

            {/* Email Form */}
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="relative">
                  <Input
                    type="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-10 pl-9 rounded-xl bg-white border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus-visible:ring-[#38BDB3] focus-visible:border-[#38BDB3]"
                  />
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-10 rounded-full bg-[#38BDB3] hover:bg-[#2fa79d] text-white font-semibold text-sm shadow-sm transition-colors mt-2"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending Code...
                  </span>
                ) : (
                  "Send Verification Code"
                )}
              </Button>
            </form>

            {/* Back to Login */}
            <div className="pt-2 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#38BDB3] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Sign In
              </Link>
            </div>
          </>
        ) : (
          <>
            {/* Header: Reset Password */}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-[#38BDB3]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                  Create New Password
                </h1>
              </div>
              <p className="text-xs text-slate-500 font-normal pt-1">
                Your email has been verified. Please choose a strong new password for your account.
              </p>
            </div>

            {/* Email Verified Badge */}
            <div className="flex items-center gap-2 p-3 rounded-xl bg-teal-50/60 border border-teal-100 text-xs text-slate-700">
              <CheckCircle2 className="h-4 w-4 text-[#38BDB3] shrink-0" />
              <div className="truncate">
                <span className="text-slate-500">Verified email: </span>
                <span className="font-semibold text-slate-800">{savedEmail}</span>
              </div>
            </div>

            {/* Server Error Alert */}
            {serverError && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 animate-fadeIn">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Reset Password Form */}
            <form onSubmit={handleResetSubmit(onResetPasswordSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  New Password
                </label>
                <PasswordInput
                  value={newPasswordValue}
                  onChange={(e) => {
                    setResetValue("newPassword", e.target.value, { shouldValidate: true });
                    if (serverError) setServerError(null);
                  }}
                  showPassword={showNewPassword}
                  onToggleShowPassword={() => setShowNewPassword(!showNewPassword)}
                  placeholder="Create a strong password"
                />
                {resetErrors.newPassword && (
                  <p className="text-[11px] font-semibold text-rose-600">
                    {resetErrors.newPassword.message}
                  </p>
                )}

                {/* Live Password Strength Visualizer */}
                {newPasswordValue.length > 0 && (
                  <div className="mt-2 p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                    <p className="text-[11px] font-bold text-slate-600">
                      Password strength requirements:
                    </p>
                    <div className="space-y-1 text-xs">
                      <div
                        className={`flex items-center gap-1.5 ${
                          hasMinLength ? "text-teal-600 font-medium" : "text-slate-400"
                        }`}
                      >
                        {hasMinLength ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <X className="h-3.5 w-3.5" />
                        )}
                        <span>At least 8 characters</span>
                      </div>

                      <div
                        className={`flex items-center gap-1.5 ${
                          hasUppercase ? "text-teal-600 font-medium" : "text-slate-400"
                        }`}
                      >
                        {hasUppercase ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <X className="h-3.5 w-3.5" />
                        )}
                        <span>At least one uppercase letter</span>
                      </div>

                      <div
                        className={`flex items-center gap-1.5 ${
                          hasNumber ? "text-teal-600 font-medium" : "text-slate-400"
                        }`}
                      >
                        {hasNumber ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <X className="h-3.5 w-3.5" />
                        )}
                        <span>At least one number</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Confirm New Password
                </label>
                <PasswordInput
                  value={watchReset("confirmPassword") || ""}
                  onChange={(e) => {
                    setResetValue("confirmPassword", e.target.value, {
                      shouldValidate: true,
                    });
                    if (serverError) setServerError(null);
                  }}
                  showPassword={showConfirmPassword}
                  onToggleShowPassword={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  placeholder="Re-enter password"
                />
                {resetErrors.confirmPassword && (
                  <p className="text-[11px] font-semibold text-rose-600">
                    {resetErrors.confirmPassword.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isResetSubmitting}
                className="w-full h-11 rounded-full bg-[#38BDB3] hover:bg-[#2fa79d] text-white font-semibold text-sm shadow-sm transition-colors mt-4"
              >
                {isResetSubmitting ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Resetting Password...
                  </span>
                ) : (
                  "Reset Password & Sign In"
                )}
              </Button>
            </form>

            {/* Back to Login */}
            <div className="pt-2 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#38BDB3] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Cancel & Back to Sign In
              </Link>
            </div>
          </>
        )}
      </div>

      {/* OTP Verification Modal */}
      <OtpModal
        isOpen={isOtpOpen}
        onClose={() => setIsOtpOpen(false)}
        email={savedEmail}
        type="FORGOT_PASSWORD"
        onSuccess={handleOtpVerified}
      />
    </div>
  );
}

export function ForgotPasswordForm() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen w-full items-center justify-center bg-white">
        <Loader2 className="h-6 w-6 animate-spin text-[#38BDB3]" />
      </div>
    }>
      <ForgotPasswordContent />
    </Suspense>
  );
}
