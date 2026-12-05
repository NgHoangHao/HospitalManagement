"use client";

import React from "react";
import {
  Search,
  MessageSquarePlus,
  CalendarCheck,
  Loader2,
  Stethoscope,
} from "lucide-react";
import { ChatConversation, EligibleChatDoctor, PresenceMap } from "../../types";
import { formatLastSeen } from "@/lib/presence";

interface ChatSidebarProps {
  conversations: ChatConversation[];
  eligibleDoctors: EligibleChatDoctor[];
  activeConvId: string;
  creatingDoctorId: string | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectConversation: (id: string) => void;
  onStartChatWithDoctor: (doctorId: string) => void;
  onOpenNewChatModal: () => void;
  presence: PresenceMap;
}

export function ChatSidebar({
  presence,
  conversations,
  eligibleDoctors,
  activeConvId,
  creatingDoctorId,
  searchQuery,
  onSearchChange,
  onSelectConversation,
  onStartChatWithDoctor,
  onOpenNewChatModal,
}: ChatSidebarProps) {
  const unstartedDoctors = eligibleDoctors.filter(
    (doc) => !conversations.some((c) => c.doctorId === doc.doctorId)
  );

  return (
    <div className="border-r border-slate-100 flex flex-col h-full bg-slate-50/50">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-slate-100 space-y-3 bg-white">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Your Attending Doctors
            </h3>
            <p className="text-[11px] text-slate-500">
              {eligibleDoctors.length}{" "}
              {eligibleDoctors.length === 1 ? "doctor" : "doctors"} with past
              appointments
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenNewChatModal}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 font-semibold text-xs transition-colors"
            title="Select a past doctor to start a conversation"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>New chat</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search doctors, specialties..."
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
          />
        </div>
      </div>

      {/* Conversations & Eligible Doctors List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-3">
        {/* Active Conversations */}
        {conversations.length > 0 && (
          <div className="space-y-1">
            <p className="px-2 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Conversations ({conversations.length})
            </p>
            {conversations.map((conv) => {
              const isActive = conv.id === activeConvId;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => onSelectConversation(conv.id)}
                  className={`w-full p-3 rounded-2xl text-left transition-all flex items-start gap-3 ${
                    isActive
                      ? "bg-white shadow-sm border border-teal-200 ring-1 ring-teal-100"
                      : "hover:bg-white/80 border border-transparent"
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={conv.doctorAvatar}
                      alt={conv.doctorName}
                      className="w-11 h-11 rounded-xl object-cover border border-slate-200 bg-white"
                    />
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-white ${
                        presence[conv.doctorId]?.online
                          ? "bg-emerald-500"
                          : "bg-slate-300"
                      }`}
                      title={
                        presence[conv.doctorId]?.online
                          ? "Online"
                          : formatLastSeen(presence[conv.doctorId]?.lastSeenAt)
                      }
                    />
                  </div>

                  <div className="space-y-0.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="font-bold text-slate-900 text-xs truncate">
                        Dr. {conv.doctorName}
                      </h4>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {conv.lastMessageTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1">
                      <p className="text-[11px] text-teal-700 font-medium truncate">
                        {conv.departmentName}
                        {conv.specialty ? ` • ${conv.specialty}` : ""}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 min-w-[18px] text-center rounded-full bg-teal-600 text-white text-[10px] font-bold">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>

                    <p
                      className={`text-xs truncate ${
                        conv.unreadCount > 0
                          ? "font-semibold text-slate-800"
                          : "text-slate-500"
                      }`}
                    >
                      {conv.lastMessage}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Eligible Attending Doctors without an active conversation yet */}
        {unstartedDoctors.length > 0 && (
          <div className="space-y-1 pt-1">
            <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Past Doctors ({unstartedDoctors.length})
            </p>
            {unstartedDoctors.map((doc) => {
              const isCreating = creatingDoctorId === doc.doctorId;
              return (
                <button
                  key={doc.doctorId}
                  type="button"
                  disabled={isCreating}
                  onClick={() => onStartChatWithDoctor(doc.doctorId)}
                  className="w-full p-3 rounded-2xl text-left transition-all flex items-start gap-3 hover:bg-white border border-dashed border-slate-200 hover:border-teal-300 group disabled:opacity-60"
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={doc.doctorAvatar}
                      alt={doc.doctorName}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-200 bg-white"
                    />
                  </div>

                  <div className="space-y-0.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="font-bold text-slate-800 text-xs truncate group-hover:text-teal-700">
                        Dr. {doc.doctorName}
                      </h4>
                      {isCreating ? (
                        <Loader2 className="w-3.5 h-3.5 text-teal-600 animate-spin shrink-0" />
                      ) : (
                        <span className="text-[10px] font-semibold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full shrink-0">
                          + Message
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-teal-700 font-medium truncate">
                      {doc.departmentName}
                    </p>
                    {doc.lastAppointmentDate && (
                      <p className="text-[10px] text-slate-400 flex items-center gap-1">
                        <CalendarCheck className="w-3 h-3 text-slate-400" />
                        Last visit: {doc.lastAppointmentDate}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Empty state when no doctors or conversations found */}
        {conversations.length === 0 && unstartedDoctors.length === 0 && (
          <div className="py-12 px-4 text-center space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Stethoscope className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-slate-700">
              No conversations yet
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Once you book an appointment with a doctor, your attending doctors
              will appear here for direct messaging.
            </p>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-slate-100 text-[11px] text-slate-400 bg-white text-center">
        Secure online consultation powered by STOMP WebSocket
      </div>
    </div>
  );
}
