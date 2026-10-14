"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Check, X, ShieldAlert } from "lucide-react";
import { RegisterBrand } from "./RegisterBrand";
import { PasswordInput } from "../login/PasswordInput";
import { OtpModal } from "../OtpModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  RegisterCredentialsSchema,
  RegisterCredentialsInput,
} from "@/lib/schemas/auth";
import { authService } from "@/auth/services/auth.service";
import { useKycStore } from "@/lib/stores/useKycStore";
import { toast } from "sonner";

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isOtpOpen, setIsOtpOpen] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const setEmailInStore = useKycStore((state) => state.setEmail);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterCredentialsInput>({
    resolver: zodResolver(RegisterCredentialsSchema),
    defaultValues: {
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const passwordValue = watch("password") || "";

  // Password rules validation for live strength feedback
  const hasMinLength = passwordValue.length >= 8;
  const hasUppercase = /[A-Z]/.test(passwordValue);
  const hasNumber = /[0-9]/.test(passwordValue);

  const onSubmit = async (data: RegisterCredentialsInput) => {
    setServerError(null);

    try {
      const response = await authService.registerPatient({
        email: data.email,
        phone: data.phone,
        password: data.password,
        confirmPassword: data.confirmPassword,
      });

      // On successful registration response, save email and open OTP Modal
      setEmailInStore(data.email);
      setRegisteredEmail(data.email);
      setIsOtpOpen(true);
      toast.success(
        response.message || "Patient registered successfully. OTP has been sent to your email."
      );
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        "Registration failed. Please try again.";
      setServerError(errorMsg);
      toast.error(errorMsg);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-white px-6 py-12">
      <div className="w-full max-w-[400px] space-y-6">
        {/* Brand Header */}
        <RegisterBrand />

        {/* Header Title */}
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">
            Create an Account
          </h1>
          <p className="text-xs text-slate-400 font-normal">
            Join Medlink to manage your healthcare & appointments
          </p>
        </div>

        {/* Server Error Alert */}
        {serverError && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 animate-fadeIn">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Email Address
            </label>
            <Input
              type="email"
              placeholder="name@example.com"
              {...register("email")}
              onChange={(e) => {
                register("email").onChange(e);
                if (serverError) setServerError(null);
              }}
              className="h-10 rounded-xl bg-white border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus-visible:ring-[#38BDB3] focus-visible:border-[#38BDB3]"
            />
            {errors.email && (
              <p className="text-[11px] font-semibold text-rose-600">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Phone Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Phone Number
            </label>
            <Input
              type="tel"
              placeholder="e.g. 0912345678"
              {...register("phone")}
              onChange={(e) => {
                register("phone").onChange(e);
                if (serverError) setServerError(null);
              }}
              className="h-10 rounded-xl bg-white border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus-visible:ring-[#38BDB3] focus-visible:border-[#38BDB3]"
            />
            {errors.phone && (
              <p className="text-[11px] font-semibold text-rose-600">
                {errors.phone.message}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Password
            </label>
            <PasswordInput
              value={passwordValue}
              onChange={(e) => {
                setValue("password", e.target.value, { shouldValidate: true });
                if (serverError) setServerError(null);
              }}
              showPassword={showPassword}
              onToggleShowPassword={() => setShowPassword(!showPassword)}
              placeholder="Create a strong password"
            />
            {errors.password && (
              <p className="text-[11px] font-semibold text-rose-600">
                {errors.password.message}
              </p>
            )}

            {/* Live Password Strength Visualizer */}
            {passwordValue.length > 0 && (
              <div className="mt-2 p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                <p className="text-[11px] font-bold text-slate-600">
                  Password strength requirements:
                </p>
                <div className="space-y-1 text-xs">
                  <div
                    className={`flex items-center gap-1.5 ${hasMinLength ? "text-teal-600 font-medium" : "text-slate-400"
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
                    className={`flex items-center gap-1.5 ${hasUppercase ? "text-teal-600 font-medium" : "text-slate-400"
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
                    className={`flex items-center gap-1.5 ${hasNumber ? "text-teal-600 font-medium" : "text-slate-400"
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

          {/* Confirm Password Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Confirm Password
            </label>
            <PasswordInput
              value={watch("confirmPassword") || ""}
              onChange={(e) => {
                setValue("confirmPassword", e.target.value, {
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
            {errors.confirmPassword && (
              <p className="text-[11px] font-semibold text-rose-600">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 rounded-full bg-[#38BDB3] hover:bg-[#2fa79d] text-white font-semibold text-sm shadow-sm transition-colors mt-4"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </span>
            ) : (
              "Create account"
            )}
          </Button>
        </form>

        {/* Existing Account Link */}
        <p className="text-center text-xs text-slate-500 font-normal pt-2">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-bold text-[#38BDB3] hover:underline ml-1"
          >
            Sign In
          </Link>
        </p>
      </div>

      {/* Email Verification OTP Modal */}
      <OtpModal
        isOpen={isOtpOpen}
        onClose={() => setIsOtpOpen(false)}
        email={registeredEmail}
        type="REGISTER"
      />
    </div>
  );
}
