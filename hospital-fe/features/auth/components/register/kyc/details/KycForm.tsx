"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShieldCheck, CheckCircle2, ArrowLeft, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RegisterBrand } from "../../RegisterBrand";
import { useKycStore } from "@/lib/stores/useKycStore";
import { KycDetailsSchema, KycDetailsInput } from "@/lib/schemas/auth";

export function KycForm() {
  const router = useRouter();
  const { extractedData, clearStore } = useKycStore();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<KycDetailsInput>({
    resolver: zodResolver(KycDetailsSchema),
    defaultValues: {
      fullName: extractedData?.fullName || "",
      identityCard: extractedData?.identityCard || "",
      dob: extractedData?.dob || "",
      gender: extractedData?.gender || "MALE",
      address: extractedData?.address || "",
      confirmedLegal: false,
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (extractedData) {
      if (extractedData.fullName) setValue("fullName", extractedData.fullName);
      if (extractedData.identityCard) setValue("identityCard", extractedData.identityCard);
      if (extractedData.dob) setValue("dob", extractedData.dob);
      if (extractedData.gender) setValue("gender", extractedData.gender);
      if (extractedData.address) setValue("address", extractedData.address);
    }
  }, [extractedData, setValue]);

  const onSubmit = async (data: KycDetailsInput) => {
    setServerError(null);

    try {
      const response = await fetch("/api/auth/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: data.fullName,
          identityCard: data.identityCard,
          dob: data.dob,
          gender: data.gender,
          address: data.address,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to submit KYC details.");
      }

      // Clear temporary store and redirect to dashboard
      clearStore();
      router.push("/patient/dashboard");
    } catch (err: any) {
      setServerError(err.message || "An unexpected error occurred during KYC submission.");
    }
  };

  const formValues = watch();

  return (
    <div className="w-full max-w-xl mx-auto space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-md">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/register/kyc")}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 -ml-2"
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <RegisterBrand />
      </div>

      <div className="space-y-1 text-center">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
          Confirm Your KYC Information
        </h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Please review your personal information carefully before submitting. All information must match your official CCCD / Identity Document.
        </p>
      </div>

      {/* OCR Auto-fill Notification Badge */}
      {extractedData && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs font-semibold text-[#2fa79d]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Information auto-filled from your CCCD scan. You can edit any details below.</span>
        </div>
      )}

      {/* Server Error Alert */}
      {serverError && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Full Name */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Full Name (As on ID card)
          </label>
          <Input
            type="text"
            placeholder="NGUYEN VAN A"
            {...register("fullName")}
            className="h-10 rounded-xl bg-white border-slate-200 text-sm text-slate-800 uppercase focus-visible:ring-[#38BDB3]"
          />
          {errors.fullName && (
            <p className="text-[11px] font-semibold text-rose-600">
              {errors.fullName.message}
            </p>
          )}
        </div>

        {/* Identity Card Number */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            National ID (CCCD) Number
          </label>
          <Input
            type="text"
            maxLength={12}
            placeholder="012345678901"
            {...register("identityCard")}
            className="h-10 rounded-xl bg-white border-slate-200 text-sm text-slate-800 focus-visible:ring-[#38BDB3]"
          />
          {errors.identityCard && (
            <p className="text-[11px] font-semibold text-rose-600">
              {errors.identityCard.message}
            </p>
          )}
        </div>

        {/* Date of Birth & Gender Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Date of Birth
            </label>
            <Input
              type="date"
              {...register("dob")}
              className="h-10 rounded-xl bg-white border-slate-200 text-sm text-slate-800 focus-visible:ring-[#38BDB3]"
            />
            {errors.dob && (
              <p className="text-[11px] font-semibold text-rose-600">
                {errors.dob.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Gender
            </label>
            <Select
              value={formValues.gender}
              onValueChange={(val) =>
                setValue("gender", val as "MALE" | "FEMALE" | "OTHER", {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger className="h-10 rounded-xl bg-white border-slate-200 text-sm text-slate-800 focus:ring-[#38BDB3]">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MALE">Male</SelectItem>
                <SelectItem value="FEMALE">Female</SelectItem>
                <SelectItem value="OTHER">Other</SelectItem>
              </SelectContent>
            </Select>
            {errors.gender && (
              <p className="text-[11px] font-semibold text-rose-600">
                {errors.gender.message}
              </p>
            )}
          </div>
        </div>

        {/* Address */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Permanent / Current Address
          </label>
          <Input
            type="text"
            placeholder="123 Ward 1, District 1, Ho Chi Minh City"
            {...register("address")}
            className="h-10 rounded-xl bg-white border-slate-200 text-sm text-slate-800 focus-visible:ring-[#38BDB3]"
          />
          {errors.address && (
            <p className="text-[11px] font-semibold text-rose-600">
              {errors.address.message}
            </p>
          )}
        </div>

        {/* Information Summary Review Box */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
          <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
            Review Summary
          </h4>
          <div className="grid grid-cols-2 gap-2 text-slate-600">
            <div>
              <span className="text-slate-400 block text-[10px]">Full Name</span>
              <span className="font-semibold text-slate-800">
                {formValues.fullName || "—"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">National ID</span>
              <span className="font-semibold text-slate-800">
                {formValues.identityCard || "—"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">DOB</span>
              <span className="font-semibold text-slate-800">
                {formValues.dob || "—"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Gender</span>
              <span className="font-semibold text-slate-800">
                {formValues.gender || "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Legal Confirmation Checkbox */}
        <div className="flex items-start space-x-3 pt-1">
          <Checkbox
            id="confirmedLegal"
            checked={formValues.confirmedLegal}
            onCheckedChange={(checked) =>
              setValue("confirmedLegal", !!checked, { shouldValidate: true })
            }
            className="mt-0.5 rounded-md border-slate-300 data-[state=checked]:bg-[#38BDB3] data-[state=checked]:border-[#38BDB3]"
          />
          <label
            htmlFor="confirmedLegal"
            className="text-xs text-slate-600 cursor-pointer select-none leading-relaxed"
          >
            I hereby certify that all provided personal data matches my legal documents and official national identification.
          </label>
        </div>
        {errors.confirmedLegal && (
          <p className="text-[11px] font-semibold text-rose-600">
            {errors.confirmedLegal.message}
          </p>
        )}

        {/* Submit CTA */}
        <Button
          type="submit"
          disabled={isSubmitting || !formValues.confirmedLegal}
          className="w-full h-11 rounded-full bg-[#38BDB3] hover:bg-[#2fa79d] text-white font-semibold text-sm shadow-sm transition-colors mt-4 disabled:opacity-50"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying & Submitting KYC...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              Submit & Complete KYC
            </span>
          )}
        </Button>
      </form>
    </div>
  );
}
