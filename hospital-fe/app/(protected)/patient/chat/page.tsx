"use client";

import React, { useState } from "react";
import {
  MessageSquarePlus,
  Wifi,
  WifiOff,
  RefreshCw,
  X,
  Calendar,
  Clock,
  CheckCircle2,
  Stethoscope,
  AlertCircle,
} from "lucide-react";
import { usePatientChat } from "@/features/patient/hooks/usePatientChat";
import { ChatSidebar } from "@/features/patient/components/chat/ChatSidebar";
import { ChatWindow } from "@/features/patient/components/chat/ChatWindow";

export default function PatientChatPage() {
  const {
    conversations,
    eligibleDoctors,
    allEligibleDoctors,
    activeConvId,
    setActiveConvId,
    activeConv,
    messages,
    inputText,
    setInputText,
    loading,
    messagesLoading,
    creatingDoctorId,
    wsConnected,
    presence,
    isDoctorTyping,
    searchQuery,
    setSearchQuery,
    error,
    messagesEndRef,
    quickPrompts,
    handleSendMessage,
    handleStartChatWithDoctor,
    refreshChat,
  } = usePatientChat();

  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);

  const onPickDoctorFromModal = async (doctorId: string) => {
    await handleStartChatWithDoctor(doctorId);
    setIsDoctorModalOpen(false);
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">
          Loading your past doctors & conversations...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Doctor Consultation & Post-Visit Chat
          </h1>
          <p className="text-xs text-slate-500">
            Direct STOMP WebSocket messaging channel with doctors you have had
            appointments with
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
              wsConnected
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            {wsConnected ? (
              <>
                <Wifi className="w-3.5 h-3.5" />
                STOMP Connected
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                Connecting to WS...
              </>
            )}
          </span>

          <button
            type="button"
            onClick={refreshChat}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsDoctorModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm transition-colors"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>Select a Past Doctor ({allEligibleDoctors.length})</span>
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={refreshChat}
            className="px-2.5 py-1 rounded-lg bg-white border border-rose-200 font-semibold hover:bg-rose-100 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Chat Layout */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-3 h-[680px]">
        <ChatSidebar
          conversations={conversations}
          eligibleDoctors={eligibleDoctors}
          activeConvId={activeConvId}
          creatingDoctorId={creatingDoctorId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectConversation={setActiveConvId}
          onStartChatWithDoctor={handleStartChatWithDoctor}
          onOpenNewChatModal={() => setIsDoctorModalOpen(true)}
          presence={presence}
        />

        <ChatWindow
          activeConv={activeConv}
          doctorPresence={activeConv ? presence[activeConv.doctorId] : undefined}
          eligibleDoctors={allEligibleDoctors}
          messages={messages}
          messagesLoading={messagesLoading}
          wsConnected={wsConnected}
          isDoctorTyping={isDoctorTyping}
          creatingDoctorId={creatingDoctorId}
          inputText={inputText}
          onInputChange={setInputText}
          onSendMessage={handleSendMessage}
          onStartChatWithDoctor={handleStartChatWithDoctor}
          quickPrompts={quickPrompts}
          messagesEndRef={messagesEndRef}
        />
      </div>

      {/* Modal: Select Attending Doctor from Appointment History */}
      {isDoctorModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Doctors You&apos;ve Had Appointments With
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Select a doctor to start or continue a consultation
                    conversation
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDoctorModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 max-h-[420px] overflow-y-auto space-y-2.5">
              {allEligibleDoctors.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <Stethoscope className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-semibold text-slate-700">
                    You haven&apos;t had any appointments with a doctor yet
                  </p>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                    Chat is only available with doctors you have previously had
                    appointments with.
                  </p>
                </div>
              ) : (
                allEligibleDoctors.map((doc) => {
                  const hasConv = Boolean(doc.conversationId);
                  const isCreating = creatingDoctorId === doc.doctorId;

                  return (
                    <div
                      key={doc.doctorId}
                      className="p-3.5 rounded-2xl border border-slate-200 hover:border-teal-300 bg-slate-50/50 hover:bg-white transition-all flex items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <img
                          src={doc.doctorAvatar}
                          alt={doc.doctorName}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
                        />
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-slate-900 truncate">
                              Dr. {doc.doctorName}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 text-[10px] font-semibold">
                              {doc.totalAppointments}{" "}
                              {doc.totalAppointments === 1 ? "visit" : "visits"}
                            </span>
                          </div>

                          <p className="text-[11px] text-teal-700 font-medium truncate">
                            {doc.departmentName}
                            {doc.specialty ? ` • ${doc.specialty}` : ""}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                            {doc.lastAppointmentDate && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-slate-400" />
                                {doc.lastAppointmentDate}
                              </span>
                            )}
                            {doc.lastAppointmentTimeSlot && (
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3 text-slate-400" />
                                {doc.lastAppointmentTimeSlot}
                              </span>
                            )}
                            {doc.lastAppointmentStatus && (
                              <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                                <CheckCircle2 className="w-3 h-3" />
                                {doc.lastAppointmentStatus}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isCreating}
                        onClick={() => onPickDoctorFromModal(doc.doctorId)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all ${
                          hasConv
                            ? "bg-white border border-teal-200 text-teal-700 hover:bg-teal-50"
                            : "bg-teal-600 text-white hover:bg-teal-700 shadow-xs"
                        } disabled:opacity-50`}
                      >
                        {isCreating
                          ? "Creating..."
                          : hasConv
                          ? "Open Chat"
                          : "Start Chat"}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setIsDoctorModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
