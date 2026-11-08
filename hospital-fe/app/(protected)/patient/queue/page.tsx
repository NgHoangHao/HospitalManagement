"use client";

import React from "react";
import { usePatientQueue } from "@/features/patient/hooks/usePatientQueue";
import { QueueHeader } from "@/features/patient/components/queue/QueueHeader";
import { QueueBoard } from "@/features/patient/components/queue/QueueBoard";
import { QueueGuidelines } from "@/features/patient/components/queue/QueueGuidelines";
import { QueueEmptyState } from "@/features/patient/components/queue/QueueEmptyState";

export default function PatientQueuePage() {
  const {
    ticket,
    loading,
    isCallingMe,
    setIsCallingMe,
    soundEnabled,
    setSoundEnabled,
    handleSimulateNextCall,
  } = usePatientQueue();

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">
          Connecting to live clinic queue system...
        </p>
      </div>
    );
  }

  if (!ticket) {
    return <QueueEmptyState />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <QueueHeader
        ticket={ticket}
        isCallingMe={isCallingMe}
        onAcknowledgeCall={() => setIsCallingMe(false)}
        onSimulateNextCall={handleSimulateNextCall}
      />

      <QueueBoard
        ticket={ticket}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
      />

      <QueueGuidelines ticket={ticket} />
    </div>
  );
}
