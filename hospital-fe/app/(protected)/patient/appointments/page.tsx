"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  CalendarCheck2,
  Clock,
  CheckCircle2,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { patientService } from "@/features/patient/services/patientService";
import { Appointment, AppointmentStatus } from "@/features/patient/types";

type TabFilter = "ALL" | "UPCOMING" | "COMPLETED";

export default function AppointmentsListPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<TabFilter>("ALL");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchAppointments = useCallback(
    async (targetPage: number, tab: TabFilter) => {
      setLoading(true);
      try {
        const filter: Record<string, string> = {};
        if (tab === "UPCOMING") {
          filter.status = "BOOKED";
        } else if (tab === "COMPLETED") {
          filter.status = "COMPLETED";
        }

        const res = await patientService.getAppointmentsPage({
          page: targetPage,
          size,
          sortDirection: "DESC",
          filter,
        });

        setAppointments(res.data);
        setTotalPages(Math.max(1, res.totalPages || 1));
        setTotalElements(res.totalElements || 0);
      } catch (error) {
        console.error("Failed to fetch appointments:", error);
        setAppointments([]);
        setTotalPages(1);
        setTotalElements(0);
      } finally {
        setLoading(false);
      }
    },
    [size]
  );

  useEffect(() => {
    fetchAppointments(page, activeTab);
  }, [page, activeTab, fetchAppointments]);

  const handleTabChange = (tab: TabFilter) => {
    setActiveTab(tab);
    setPage(1);
  };

  const handleViewDetail = async (apt: Appointment) => {
    setDetailModalOpen(true);
    setDetailLoading(true);
    setSelectedApt(apt);
    try {
      const detail = await patientService.getAppointmentDetail(apt.id);
      setSelectedApt(detail);
    } catch (error) {
      console.error("Failed to load appointment detail:", error);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCloseDetail = () => {
    setDetailModalOpen(false);
    setSelectedApt(null);
  };

  const filteredAppointments = appointments.filter((apt) => {
    if (activeTab === "ALL") return true;
    return apt.status === activeTab;
  });

  const getStatusBadge = (status: AppointmentStatus) => {
    switch (status) {
      case "UPCOMING":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
            <Clock className="w-3.5 h-3.5" />
            Upcoming
          </span>
        );
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Completed
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            My Appointments
          </h1>
          <p className="text-xs text-slate-500">
            Track and manage your scheduled consultations, queue tickets, and
            payment statuses
          </p>
        </div>
        <Link
          href="/patient/appointments/booking"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition-all self-start sm:self-auto"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>Book New Appointment</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
        {[
          { key: "ALL" as const, label: "All" },
          { key: "UPCOMING" as const, label: "Upcoming" },
          { key: "COMPLETED" as const, label: "Completed" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => handleTabChange(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? "bg-teal-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Appointment Cards List */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-teal-600" />
          <span>Loading your appointments...</span>
        </div>
      ) : filteredAppointments.length > 0 ? (
        <div className="space-y-4">
          {filteredAppointments.map((apt) => (
            <div
              key={apt.id}
              className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs hover:border-teal-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              {/* Doctor and Department Info */}
              <div className="flex items-start gap-4">
                <img
                  src={apt.doctorAvatar}
                  alt={apt.doctorName}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-100 flex-shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                      {apt.departmentName}
                    </span>
                    {getStatusBadge(apt.status)}
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {apt.doctorTitle ? `${apt.doctorTitle} ` : ""}
                    {apt.doctorName}
                  </h3>
                  <p className="text-xs text-slate-500">{apt.serviceName}</p>
                  <p className="text-xs text-slate-400">
                    Appointment Code: {apt.code}
                  </p>
                </div>
              </div>

              {/* Date, Time & Room */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl md:min-w-[280px]">
                <div>
                  <span className="text-slate-400 block text-[10px]">Date</span>
                  <span className="font-bold text-slate-800">{apt.date}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">
                    Time Slot
                  </span>
                  <span className="font-bold text-teal-700">
                    {apt.timeSlot}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">
                    Clinic Room
                  </span>
                  <span className="font-bold text-slate-800">
                    {apt.roomNumber}
                    {apt.floor ? ` (${apt.floor})` : ""}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">
                    Queue Number
                  </span>
                  <span className="font-black text-teal-800 text-sm">
                    {apt.queueTicketNumber || "Pending"}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex md:flex-col items-center justify-end gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                <button
                  type="button"
                  onClick={() => handleViewDetail(apt)}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold text-center transition-colors"
                >
                  Details
                </button>
              </div>
            </div>
          ))}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
              <span>
                Showing page{" "}
                <strong className="text-slate-800">{page}</strong> of{" "}
                <strong className="text-slate-800">{totalPages}</strong> (
                {totalElements} total)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <CalendarCheck2 className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">
            No Appointments Found
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You do not have any scheduled appointments under this tab. Click
            below to book an appointment.
          </p>
          <Link
            href="/patient/appointments/booking"
            className="inline-block px-5 py-2.5 bg-teal-600 text-white rounded-2xl text-xs font-bold hover:bg-teal-700 transition-colors shadow-xs"
          >
            Book Appointment Now
          </Link>
        </div>
      )}

      {/* Detail Modal */}
      {detailModalOpen && selectedApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 border border-slate-100 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                Appointment Details
              </h3>
              <button
                onClick={handleCloseDetail}
                className="text-slate-400 hover:text-slate-700 text-xs font-bold"
              >
                Close
              </button>
            </div>

            {detailLoading ? (
              <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                <span>Loading appointment details...</span>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Appointment Code:</span>
                  <span className="font-mono font-bold text-slate-800">
                    {selectedApt.code}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Attending Doctor:</span>
                  <span className="font-bold text-slate-800">
                    {selectedApt.doctorTitle
                      ? `${selectedApt.doctorTitle} `
                      : ""}
                    {selectedApt.doctorName}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Department:</span>
                  <span className="font-semibold text-teal-700">
                    {selectedApt.departmentName}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Consultation Package:</span>
                  <span className="font-medium text-slate-800">
                    {selectedApt.serviceName}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Date & Time:</span>
                  <span className="font-bold text-slate-800">
                    {selectedApt.date} ({selectedApt.timeSlot})
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Clinic Room:</span>
                  <span className="font-bold text-slate-800">
                    {selectedApt.roomNumber}
                    {selectedApt.floor ? ` (${selectedApt.floor})` : ""}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Queue Number:</span>
                  <span className="font-black text-teal-700 text-sm">
                    {selectedApt.queueTicketNumber || "Pending"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Consultation Fee:</span>
                  <span className="font-bold text-slate-800">
                    {(selectedApt.consultationFee ?? 0).toLocaleString("en-US")}{" "}
                    VND (Paid)
                  </span>
                </div>
                {selectedApt.notes && (
                  <div className="py-1.5">
                    <span className="text-slate-500 block mb-1">
                      Symptoms / Notes:
                    </span>
                    <p className="bg-slate-50 p-2 rounded-xl text-slate-700 italic">
                      {selectedApt.notes}
                    </p>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={handleCloseDetail}
              className="w-full py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors"
            >
              Close Window
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
