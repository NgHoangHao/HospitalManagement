"use client";

import React, { useState, useEffect, useRef } from "react";
import { X, UserPlus, Loader2, Upload, AlertCircle, Building2, Image as ImageIcon } from "lucide-react";
import { DoctorCreateInput, DoctorGender } from "@/features/admin/types/doctor";
import { departmentService } from "@/features/admin/services/department.service";
import { Department } from "@/features/admin/types/department";
import { AxiosError } from "axios";

interface AddDoctorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDoctor: (doctor: DoctorCreateInput) => Promise<void>;
  /**
   * Department the new doctor is locked to (department manager workspace).
   * When set, the department selector is replaced by a read-only field and the
   * department list is not fetched.
   */
  lockedDepartment?: { departmentId: string; departmentName: string } | null;
}

export function AddDoctorModal({
  isOpen,
  onClose,
  onAddDoctor,
  lockedDepartment,
}: AddDoctorModalProps) {
  // ── Form State ─────────────────────────────────────────────────────────────
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("1990-01-01");
  const [gender, setGender] = useState<DoctorGender>("MALE");
  const [address, setAddress] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [experienceYears, setExperienceYears] = useState(5);
  const [monthlyTargetHours, setMonthlyTargetHours] = useState(160);
  const lockedDepartmentId = lockedDepartment?.departmentId;
  const [departmentId, setDepartmentId] = useState(lockedDepartmentId ?? "");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  // ── Status & Errors ────────────────────────────────────────────────────────
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [departmentError, setDepartmentError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [fieldApiErrors, setFieldApiErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Keep the form bound to the manager's department when it changes.
  const [syncedDepartmentId, setSyncedDepartmentId] = useState(lockedDepartmentId);
  if (lockedDepartmentId !== syncedDepartmentId) {
    setSyncedDepartmentId(lockedDepartmentId);
    if (lockedDepartmentId) {
      setDepartmentId(lockedDepartmentId);
      setLoadingDepartments(false);
      setDepartmentError(null);
    }
  }

  // ── Load live departments on open ─────────────────────────────────────────
  useEffect(() => {
    if (isOpen && !lockedDepartmentId) {
      let cancelled = false;
      setLoadingDepartments(true);
      setDepartmentError(null);

      departmentService
        .getDepartments()
        .then((data) => {
          if (!cancelled) {
            const depts = data ?? [];
            setDepartments(depts);
            if (depts.length > 0) {
              setDepartmentId((current) => current || depts[0].departmentId);
            }
            setLoadingDepartments(false);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setDepartmentError("Unable to load departments from server.");
            setLoadingDepartments(false);
          }
        });

      return () => {
        cancelled = true;
      };
    }
  }, [isOpen, lockedDepartmentId]);

  // ── Escape key listener ───────────────────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  // ── Handle avatar file selection ──────────────────────────────────────────
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatar(file);
      const url = URL.createObjectURL(file);
      setAvatarPreview(url);
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next.avatar;
        return next;
      });
    }
  };

  // ── Form Validation ───────────────────────────────────────────────────────
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) newErrors.fullName = "Doctor full name is required";
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "Invalid email format";
    }
    if (!phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[0-9+() -]{8,20}$/.test(phone.trim())) {
      newErrors.phone = "Invalid phone number (8 - 20 characters)";
    }
    if (!dateOfBirth) newErrors.dateOfBirth = "Date of birth is required";
    if (!address.trim()) newErrors.address = "Address is required";
    if (!specialty.trim()) newErrors.specialty = "Specialty is required";
    if (!licenseNumber.trim()) newErrors.licenseNumber = "License number is required";
    if (experienceYears < 0) newErrors.experienceYears = "Experience cannot be negative";
    if (monthlyTargetHours <= 0) newErrors.monthlyTargetHours = "Monthly target hours must be greater than 0";
    if (!departmentId) newErrors.departmentId = "Please select a department";
    if (!avatar) newErrors.avatar = "Please upload the doctor's avatar";

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Form Reset Helper (only called on SUCCESS) ─────────────────────────────
  const resetForm = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setDateOfBirth("1990-01-01");
    setGender("MALE");
    setAddress("");
    setSpecialty("");
    setLicenseNumber("");
    setExperienceYears(5);
    setMonthlyTargetHours(160);
    if (departments.length > 0) setDepartmentId(departments[0].departmentId);
    if (lockedDepartment) setDepartmentId(lockedDepartment.departmentId);
    setAvatar(null);
    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
      setAvatarPreview(null);
    }
    setFormErrors({});
    setFieldApiErrors({});
    setApiError(null);
  };

  // ── Submit Handler ────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    setFieldApiErrors({});

    if (!validate()) return;
    if (!avatar) return;

    setIsSubmitting(true);
    try {
      await onAddDoctor({
        fullName,
        email,
        phone,
        dateOfBirth,
        gender,
        address,
        specialty,
        licenseNumber,
        experienceYears,
        monthlyTargetHours,
        departmentId,
        avatar,
      });

      // Reset form and close modal ONLY when backend succeeds
      resetForm();
      onClose();
    } catch (err: unknown) {
      // KEEP FORM DATA INTACT on error so user can review and retry!
      const axiosErr = err as AxiosError<{ message?: string }>;
      const status = axiosErr?.response?.status;
      const serverMsg = axiosErr?.response?.data?.message || "";

      const fieldErrs: Record<string, string> = {};
      if (serverMsg.includes("User email is existed")) {
        fieldErrs.email = "This email is already registered in the system.";
        setApiError("Doctor email already exists. Please use a different email.");
      } else if (serverMsg.includes("License number already exist")) {
        fieldErrs.licenseNumber = "This license number already exists.";
        setApiError("License number already exists in the system. Please check again.");
      } else if (status === 403) {
        setApiError("You do not have permission to manage doctors in this department.");
      } else if (status === 404) {
        setApiError("Selected department does not exist or has been removed.");
      } else if (status === 400) {
        setApiError(serverMsg || "Invalid input data. Please check all fields.");
      } else {
        setApiError(serverMsg || "Unable to connect to server. Please try again later.");
      }
      setFieldApiErrors(fieldErrs);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div
        className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl border border-border bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-doctor-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-2.5 text-foreground font-bold text-lg" id="add-doctor-title">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <UserPlus className="h-5 w-5" />
            </div>
            <span>Add New Doctor</span>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer transition-colors disabled:opacity-50"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Global Error Banner if API failed */}
        {apiError && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive flex items-start gap-3 text-xs leading-relaxed shrink-0">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="font-medium">{apiError}</div>
          </div>
        )}

        {/* Form Body - Scrollable */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Avatar Upload Frame */}
          <div>
            <label className="block text-xs font-bold text-foreground mb-1.5">
              Doctor Avatar *
            </label>
            <div className="flex items-center gap-4 p-3 rounded-xl border border-dashed border-border bg-muted/20">
              <div className="relative h-16 w-16 rounded-full overflow-hidden bg-secondary border border-border flex items-center justify-center shrink-0">
                {avatarPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarPreview} alt="Avatar preview" className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon className="h-6 w-6 text-muted-foreground" />
                )}
              </div>

              <div className="flex-1 space-y-1">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/png,image/jpeg,image/webp,image/jpg"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer transition-colors"
                >
                  <Upload className="h-3.5 w-3.5 text-primary" />
                  <span>{avatar ? "Change photo" : "Upload photo (required)"}</span>
                </button>
                <p className="text-[11px] text-muted-foreground">
                  {avatar ? avatar.name : "Supports PNG, JPG, WebP. Max 5MB."}
                </p>
              </div>
            </div>
            {formErrors.avatar && (
              <p className="text-[11px] text-destructive mt-1 font-medium">{formErrors.avatar}</p>
            )}
          </div>

          {/* Row 1: Full Name & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                Full Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Dr. Nguyen Van An"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
              {formErrors.fullName && (
                <p className="text-[11px] text-destructive mt-1 font-medium">{formErrors.fullName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                Email *
              </label>
              <input
                type="email"
                placeholder="doctor@hospital.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full rounded-xl border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-hidden ${
                  fieldApiErrors.email || formErrors.email ? "border-destructive" : "border-border"
                }`}
              />
              {(fieldApiErrors.email || formErrors.email) && (
                <p className="text-[11px] text-destructive mt-1 font-medium">
                  {fieldApiErrors.email || formErrors.email}
                </p>
              )}
            </div>
          </div>

          {/* Row 2: Phone & Date of Birth */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                placeholder="0912345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
              {formErrors.phone && (
                <p className="text-[11px] text-destructive mt-1 font-medium">{formErrors.phone}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                Date of Birth *
              </label>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
              {formErrors.dateOfBirth && (
                <p className="text-[11px] text-destructive mt-1 font-medium">{formErrors.dateOfBirth}</p>
              )}
            </div>
          </div>

          {/* Row 3: Gender & Address */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                Gender *
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as DoctorGender)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-hidden cursor-pointer"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-foreground mb-1">
                Address *
              </label>
              <input
                type="text"
                placeholder="Street address, District, City"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
              {formErrors.address && (
                <p className="text-[11px] text-destructive mt-1 font-medium">{formErrors.address}</p>
              )}
            </div>
          </div>

          {/* Row 4: Department & Specialty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-foreground mb-1 flex items-center justify-between">
                <span>Department *</span>
                {!lockedDepartment && loadingDepartments && <span className="text-[10px] text-muted-foreground font-normal">Loading...</span>}
              </label>
              <div className="relative">
                {lockedDepartment ? (
                  <div className="w-full rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs text-foreground flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">{lockedDepartment.departmentName}</span>
                  </div>
                ) : (
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    disabled={loadingDepartments || departments.length === 0}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-hidden cursor-pointer disabled:opacity-50"
                  >
                    {departments.length === 0 ? (
                      <option value="">-- No departments --</option>
                    ) : (
                      departments.map((dept) => (
                        <option key={dept.departmentId} value={dept.departmentId}>
                          {dept.departmentName}
                        </option>
                      ))
                    )}
                  </select>
                )}
              </div>
              {departmentError && (
                <p className="text-[11px] text-destructive mt-1 font-medium">{departmentError}</p>
              )}
              {formErrors.departmentId && (
                <p className="text-[11px] text-destructive mt-1 font-medium">{formErrors.departmentId}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                Specialty *
              </label>
              <input
                type="text"
                placeholder="e.g. Interventional Cardiology"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
              {formErrors.specialty && (
                <p className="text-[11px] text-destructive mt-1 font-medium">{formErrors.specialty}</p>
              )}
            </div>
          </div>

          {/* Row 5: License Number, Experience Years & Monthly Target Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                License Number *
              </label>
              <input
                type="text"
                placeholder="LIC-12345"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                className={`w-full rounded-xl border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-hidden ${
                  fieldApiErrors.licenseNumber || formErrors.licenseNumber ? "border-destructive" : "border-border"
                }`}
              />
              {(fieldApiErrors.licenseNumber || formErrors.licenseNumber) && (
                <p className="text-[11px] text-destructive mt-1 font-medium">
                  {fieldApiErrors.licenseNumber || formErrors.licenseNumber}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                Experience (Years) *
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
              {formErrors.experienceYears && (
                <p className="text-[11px] text-destructive mt-1 font-medium">{formErrors.experienceYears}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-foreground mb-1">
                Target Hours / Month *
              </label>
              <input
                type="number"
                min={1}
                max={720}
                value={monthlyTargetHours}
                onChange={(e) => setMonthlyTargetHours(Number(e.target.value))}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-hidden"
              />
              {formErrors.monthlyTargetHours && (
                <p className="text-[11px] text-destructive mt-1 font-medium">{formErrors.monthlyTargetHours}</p>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || loadingDepartments}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-50 cursor-pointer transition-colors"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save Doctor</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
