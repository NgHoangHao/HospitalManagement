"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { useSidebarStore } from "@/stores/sidebar-store";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { Footer } from "@/components/auth/layout/Footer";
import { PatientsTableToolbar } from "@/admin/components/patients/PatientsTableToolbar";
import { PatientsTable } from "@/admin/components/patients/PatientsTable";
import { usePatients } from "@/features/admin/hooks/usePatients";
import { getPatients } from "@/features/admin/services/patient.service";
import { PatientListItem } from "@/features/admin/types/patient";
import { UserPlus } from "lucide-react";

export default function PatientManagementPage() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const collapsed = useSidebarStore((state) => state.collapsed);
    const [patients, setPatients] = useState<PatientListItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getPatients().then((data) => {
            setPatients(data);
            setLoading(false);
        });
    }, []);

    const {
        searchQuery,
        setSearchQuery,
        genderFilter,
        setGenderFilter,
        ageFilter,
        setAgeFilter,
        patientTypeFilter,
        setPatientTypeFilter,
        conditionFilter,
        setConditionFilter,
        availableConditions,
        selectedIds,
        toggleSelectPatient,
        toggleSelectAll,
        filteredPatients,
        resetFilters,
    } = usePatients({ initialPatients: patients });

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
                    {/* Header Title Section */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                                Patients Management
                            </h1>
                            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                                Overview of inpatient & outpatient records, health statuses, and assignments.
                            </p>
                        </div>

                        <button
                            onClick={() => alert("Add New Patient feature clicked.")}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors self-start sm:self-auto cursor-pointer"
                        >
                            <UserPlus className="h-4 w-4" />
                            <span>Add New Patient</span>
                        </button>
                    </div>

                    {/* Filter Toolbar */}
                    <PatientsTableToolbar
                        searchQuery={searchQuery}
                        onSearchChange={setSearchQuery}
                        genderFilter={genderFilter}
                        onGenderFilterChange={setGenderFilter}
                        ageFilter={ageFilter}
                        onAgeFilterChange={setAgeFilter}
                        patientTypeFilter={patientTypeFilter}
                        onPatientTypeFilterChange={setPatientTypeFilter}
                        conditionFilter={conditionFilter}
                        onConditionFilterChange={setConditionFilter}
                        availableConditions={availableConditions}
                        onResetFilters={resetFilters}
                    />

                    {/* Patient Table */}
                    {loading ? (
                        <div className="flex h-64 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
                            <div className="flex items-center gap-3 text-muted-foreground text-sm">
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                <span>Loading patients data...</span>
                            </div>
                        </div>
                    ) : (
                        <PatientsTable
                            patients={filteredPatients}
                            selectedIds={selectedIds}
                            onToggleSelect={toggleSelectPatient}
                            onToggleSelectAll={toggleSelectAll}
                        />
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
