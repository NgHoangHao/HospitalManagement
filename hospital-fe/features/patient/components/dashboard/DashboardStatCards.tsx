"use client";

import React from "react";
import {
  Users,
  CreditCard,
  Stethoscope,
  Calendar as CalendarIcon,
  TrendingUp,
} from "lucide-react";
import { Appointment, Invoice, QueueTicket } from "../../types";

interface DashboardStatCardsProps {
  queueTicket: QueueTicket | null;
  upcomingAppointment: Appointment | null;
  pendingInvoice: Invoice | null;
}

export function DashboardStatCards({
  queueTicket,
  upcomingAppointment,
  pendingInvoice,
}: DashboardStatCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Card 1: Live Queue Ticket */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 rounded-xl bg-secondary text-primary flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          {queueTicket ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
              Live Today
            </span>
          ) : (
            <span className="text-[10px] font-semibold text-muted-foreground">
              No Ticket
            </span>
          )}
        </div>
        <div className="mt-3">
          <p className="text-xs text-muted-foreground font-medium">
            Your Queue Number
          </p>
          <h3 className="text-2xl font-black text-foreground mt-0.5">
            {queueTicket ? queueTicket.ticketNumber : "—"}
          </h3>
          <p className="text-xs text-primary font-semibold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>
              {queueTicket
                ? `Now Serving: ${queueTicket.currentServing}`
                : "Ready for next appointment"}
            </span>
          </p>
        </div>
      </div>

      {/* Card 2: Upcoming Appointments */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 rounded-xl bg-secondary text-primary flex items-center justify-center">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
            Schedule
          </span>
        </div>
        <div className="mt-3">
          <p className="text-xs text-muted-foreground font-medium">
            Upcoming Appointment
          </p>
          <h3 className="text-2xl font-black text-foreground mt-0.5">
            {upcomingAppointment ? "1 Appointment" : "0 Appointments"}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 truncate">
            {upcomingAppointment
              ? `${upcomingAppointment.timeSlot} • ${upcomingAppointment.departmentName}`
              : "No upcoming visits"}
          </p>
        </div>
      </div>

      {/* Card 3: Pending Invoices */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
          {pendingInvoice ? (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
              Awaiting VietQR
            </span>
          ) : (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              Settled
            </span>
          )}
        </div>
        <div className="mt-3">
          <p className="text-xs text-muted-foreground font-medium">
            Pending Hospital Bill
          </p>
          <h3
            className={`text-2xl font-black mt-0.5 ${
              pendingInvoice ? "text-rose-600" : "text-foreground"
            }`}
          >
            {pendingInvoice
              ? `${pendingInvoice.totalAmount.toLocaleString("en-US")} VND`
              : "0 VND"}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 truncate">
            {pendingInvoice ? "Pharmacy & Diagnostics" : "No outstanding fees"}
          </p>
        </div>
      </div>

      {/* Card 4: Assigned Doctor */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 rounded-xl bg-secondary text-primary flex items-center justify-center">
            <Stethoscope className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
            On Duty
          </span>
        </div>
        <div className="mt-3">
          <p className="text-xs text-muted-foreground font-medium">
            Attending Specialist
          </p>
          <h3 className="text-base font-bold text-foreground mt-0.5 truncate">
            {upcomingAppointment
              ? upcomingAppointment.doctorName
              : "Dr. Marcus Vance"}
          </h3>
          <p className="text-xs text-primary font-medium mt-1">
            {upcomingAppointment
              ? upcomingAppointment.roomNumber
              : "Room 204 (Wing A)"}
          </p>
        </div>
      </div>
    </div>
  );
}

