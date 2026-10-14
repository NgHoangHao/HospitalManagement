"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MailCheck, ShieldAlert } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useResendOTP, useVerifyOTP } from "../hooks/useAuth";
import { authService } from "../services/auth.service";
import { toast } from "sonner";

interface OtpModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  type: "LOGIN" | "REGISTER" | "FORGOT_PASSWORD";
  onSuccess?: () => void;
}

const INITIAL_TIMER_SECONDS = 120;

export function OtpModal({ isOpen, onClose, email, type, onSuccess }: OtpModalProps) {
  const router = useRouter();
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resendSuccessMsg, setResendSuccessMsg] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIMER_SECONDS);
  const verifyOTP = useVerifyOTP();
  const resendOTP = useResendOTP();

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isOpen, timeLeft]);

  useEffect(() => {
    if (isOpen) {
      // Auto-focus first input on open
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    } else {
      // Reset state on close
      setOtp(Array(6).fill(""));
      setErrorMsg(null);
      setResendSuccessMsg(null);
      setTimeLeft(INITIAL_TIMER_SECONDS);
    }
  }, [isOpen]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    // Handle single character input
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setErrorMsg(null);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text").trim();
    if (!/^\d+$/.test(pastedText)) return;

    const digits = pastedText.slice(0, 6).split("");
    const newOtp = [...otp];
    digits.forEach((digit, i) => {
      newOtp[i] = digit;
    });
    setOtp(newOtp);
    setErrorMsg(null);

    const nextIndex = Math.min(digits.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const fullOtp = otp.join("");
    if (fullOtp.length < 6) {
      setErrorMsg("Please enter the complete 6-digit OTP code.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      if (type === "REGISTER") {
        const response = await authService.verifyPatientOtp({
          email,
          otp: fullOtp,
        });
        toast.success(response.message || "Xác thực OTP thành công!");
        onClose();
        router.push("/register/kyc/scan");
      } else if (type === "FORGOT_PASSWORD") {
        const response = await authService.verifyForgotOtp({
          email,
          otp: fullOtp,
        });
        toast.success(response.message || "Xác thực OTP thành công!");
        onClose();
        onSuccess?.();
      } else {
        await verifyOTP.mutateAsync({
          email,
          otp: fullOtp,
        });
      }
    } catch (err: any) {
      const message =
        err.response?.data?.message || err.message || "Failed to verify OTP.";
      setErrorMsg(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (timeLeft > 0 || resending) return;

    setResending(true);
    setErrorMsg(null);
    setResendSuccessMsg(null);

    try {
      if (type === "FORGOT_PASSWORD") {
        const res = await authService.resendForgotOtp(email);
        if (res.success || res.status === 200) {
          setResendSuccessMsg(res.message || "New OTP has been sent to your email.");
        }
        setTimeLeft(INITIAL_TIMER_SECONDS);
      } else {
        const res = await resendOTP.mutateAsync(email);
        if (res.success) {
          setResendSuccessMsg(res.message);
        }
        setTimeLeft(INITIAL_TIMER_SECONDS);
      }
    } catch (err: any) {
      const message =
        err.response?.data?.message || err.message || "Failed to resend OTP code.";
      setErrorMsg(message);
    } finally {
      setResending(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-white border-slate-100 shadow-xl">
        <DialogHeader className="text-center items-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-[#38BDB3] mb-2">
            <MailCheck className="h-6 w-6" />
          </div>
          <DialogTitle className="text-xl font-bold text-slate-800">
            Verify Your Email
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500 max-w-xs mt-1">
            We sent a 6-digit verification code to{" "}
            <span className="font-semibold text-slate-700">{email}</span>. Please enter it below.
          </DialogDescription>
        </DialogHeader>

        {errorMsg && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 animate-fadeIn">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {resendSuccessMsg && (
          <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs font-semibold text-[#2fa79d] animate-fadeIn text-center">
            {resendSuccessMsg}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-6 mt-2">
          {/* OTP Slots */}
          <div className="flex justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
            {otp.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="h-12 w-11 sm:w-12 rounded-xl border border-slate-200 text-center text-lg font-bold text-slate-800 focus:border-[#38BDB3] focus:ring-2 focus:ring-[#38BDB3]/20 focus:outline-none transition-all shadow-xs bg-slate-50/50"
              />
            ))}
          </div>

          <div className="space-y-3">
            <Button
              type="submit"
              disabled={loading || otp.join("").length < 6}
              className="w-full h-11 rounded-full bg-[#38BDB3] hover:bg-[#2fa79d] text-white font-semibold text-sm shadow-sm transition-colors"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying OTP...
                </span>
              ) : (
                "Verify & Continue"
              )}
            </Button>

            <div className="text-center">
              {timeLeft > 0 ? (
                <p className="text-xs font-medium text-slate-400">
                  Resend OTP in{" "}
                  <span className="font-semibold text-[#38BDB3]">
                    {formatTime(timeLeft)}
                  </span>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resending}
                  className="text-xs font-bold text-[#38BDB3] hover:underline disabled:opacity-50"
                >
                  {resending ? "Sending..." : "Resend OTP"}
                </button>
              )}
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
