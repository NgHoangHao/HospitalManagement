"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { useSidebarStore } from "@/stores/sidebar-store";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { Footer } from "@/components/auth/layout/Footer";
import { PatientsTableToolbar } from "@/admin/components/patients/PatientsTableToolbar";
import { PatientsTable } from "@/admin/components/patients/PatientsTable";
import { getPatientsPage } from "@/features/admin/services/patient.service";
import { PatientListItem } from "@/features/admin/types/patient";
import { UserPlus, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

export default function PatientManagementPage() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const collapsed = useSidebarStore((state) => state.collapsed);
    const [patients, setPatients] = useState<PatientListItem[]>([]);
    const [loading, setLoading] = useState(true);

    // Pagination state
    const [page, setPage] = useState(1);
    const [size, setSize] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);

    // Filters state
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [genderFilter, setGenderFilter] = useState("All");
    const [ageFilter, setAgeFilter] = useState("");
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    // Debounced search and age
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [debouncedAge, setDebouncedAge] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
            setPage(1);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedAge(ageFilter);
            setPage(1);
        }, 400);
        return () => clearTimeout(timer);
    }, [ageFilter]);

    const fetchPatients = useCallback(async () => {
        setLoading(true);
        try {
            // Validate age filter before sending (exact integer like 18 or range like 18-25)
            let validAge: string | undefined = undefined;
            if (debouncedAge.trim()) {
                const cleaned = debouncedAge.trim();
                if (/^\d+(\s*-\s*\d+)?$/.test(cleaned)) {
                    validAge = cleaned.replace(/\s+/g, "");
                }
            }

            const res = await getPatientsPage({
                page,
                size,
                search: debouncedSearch.trim() || undefined,
                filter: {
                    status: statusFilter !== "All" ? statusFilter : undefined,
                    gender: genderFilter !== "All" ? genderFilter : undefined,
                    age: validAge,
                },
            });

            setPatients(res.data);
            setTotalPages(res.totalPages || 1);
            setTotalElements(res.totalElements || 0);
        } catch (error) {
            console.error("Failed to fetch patients:", error);
            setPatients([]);
            setTotalPages(1);
            setTotalElements(0);
        } finally {
            setLoading(false);
        }
    }, [page, size, debouncedSearch, debouncedAge, statusFilter, genderFilter]);

    useEffect(() => {
        fetchPatients();
    }, [fetchPatients]);

    const toggleSelectPatient = (id: string) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === patients.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(patients.map((p) => p.id));
        }
    };

    const handleResetFilters = () => {
        setSearchQuery("");
        setStatusFilter("All");
        setGenderFilter("All");
        setAgeFilter("");
        setPage(1);
    };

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
                        statusFilter={statusFilter}
                        onStatusFilterChange={(val) => {
                            setStatusFilter(val);
                            setPage(1);
                        }}
                        genderFilter={genderFilter}
                        onGenderFilterChange={(val) => {
                            setGenderFilter(val);
                            setPage(1);
                        }}
                        ageFilter={ageFilter}
                        onAgeFilterChange={setAgeFilter}
                        onResetFilters={handleResetFilters}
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
                        <>
                            <PatientsTable
                                patients={patients}
                                selectedIds={selectedIds}
                                onToggleSelect={toggleSelectPatient}
                                onToggleSelectAll={toggleSelectAll}
                            />

                            {/* Pagination controls */}
                            {totalElements > 0 && (
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-2 py-3 text-xs text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <span>
                                            Showing <span className="font-semibold text-foreground">{(page - 1) * size + 1}</span> to{" "}
                                            <span className="font-semibold text-foreground">
                                                {Math.min(page * size, totalElements)}
                                            </span>{" "}
                                            of <span className="font-semibold text-foreground">{totalElements}</span> results
                                        </span>
                                        <div className="h-4 w-px bg-border mx-1" />
                                        <div className="flex items-center gap-1.5">
                                            <span>Rows:</span>
                                            <select
                                                value={size}
                                                onChange={(e) => {
                                                    setSize(Number(e.target.value));
                                                    setPage(1);
                                                }}
                                                className="rounded-lg border border-border bg-card px-2 py-1 text-xs text-foreground cursor-pointer"
                                            >
                                                <option value={10}>10</option>
                                                <option value={20}>20</option>
                                                <option value={50}>50</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <button
                                            onClick={() => setPage(1)}
                                            disabled={page === 1}
                                            className="p-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                            title="First Page"
                                        >
                                            <ChevronsLeft className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                                            disabled={page === 1}
                                            className="p-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                            title="Previous Page"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>

                                        <span className="px-3 py-1 font-medium text-foreground">
                                            Page {page} of {totalPages}
                                        </span>

                                        <button
                                            onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                                            disabled={page >= totalPages}
                                            className="p-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                            title="Next Page"
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => setPage(totalPages)}
                                            disabled={page >= totalPages}
                                            className="p-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                            title="Last Page"
                                        >
                                            <ChevronsRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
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
