"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { ArrowLeft, UserX } from "lucide-react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { useSidebarStore } from "@/stores/sidebar-store";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { Footer } from "@/components/auth/layout/Footer";
import { PatientProfileHeader } from "@/admin/components/patients/PatientProfileHeader";
import { PatientDigitalCard } from "@/admin/components/patients/PatientDigitalCard";
import { PatientVitalsCards } from "@/admin/components/patients/PatientVitalsCards";
import { BloodPressureChart } from "@/admin/components/patients/BloodPressureChart";
import { MedicalInfoSection } from "@/admin/components/patients/MedicalInfoSection";
import { PrescriptionTable } from "@/admin/components/patients/PrescriptionTable";
import { HealthReportsList } from "@/admin/components/patients/HealthReportsList";
import { PatientNoteCard } from "@/admin/components/patients/PatientNoteCard";
import { PatientAppointmentsTable } from "@/admin/components/patients/PatientAppointmentsTable";
import { getPatientById } from "@/features/admin/services/patient.service";
import { PatientDetail } from "@/features/admin/types/patient";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function PatientDetailPage({ params }: PageProps) {
    const { id } = use(params);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const collapsed = useSidebarStore((state) => state.collapsed);
    const [patient, setPatient] = useState<PatientDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getPatientById(id).then((data) => {
            setPatient(data);
            setLoading(false);
        });
    }, [id]);

    return (
        <div className="min-h-screen bg-background font-sans antialiased text-foreground">
            {/* Sidebar */}
            <Sidebar
                className={`transition-transform duration-300 ease-in-out z-40 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "lg:-translate-x-full" : "lg:translate-x-0"}`}
            />

            {/* Main Content Container */}
            <div className={`flex flex-col min-h-screen transition-[padding-left] duration-300 ${collapsed ? "lg:pl-0" : "lg:pl-64"}`}>
                <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

                <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5 lg:space-y-6">
                    {/* Breadcrumb & Navigation Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <Link
                                href="/admin/patient-management"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted transition-colors"
                                aria-label="Back to patients list"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                            <div>
                                <nav className="text-xs text-muted-foreground mb-0.5">
                                    <span>Patients</span> / <span className="text-foreground font-medium">Patient Details</span>
                                </nav>
                                <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                                    Patient Overview
                                </h1>
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex h-64 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
                            <div className="flex items-center gap-3 text-muted-foreground text-sm">
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                <span>Loading patient record...</span>
                            </div>
                        </div>
                    ) : !patient ? (
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-12 text-center shadow-sm">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-500 mb-3">
                                <UserX className="h-6 w-6" />
                            </div>
                            <h3 className="text-lg font-semibold text-foreground">Patient Not Found</h3>
                            <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                                No patient record matches ID <span className="font-mono font-semibold">#{id}</span>.
                            </p>
                            <Link
                                href="/admin/patient-management"
                                className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
                            >
                                Back to Patients List
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-5 lg:space-y-6">
                            {/* Row 1: Profile Summary Card + Digital Membership Card */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
                                <div className="lg:col-span-8">
                                    <PatientProfileHeader patient={patient} />
                                </div>
                                <div className="lg:col-span-4">
                                    <PatientDigitalCard
                                        memberCard={patient.memberCard}
                                        patientName={patient.name}
                                    />
                                </div>
                            </div>

                            {/* Row 2: Vitals Cards */}
                            <PatientVitalsCards vitals={patient.vitals} />

                            {/* Row 3: Blood Pressure Chart + Medical Conditions */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
                                <div className="lg:col-span-7">
                                    <BloodPressureChart data={patient.bloodPressureData} />
                                </div>
                                <div className="lg:col-span-5">
                                    <MedicalInfoSection
                                        conditions={patient.conditions}
                                        allergies={patient.allergies}
                                    />
                                </div>
                            </div>

                            {/* Row 4: Prescriptions & Health Reports */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
                                <div className="lg:col-span-8">
                                    <PrescriptionTable medications={patient.medications} />
                                </div>
                                <div className="lg:col-span-4">
                                    <HealthReportsList reports={patient.healthReports} />
                                </div>
                            </div>

                            {/* Row 5: Doctor's Clinical Note */}
                            <PatientNoteCard doctorNote={patient.doctorNote} />

                            {/* Row 6: Appointments History & Upcoming */}
                            <PatientAppointmentsTable appointments={patient.appointments} />
                        </div>
                    )}
                </main>

                <Footer />
            </div>

            {/* Mobile Drawer Backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-foreground/40 backdrop-blur-xs lg:hidden transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}
        </div>
    );
}
