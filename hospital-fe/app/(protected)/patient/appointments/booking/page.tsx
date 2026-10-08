"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CalendarPlus,
  Stethoscope,
  UserCheck,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  QrCode,
  Users,
  Building,
  Clock,
  AlertCircle,
} from "lucide-react";
import { DepartmentPicker } from "@/patient/components/booking/DepartmentPicker";
import { ServicePicker } from "@/patient/components/booking/ServicePicker";
import { DoctorPicker } from "@/patient/components/booking/DoctorPicker";
import { TimeSlotPicker } from "@/patient/components/booking/TimeSlotPicker";
import { QRPaymentModal } from "@/patient/components/payment/QRPaymentModal";
import { patientService } from "@/features/patient/services/patientService";
import {
  Department,
  Doctor,
  MedicalService,
  TimeSlot,
  BookingFormState,
  QueueTicket,
  PatientProfile,
} from "@/features/patient/types";

function BookingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preSelectedDoctorId = searchParams.get("doctorId");

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);

  // Master Data
  const [departments, setDepartments] = useState<Department[]>([]);
  const [services, setServices] = useState<MedicalService[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [profile, setProfile] = useState<PatientProfile | null>(null);

  // Form State
  const [form, setForm] = useState<BookingFormState>({
    departmentId: "DEP-01",
    serviceId: "SRV-02",
    doctorId: preSelectedDoctorId || "DOC-01",
    date: new Date().toISOString().split("T")[0],
    timeSlot: "09:30 - 10:00",
    roomNumber: "P.204",
    symptoms: "",
  });

  // Modal & Final Result
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<QueueTicket | null>(null);

  useEffect(() => {
    async function init() {
      try {
        const [depts, srvs, docs, prof] = await Promise.all([
          patientService.getDepartments(),
          patientService.getServices(),
          patientService.getDoctors(),
          patientService.getProfile(),
        ]);
        setDepartments(depts);
        setServices(srvs);
        setDoctors(docs);
        setProfile(prof);

        if (preSelectedDoctorId) {
          const doc = docs.find((d) => d.id === preSelectedDoctorId);
          if (doc) {
            setForm((prev) => ({
              ...prev,
              doctorId: doc.id,
              departmentId: doc.departmentId,
              roomNumber: doc.roomNumber,
            }));
            setCurrentStep(2); // Jump directly to doctor confirmation
          }
        }
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [preSelectedDoctorId]);

  // Load time slots when doctor or date changes
  useEffect(() => {
    if (form.doctorId && form.date) {
      patientService.getTimeSlots(form.doctorId, form.date).then(setSlots);
    }
  }, [form.doctorId, form.date]);

  const selectedDepartment = departments.find((d) => d.id === form.departmentId) || departments[0];
  const selectedDoctor = doctors.find((d) => d.id === form.doctorId) || doctors[0];
  const selectedService = services.find((s) => s.id === form.serviceId) || services[0];
  const filteredServices = services.filter((s) => s.departmentId === form.departmentId);
  const filteredDoctors = doctors.filter((d) => d.departmentId === form.departmentId);

  const steps = [
    { num: 1, label: "Department & Services", icon: Stethoscope },
    { num: 2, label: "Select Doctor", icon: UserCheck },
    { num: 3, label: "Date & Time", icon: Calendar },
    { num: 4, label: "Review & Pay", icon: CreditCard },
  ];

  const handleNextStep = () => {
    if (currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleConfirmAndPay = () => {
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = async () => {
    setIsPaymentModalOpen(false);
    const result = await patientService.createAppointment(form);
    setCreatedTicket(result.queueTicket);
    setCurrentStep(5); // Success state
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">Loading Medlink booking module...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Book Doctor Appointment</h1>
          <p className="text-xs text-slate-500">
            Instant live queue ticket issuance upon completing initial consultation payment
          </p>
        </div>
        <Link
          href="/patient/appointments"
          className="text-xs text-teal-600 hover:underline font-semibold flex items-center gap-1 self-start"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>View My Appointments</span>
        </Link>
      </div>

      {/* Stepper Wizard (Steps 1 to 4) */}
      {currentStep <= 4 && (
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-xs">
          <div className="grid grid-cols-4 gap-2 sm:gap-4 relative">
            {steps.map((s) => {
              const isDone = currentStep > s.num;
              const isCurrent = currentStep === s.num;
              const Icon = s.icon;

              return (
                <div key={s.num} className="flex flex-col items-center text-center relative z-10">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-xs transition-all ${
                      isDone
                        ? "bg-teal-600 text-white shadow-xs"
                        : isCurrent
                        ? "bg-teal-100 text-teal-800 ring-4 ring-teal-50 shadow-xs"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs mt-2 font-medium hidden sm:block ${
                      isCurrent ? "font-bold text-teal-800" : "text-slate-500"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 1: Department & Service */}
      {currentStep === 1 && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">1. Select Medical Department</h2>
            <DepartmentPicker
              departments={departments}
              selectedId={form.departmentId}
              onSelect={(dept) => {
                setForm((prev) => ({
                  ...prev,
                  departmentId: dept.id,
                  // Auto-switch to first service and doctor of this dept
                  serviceId: services.find((s) => s.departmentId === dept.id)?.id || prev.serviceId,
                  doctorId: doctors.find((d) => d.departmentId === dept.id)?.id || prev.doctorId,
                }));
              }}
            />
          </div>

          <div className="space-y-3 pt-2">
            <h2 className="text-base font-bold text-slate-900">2. Select Consultation Package</h2>
            <ServicePicker
              services={filteredServices.length > 0 ? filteredServices : services}
              selectedId={form.serviceId}
              onSelect={(srv) => setForm((prev) => ({ ...prev, serviceId: srv.id }))}
            />
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="button"
              onClick={handleNextStep}
              className="px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm flex items-center gap-2 shadow-md shadow-teal-600/20 transition-all"
            >
              <span>Next: Select Doctor</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Doctor Selection */}
      {currentStep === 2 && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/70 flex items-center justify-between text-xs">
            <span>
              Selected Department: <strong>{selectedDepartment?.name}</strong>
            </span>
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="text-teal-700 font-bold hover:underline"
            >
              Change Department
            </button>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">Available Attending Specialists</h2>
            <DoctorPicker
              doctors={filteredDoctors.length > 0 ? filteredDoctors : doctors}
              selectedId={form.doctorId}
              onSelect={(doc) =>
                setForm((prev) => ({ ...prev, doctorId: doc.id, roomNumber: doc.roomNumber }))
              }
            />
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={handlePrevStep}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              className="px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm flex items-center gap-2 shadow-md shadow-teal-600/20 transition-all"
            >
              <span>Next: Date & Time</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Date & Time */}
      {currentStep === 3 && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center gap-4">
            <img
              src={selectedDoctor?.avatar}
              alt={selectedDoctor?.name}
              className="w-12 h-12 rounded-2xl object-cover border border-slate-100 shadow-xs"
            />
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                {selectedDoctor?.title} {selectedDoctor?.name}
              </h3>
              <p className="text-xs text-slate-500">
                {selectedDepartment?.name} • {selectedDoctor?.roomNumber}
              </p>
            </div>
          </div>

          <TimeSlotPicker
            selectedDate={form.date}
            onSelectDate={(d) => setForm((prev) => ({ ...prev, date: d }))}
            slots={slots}
            selectedSlot={form.timeSlot}
            onSelectSlot={(s) => setForm((prev) => ({ ...prev, timeSlot: s }))}
          />

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={handlePrevStep}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              className="px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm flex items-center gap-2 shadow-md shadow-teal-600/20 transition-all"
            >
              <span>Next: Review & Confirm</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Symptoms, Summary & Confirmation */}
      {currentStep === 4 && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-5">
            <h2 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100">
              Outpatient Consultation Registration
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 space-y-2">
                <span className="font-bold text-slate-700 block">Patient Details:</span>
                <p><strong>Full Name:</strong> {profile?.fullName}</p>
                <p><strong>Phone:</strong> {profile?.phone}</p>
                <p><strong>National/Citizen ID:</strong> {profile?.identityCardNumber}</p>
                <p><strong>Health Insurance No:</strong> {profile?.healthInsuranceNumber}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 space-y-2">
                <span className="font-bold text-slate-700 block">Appointment Details:</span>
                <p><strong>Department:</strong> {selectedDepartment?.name}</p>
                <p><strong>Attending Doctor:</strong> {selectedDoctor?.title} {selectedDoctor?.name}</p>
                <p><strong>Date & Time:</strong> {form.date} ({form.timeSlot})</p>
                <p><strong>Clinic Room:</strong> {selectedDoctor?.roomNumber} ({selectedDepartment?.floor})</p>
              </div>
            </div>

            {/* Symptoms Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Primary symptoms or reason for consultation (Optional):
              </label>
              <textarea
                value={form.symptoms}
                onChange={(e) => setForm((prev) => ({ ...prev, symptoms: e.target.value }))}
                rows={3}
                placeholder="E.g., Persistent headache, mild fever, chest pain, coughing..."
                className="w-full p-3 rounded-2xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              />
            </div>

            {/* Fee summary */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-200 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-600 block">Consultation fee payable:</span>
                <span className="text-xs text-slate-400">
                  (Per clinic policy, an electronic queue number is issued immediately upon completed payment)
                </span>
              </div>
              <span className="text-xl font-black text-teal-800">
                {selectedDoctor?.consultationFee.toLocaleString("en-US")} VND
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handlePrevStep}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleConfirmAndPay}
              className="px-8 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-teal-600/30 transition-all hover:scale-[1.02] active:scale-95"
            >
              <QrCode className="w-5 h-5" />
              <span>Scan VietQR to Pay & Get Queue Ticket</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: Success & Live Queue Ticket Issuing */}
      {currentStep === 5 && createdTicket && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-emerald-500/40 shadow-xl space-y-6 text-center animate-in zoom-in-95 duration-300">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md shadow-emerald-500/20">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-black text-slate-900">Appointment Booked & Paid Successfully!</h2>
            <p className="text-xs text-slate-500">
              Payment verified by hospital billing. Your clinic queue ticket has been issued.
            </p>
          </div>

          {/* Ticket Display Card */}
          <div className="max-w-md mx-auto p-6 rounded-3xl bg-gradient-to-br from-teal-700 to-teal-900 text-white shadow-xl relative overflow-hidden text-left">
            <div className="absolute right-0 top-0 -mr-10 -mt-10 w-36 h-36 rounded-full bg-white/10 blur-xl pointer-events-none" />
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-teal-200">
                  ELECTRONIC QUEUE TICKET
                </span>
                <h3 className="text-base font-bold mt-1">{createdTicket.departmentName}</h3>
                <p className="text-xs text-teal-100">{createdTicket.roomNumber} • {createdTicket.floor}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-teal-200 block">Your Ticket Number</span>
                <span className="text-4xl font-black tracking-tight text-white">
                  {createdTicket.ticketNumber}
                </span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-teal-600/60 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-teal-300 block text-[10px]">Attending Doctor:</span>
                <span className="font-semibold text-white">{createdTicket.doctorName}</span>
              </div>
              <div>
                <span className="text-teal-300 block text-[10px]">Appointment Time:</span>
                <span className="font-semibold text-white">{form.timeSlot}</span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Link
              href="/patient/queue"
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-teal-600/20 transition-all"
            >
              <Users className="w-4 h-4" />
              <span>Track Live Queue</span>
            </Link>
            <Link
              href="/patient/appointments"
              className="w-full sm:w-auto px-6 py-3 rounded-2xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-100 transition-colors"
            >
              View My Appointments
            </Link>
          </div>
        </div>
      )}

      {/* QR Payment Modal */}
      <QRPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
        amount={selectedDoctor?.consultationFee || 250000}
        invoiceCode={`INIT-${Date.now().toString().slice(-6)}`}
        title={`Initial Consultation: ${selectedDepartment?.name}`}
        patientName={profile?.fullName || "Patient"}
      />
    </div>
  );
}

export default function AppointmentBookingPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-500">Initializing booking system...</p>
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  );
}
