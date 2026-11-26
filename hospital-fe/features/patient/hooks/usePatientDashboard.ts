"use client";

import { useState, useEffect } from "react";
import { profileService } from "../services/profile.service";
import { appointmentService } from "../services/appointment.service";
import { billingService } from "../services/billing.service";
import {
  PatientProfile,
  Appointment,
} from "../types";

export function usePatientDashboard() {
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [upcomingAppointment, setUpcomingAppointment] =
    useState<Appointment | null>(null);
  const [totalTodayAppointments, setTotalTodayAppointments] =
    useState<number>(0);
  const [pendingTotal, setPendingTotal] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [prof, todaySummary, pendingAmount] = await Promise.all([
          profileService.getProfile(),
          appointmentService.getTodayAppointmentSummary(),
          billingService.getPendingGrandTotal(),
        ]);
        setProfile(prof);
        setUpcomingAppointment(todaySummary.latestAppointment);
        setTotalTodayAppointments(todaySummary.totalToday);
        setPendingTotal(pendingAmount);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return {
    profile,
    upcomingAppointment,
    totalTodayAppointments,
    pendingTotal,
    loading,
  };
}

