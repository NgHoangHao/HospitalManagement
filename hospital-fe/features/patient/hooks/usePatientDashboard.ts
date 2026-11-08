"use client";

import { useState, useEffect } from "react";
import { profileService } from "../services/profile.service";
import { queueService } from "../services/queue.service";
import { appointmentService } from "../services/appointment.service";
import { billingService } from "../services/billing.service";
import {
  PatientProfile,
  Appointment,
  QueueTicket,
  Doctor,
  Invoice,
} from "../types";

export function usePatientDashboard() {
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [queueTicket, setQueueTicket] = useState<QueueTicket | null>(null);
  const [upcomingAppointment, setUpcomingAppointment] =
    useState<Appointment | null>(null);
  const [pendingInvoice, setPendingInvoice] = useState<Invoice | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [prof, queue, apts, invs, docs] = await Promise.all([
          profileService.getProfile(),
          queueService.getQueueTicket(),
          appointmentService.getAppointments(),
          billingService.getInvoices(),
          appointmentService.getDoctors(),
        ]);
        setProfile(prof);
        setQueueTicket(queue);
        const upcoming = apts.find((a) => a.status === "UPCOMING");
        setUpcomingAppointment(upcoming || null);
        const pending = invs.find((i) => i.status === "PENDING");
        setPendingInvoice(pending || null);
        setDoctors(docs.slice(0, 4));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return {
    profile,
    queueTicket,
    upcomingAppointment,
    pendingInvoice,
    doctors,
    loading,
  };
}

