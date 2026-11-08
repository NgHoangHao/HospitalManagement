"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { bookingService } from "../services/booking.service";
import { useBookingStore } from "./useBookingStore";
import { BookingDepartment } from "../types";

const PAGE_SIZE = 6;

export function useBookingDepartment() {
  const router = useRouter();
  const { departmentId, searchQuery, setDepartment, reset } = useBookingStore();
  const [departments, setDepartments] = useState<BookingDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    bookingService
      .getDepartments()
      .then((list) =>
        setDepartments(list.filter((d) => !d.status || d.status === "ACTIVE"))
      )
      .catch(() => setError("Failed to load departments."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = (searchQuery || "").trim().toLowerCase();
    if (!q) return departments;
    return departments.filter((d) =>
      d.departmentName.toLowerCase().includes(q)
    );
  }, [departments, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);

  useEffect(() => {
    setPage(0);
  }, [searchQuery]);

  const pageItems = filtered.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE
  );

  const selected = departments.find((d) => d.departmentId === departmentId);

  return {
    router,
    departmentId,
    searchQuery,
    setDepartment,
    reset,
    departments,
    loading,
    error,
    page,
    setPage,
    filtered,
    totalPages,
    currentPage,
    pageItems,
    selected,
  };
}

