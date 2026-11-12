"use client";

import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import React, { useState, useEffect, useCallback } from "react";
import { PatientsTableToolbar } from "@/features/admin/components/patients/PatientsTableToolbar";
import { PatientsTable } from "@/features/admin/components/patients/PatientsTable";
import { getPatientsPage } from "@/features/admin/services/patient.service";
import { PatientListItem } from "@/features/admin/types/patient";
import { Download, RefreshCw, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { toast } from "sonner";

export default function PatientManagementPage() {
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
    const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    // Applied search and filter state for API queries
    const [appliedFilters, setAppliedFilters] = useState({
        search: "",
        status: "All",
        gender: "All",
        sortDirection: "DESC" as "ASC" | "DESC",
    });

    const fetchPatients = useCallback(async (
        targetPage: number,
        targetSize: number,
        params: {
            search: string;
            status: string;
            gender: string;
            sortDirection: "ASC" | "DESC";
        }
    ) => {
        setLoading(true);
        try {
            const res = await getPatientsPage({
                page: targetPage,
                size: targetSize,
                search: params.search.trim() || undefined,
                sortDirection: params.sortDirection,
                filter: {
                    status: params.status !== "All" ? params.status : undefined,
                    gender: params.gender !== "All" ? params.gender : undefined,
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
    }, []);

    useEffect(() => {
        let cancelled = false;
        getPatientsPage({
            page: 1,
            size,
            sortDirection: appliedFilters.sortDirection,
        })
            .then((res) => {
                if (cancelled) return;
                setPatients(res.data);
                setTotalPages(res.totalPages || 1);
                setTotalElements(res.totalElements || 0);
            })
            .catch((error) => {
                if (cancelled) return;
                console.error("Failed to fetch patients:", error);
                setPatients([]);
                setTotalPages(1);
                setTotalElements(0);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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

    const handleSearch = () => {
        const newApplied = {
            search: searchQuery,
            status: statusFilter,
            gender: genderFilter,
            sortDirection,
        };
        setPage(1);
        setAppliedFilters(newApplied);
        fetchPatients(1, size, newApplied);
    };

    const handleResetFilters = () => {
        setSearchQuery("");
        setStatusFilter("All");
        setGenderFilter("All");
        setSortDirection("DESC");
        const resetApplied = {
            search: "",
            status: "All",
            gender: "All",
            sortDirection: "DESC" as const,
        };
        setPage(1);
        setAppliedFilters(resetApplied);
        fetchPatients(1, size, resetApplied);
    };

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
        fetchPatients(newPage, size, appliedFilters);
    };

    const handleSizeChange = (newSize: number) => {
        setSize(newSize);
        setPage(1);
        fetchPatients(1, newSize, appliedFilters);
    };

    const handleExportPatients = () => {
        if (patients.length === 0) {
            toast.info("No patients on this page to export");
            return;
        }
        const headers = ["Patient ID", "Full Name", "Gender", "Age", "Phone", "Email", "Status"];
        const rows = patients.map((p) => [
            `"${p.id}"`,
            `"${p.name}"`,
            `"${p.gender}"`,
            String(p.age),
            `"${p.phone ?? ""}"`,
            `"${p.email ?? ""}"`,
            `"${p.userStatus ?? p.status}"`,
        ]);
        const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
        const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `patients-page-${page}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        toast.success("Exported patients CSV");
    };

    return (
        <AdminPageShell>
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

                        <div className="flex items-center gap-2 self-start sm:self-auto">
                            <button
                                type="button"
                                onClick={() => fetchPatients(page, size, appliedFilters)}
                                disabled={loading}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs hover:bg-muted transition-colors cursor-pointer disabled:opacity-50"
                            >
                                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                                <span>Refresh</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleExportPatients}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors cursor-pointer"
                            >
                                <Download className="h-3.5 w-3.5" />
                                <span>Export CSV</span>
                            </button>
                        </div>
                    </div>

                    {/* Filter Toolbar */}
                    <PatientsTableToolbar
                        searchQuery={searchQuery}
                        onSearchChange={setSearchQuery}
                        onSearch={handleSearch}
                        statusFilter={statusFilter}
                        onStatusFilterChange={setStatusFilter}
                        genderFilter={genderFilter}
                        onGenderFilterChange={setGenderFilter}
                        sortDirection={sortDirection}
                        onSortDirectionChange={setSortDirection}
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
                                                onChange={(e) => handleSizeChange(Number(e.target.value))}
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
                                            onClick={() => handlePageChange(1)}
                                            disabled={page === 1}
                                            className="p-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                            title="First Page"
                                        >
                                            <ChevronsLeft className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => handlePageChange(Math.max(page - 1, 1))}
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
                                            onClick={() => handlePageChange(Math.min(page + 1, totalPages))}
                                            disabled={page >= totalPages}
                                            className="p-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                            title="Next Page"
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => handlePageChange(totalPages)}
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
        </AdminPageShell>
    );
}