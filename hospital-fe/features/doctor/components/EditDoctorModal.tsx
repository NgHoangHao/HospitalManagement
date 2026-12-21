"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {
  X,
  Stethoscope,
  Loader2,
  Upload,
  AlertCircle,
  Building2,
  Image as ImageIcon,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import {
  DoctorDetail,
  DoctorGender,
  DoctorUpdateInput,
} from "@/features/admin/types/doctor";
import { departmentService } from "@/features/admin/services/department.service";
import { getDoctorById, updateDoctor } from "@/features/admin/services/doctor.service";
import { Department } from "@/features/admin/types/department";
import { AxiosError } from "axios";

export interface EditDoctorModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctorId: string | null;
  initialDoctor?: DoctorDetail | null;
  onSuccess: () => void;
  /**
   * Department the doctor is locked to (department manager workspace).
   * When set, the department list is not fetched and the selector is read-only.
   */
  lockedDepartment?: { departmentId: string; departmentName: string } | null;
}

/** Parses dateOfBirth from API (ISO, array, or string) to HTML input YYYY-MM-DD */
function formatToInputDate(val: unknown): string {
  if (!val) return "1990-01-01";
  if (Array.isArray(val) && val.length >= 3) {
    const [year, month, day] = val;
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }
  if (typeof val === "string") {
    if (val.includes("T")) {
      return val.split("T")[0];
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      return val;
    }
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }
  }
  return "1990-01-01";
}

function mapGenderToEnum(val: unknown, rawGender?: string | null): DoctorGender {
  if (rawGender) {
    const upper = rawGender.trim().toUpperCase();
    if (upper === "FEMALE") return "FEMALE";
    if (upper === "OTHER") return "OTHER";
    return "MALE";
  }
  if (typeof val === "string") {
    const upper = val.trim().toUpperCase();
    if (upper === "NỮ" || upper === "FEMALE") return "FEMALE";
    if (upper === "KHÁC" || upper === "OTHER") return "OTHER";
    return "MALE";
  }
  return "MALE";
}

export function EditDoctorModal({
  isOpen,
  onClose,
  doctorId,
  initialDoctor,
  onSuccess,
  lockedDepartment,
}: EditDoctorModalProps) {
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
  const [departmentId, setDepartmentId] = useState("");

  // ── Avatar State ───────────────────────────────────────────────────────────
  const [originalAvatarUrl, setOriginalAvatarUrl] = useState<string>("");
  const [newAvatarFile, setNewAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  // ── Status & Departments ───────────────────────────────────────────────────
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [departmentError, setDepartmentError] = useState<string | null>(null);

  const [loadingDoctor, setLoadingDoctor] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [fieldApiErrors, setFieldApiErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Populate form from a DoctorDetail object ──────────────────────────────
  const populateFields = (doc: DoctorDetail) => {
    setFullName(doc.fullName || doc.name || "");
    setEmail(doc.email || "");
    setPhone(doc.phone && doc.phone !== "(Not updated)" && doc.phone !== "(Chưa cập nhật)" ? doc.phone : "");
    setDateOfBirth(formatToInputDate(doc.dateOfBirth || doc.dob));
    setGender(mapGenderToEnum(doc.gender, doc.rawGender));
    setAddress(doc.address && doc.address !== "(Not updated)" && doc.address !== "(Chưa cập nhật)" ? doc.address : "");
    setSpecialty(doc.specialty && doc.specialty !== "(No specialty)" && doc.specialty !== "(Chưa có chuyên khoa)" ? doc.specialty : "");
    setLicenseNumber(
      doc.licenseNumber && doc.licenseNumber !== "(No license number)" && doc.licenseNumber !== "(Chưa có số CCHN)"
        ? doc.licenseNumber
        : ""
    );
    setExperienceYears(doc.experienceYears ?? 0);
    setMonthlyTargetHours(doc.monthlyTargetHours ?? 160);
    setDepartmentId(lockedDepartment?.departmentId || doc.departmentId || "");

    const avatarUrl = doc.avatar || "";
    setOriginalAvatarUrl(avatarUrl);
    setAvatarPreview(avatarUrl);
    setNewAvatarFile(null);
  };

  // ── Fetch departments & load full doctor data on open ──────────────────────
  useEffect(() => {
    if (!isOpen || !doctorId) return;

    let cancelled = false;

    // 1. Load departments
    if (!lockedDepartment) {
      departmentService
        .getDepartments()
        .then((data) => {
          if (!cancelled) {
            setDepartments(data ?? []);
            setLoadingDepartments(false);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setDepartmentError("Unable to load departments from server.");
            setLoadingDepartments(false);
          }
        });
    }

    // 2. Load Doctor Details
    // If initialDoctor has full fields (including licenseNumber and departmentId), populate immediately
    if (
      initialDoctor &&
      initialDoctor.id === doctorId &&
      initialDoctor.licenseNumber !== undefined &&
      initialDoctor.departmentId !== undefined
    ) {
      populateFields(initialDoctor);
      setLoadingDoctor(false);
    } else {
      // Otherwise fetch authoritative full doctor detail from backend
      setLoadingDoctor(true);
      getDoctorById(doctorId)
        .then((detail) => {
          if (!cancelled) {
            populateFields(detail);
            setLoadingDoctor(false);
          }
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            const axiosErr = err as AxiosError<{ message?: string }>;
            const msg =
              axiosErr?.response?.data?.message ||
              "Unable to load doctor details for editing.";
            setLoadError(msg);
            setLoadingDoctor(false);
          }
        });
    }

    return () => {
      cancelled = true;
    };
  }, [isOpen, doctorId, initialDoctor, lockedDepartment]);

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

  // ── Avatar file selection ─────────────────────────────────────────────────
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewAvatarFile(file);
      const url = URL.createObjectURL(file);
      setAvatarPreview(url);
    }
  };

  const handleRevertAvatar = () => {
    setNewAvatarFile(null);
    setAvatarPreview(originalAvatarUrl);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ── Form Validation ───────────────────────────────────────────────────────
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) newErrors.fullName = "Doctor full name is required";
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

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Submit Handler ────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorId) return;

    setApiError(null);
    setFieldApiErrors({});

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const input: DoctorUpdateInput = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        dateOfBirth,
        gender,
        address: address.trim(),
        specialty: specialty.trim(),
        licenseNumber: licenseNumber.trim(),
        experienceYears,
        monthlyTargetHours,
        departmentId: departmentId.trim(),
        avatar: newAvatarFile, // Only sends File if user selected one; otherwise null/omitted
      };

      await updateDoctor(doctorId, input);

      // Successfully updated in backend: call onSuccess to reload data and close
      onSuccess();
      onClose();
    } catch (err: unknown) {
      // PRESERVE FORM DATA so user does not lose inputs
      const axiosErr = err as AxiosError<{ message?: string }>;
      const status = axiosErr?.response?.status;
      const serverMsg = axiosErr?.response?.data?.message || "";

      const fieldErrs: Record<string, string> = {};
      if (
        serverMsg.toLowerCase().includes("license number already exist") ||
        serverMsg.toLowerCase().includes("license_number_already_existed")
      ) {
        fieldErrs.licenseNumber =
          "This license number is already used by another doctor.";
        setApiError("License number already exists in the system. Please check again.");
      } else if (status === 403) {
        setApiError("You do not have administrator (ADMIN) permission to update this doctor.");
      } else if (status === 404) {
        setApiError("Doctor or department not found in the system (Error 404).");
      } else if (status === 400) {
        setApiError(serverMsg || "Invalid update data. Please check all fields.");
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
        aria-labelledby="edit-doctor-title"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <h2 id="edit-doctor-title" className="text-base sm:text-lg font-bold text-foreground">
                Edit Doctor Profile
              </h2>
              <p className="text-xs text-muted-foreground">
                ID: <span className="font-mono text-primary font-semibold">{doctorId}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-50 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Global Error Banner */}
        {apiError && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            <div className="flex-1 font-medium leading-relaxed">{apiError}</div>
          </div>
        )}

        {/* Loading / Error States for fetching doctor details */}
        {loadingDoctor ? (
          <div className="p-12 flex flex-col items-center justify-center text-center space-y-3">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
            <p className="text-xs text-muted-foreground font-medium">
              Loading doctor details from server...
            </p>
          </div>
        ) : loadError ? (
          <div className="p-8 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-foreground">Unable to load doctor profile</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">{loadError}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          /* Form Body - Scrollable */
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {/* Avatar Section */}
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5">
                Doctor Avatar
              </label>
              <div className="flex items-center gap-4 p-3 rounded-xl border border-border bg-muted/20">
                <div className="relative h-16 w-16 rounded-full overflow-hidden bg-secondary border border-border flex items-center justify-center shrink-0">
                  {avatarPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarPreview}
                      alt="Avatar preview"
                      className="h-full w-full object-cover"
                    />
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
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer transition-colors"
                    >
                      <Upload className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{avatarPreview ? "Change photo..." : "Select avatar..."}</span>
                    </button>

                    {newAvatarFile && (
                      <button
                        type="button"
                        onClick={handleRevertAvatar}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
                        title="Keep current photo"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Revert photo</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {newAvatarFile ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 inline" /> Selected new photo ({newAvatarFile.name})
                      </span>
                    ) : (
                      "Leave empty to keep the current avatar."
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Email Field - READ ONLY */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-foreground">Account Email</label>
                <span className="text-[11px] text-muted-foreground italic font-normal">
                  (Cannot be changed after creation)
                </span>
              </div>
              <input
                type="email"
                value={email}
                disabled
                readOnly
                className="w-full rounded-xl border border-border/80 bg-muted/60 px-3.5 py-2 text-xs font-medium text-muted-foreground cursor-not-allowed select-none"
              />
            </div>

            {/* Row: Full Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Nguyen Van A"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (formErrors.fullName) {
                      setFormErrors((prev) => ({ ...prev, fullName: "" }));
                    }
                  }}
                  className={`w-full rounded-xl border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                    formErrors.fullName ? "border-rose-500 ring-2 ring-rose-500/20" : "border-border"
                  }`}
                />
                {formErrors.fullName && (
                  <p className="mt-1 text-[11px] text-rose-500">{formErrors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Contact Phone *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 0912345678"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (formErrors.phone) {
                      setFormErrors((prev) => ({ ...prev, phone: "" }));
                    }
                  }}
                  className={`w-full rounded-xl border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                    formErrors.phone ? "border-rose-500 ring-2 ring-rose-500/20" : "border-border"
                  }`}
                />
                {formErrors.phone && (
                  <p className="mt-1 text-[11px] text-rose-500">{formErrors.phone}</p>
                )}
              </div>
            </div>

            {/* Row: Date of Birth & Gender */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  required
                  value={dateOfBirth}
                  onChange={(e) => {
                    setDateOfBirth(e.target.value);
                    if (formErrors.dateOfBirth) {
                      setFormErrors((prev) => ({ ...prev, dateOfBirth: "" }));
                    }
                  }}
                  className={`w-full rounded-xl border bg-card px-3.5 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                    formErrors.dateOfBirth
                      ? "border-rose-500 ring-2 ring-rose-500/20"
                      : "border-border"
                  }`}
                />
                {formErrors.dateOfBirth && (
                  <p className="mt-1 text-[11px] text-rose-500">{formErrors.dateOfBirth}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Gender *
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as DoctorGender)}
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            {/* Row: Department & Specialty */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-foreground">Department *</label>
                  {!lockedDepartment && loadingDepartments && (
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Loader2 className="h-3 w-3 animate-spin" /> Loading departments...
                    </span>
                  )}
                </div>
                <div className="relative">
                  {lockedDepartment ? (
                    <div className="w-full rounded-xl border border-border bg-muted/40 px-3.5 py-2 text-xs text-foreground flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="truncate">{lockedDepartment.departmentName}</span>
                    </div>
                  ) : (
                    <select
                      required
                      value={departmentId}
                      onChange={(e) => {
                        setDepartmentId(e.target.value);
                        if (formErrors.departmentId) {
                          setFormErrors((prev) => ({ ...prev, departmentId: "" }));
                        }
                      }}
                      disabled={loadingDepartments || departments.length === 0}
                      className={`w-full rounded-xl border bg-card px-3.5 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer ${
                        formErrors.departmentId
                          ? "border-rose-500 ring-2 ring-rose-500/20"
                          : "border-border"
                      }`}
                    >
                      <option value="" disabled>
                        {loadingDepartments ? "Loading departments..." : "-- Select department --"}
                      </option>
                      {departments.map((dept) => (
                        <option key={dept.departmentId} value={dept.departmentId}>
                          {dept.departmentName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                {formErrors.departmentId && (
                  <p className="mt-1 text-[11px] text-rose-500">{formErrors.departmentId}</p>
                )}
                {departmentError && (
                  <p className="mt-1 text-[11px] text-rose-500">{departmentError}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Specialty *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Interventional Cardiology, Endocrinology"
                  value={specialty}
                  onChange={(e) => {
                    setSpecialty(e.target.value);
                    if (formErrors.specialty) {
                      setFormErrors((prev) => ({ ...prev, specialty: "" }));
                    }
                  }}
                  className={`w-full rounded-xl border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                    formErrors.specialty ? "border-rose-500 ring-2 ring-rose-500/20" : "border-border"
                  }`}
                />
                {formErrors.specialty && (
                  <p className="mt-1 text-[11px] text-rose-500">{formErrors.specialty}</p>
                )}
              </div>
            </div>

            {/* Row: License Number, Experience Years, Target Hours */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  License Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. LIC-12345"
                  value={licenseNumber}
                  onChange={(e) => {
                    setLicenseNumber(e.target.value);
                    if (formErrors.licenseNumber) {
                      setFormErrors((prev) => ({ ...prev, licenseNumber: "" }));
                    }
                    if (fieldApiErrors.licenseNumber) {
                      setFieldApiErrors((prev) => ({ ...prev, licenseNumber: "" }));
                    }
                  }}
                  className={`w-full rounded-xl border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                    formErrors.licenseNumber || fieldApiErrors.licenseNumber
                      ? "border-rose-500 ring-2 ring-rose-500/20"
                      : "border-border"
                  }`}
                />
                {formErrors.licenseNumber && (
                  <p className="mt-1 text-[11px] text-rose-500">{formErrors.licenseNumber}</p>
                )}
                {fieldApiErrors.licenseNumber && (
                  <p className="mt-1 text-[11px] text-rose-500 font-medium">
                    {fieldApiErrors.licenseNumber}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Experience (Years) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="70"
                  required
                  value={experienceYears}
                  onChange={(e) => {
                    setExperienceYears(parseInt(e.target.value) || 0);
                    if (formErrors.experienceYears) {
                      setFormErrors((prev) => ({ ...prev, experienceYears: "" }));
                    }
                  }}
                  className={`w-full rounded-xl border bg-card px-3.5 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                    formErrors.experienceYears
                      ? "border-rose-500 ring-2 ring-rose-500/20"
                      : "border-border"
                  }`}
                />
                {formErrors.experienceYears && (
                  <p className="mt-1 text-[11px] text-rose-500">{formErrors.experienceYears}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-foreground mb-1.5">
                  Target Hours / Month *
                </label>
                <input
                  type="number"
                  min="1"
                  max="400"
                  required
                  value={monthlyTargetHours}
                  onChange={(e) => {
                    setMonthlyTargetHours(parseInt(e.target.value) || 0);
                    if (formErrors.monthlyTargetHours) {
                      setFormErrors((prev) => ({ ...prev, monthlyTargetHours: "" }));
                    }
                  }}
                  className={`w-full rounded-xl border bg-card px-3.5 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                    formErrors.monthlyTargetHours
                      ? "border-rose-500 ring-2 ring-rose-500/20"
                      : "border-border"
                  }`}
                />
                {formErrors.monthlyTargetHours && (
                  <p className="mt-1 text-[11px] text-rose-500">{formErrors.monthlyTargetHours}</p>
                )}
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-xs font-bold text-foreground mb-1.5">
                Contact Address *
              </label>
              <textarea
                required
                rows={2}
                placeholder="Residential or workplace address"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (formErrors.address) {
                    setFormErrors((prev) => ({ ...prev, address: "" }));
                  }
                }}
                className={`w-full rounded-xl border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                  formErrors.address ? "border-rose-500 ring-2 ring-rose-500/20" : "border-border"
                }`}
              />
              {formErrors.address && (
                <p className="mt-1 text-[11px] text-rose-500">{formErrors.address}</p>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-border mt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving changes...</span>
                  </>
                ) : (
                  <span>Save Changes</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
