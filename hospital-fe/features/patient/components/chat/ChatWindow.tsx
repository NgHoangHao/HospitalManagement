"use client";

import React from "react";
import {
  Send,
  CheckCheck,
  Sparkles,
  PhoneCall,
  Wifi,
  WifiOff,
  Loader2,
  MessageSquarePlus,
  Calendar,
} from "lucide-react";
import {
  ChatConversation,
  ChatMessage,
  EligibleChatDoctor,
} from "../../types";
import { formatLastSeen } from "@/lib/presence";

interface ChatWindowProps {
  activeConv: ChatConversation | undefined;
  eligibleDoctors?: EligibleChatDoctor[];
  messages: ChatMessage[];
  messagesLoading?: boolean;
  wsConnected?: boolean;
  doctorPresence?: { online: boolean; lastSeenAt?: string | null };
  isDoctorTyping?: boolean;
  creatingDoctorId?: string | null;
  inputText: string;
  onInputChange: (text: string) => void;
  onSendMessage: (e: React.FormEvent) => void;
  onStartChatWithDoctor?: (doctorId: string) => void;
  quickPrompts: string[];
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export function ChatWindow({
  activeConv,
  eligibleDoctors = [],
  messages,
  messagesLoading = false,
  wsConnected = false,
  doctorPresence,
  isDoctorTyping = false,
  creatingDoctorId = null,
  inputText,
  onInputChange,
  onSendMessage,
  onStartChatWithDoctor,
  quickPrompts,
  messagesEndRef,
}: ChatWindowProps) {
  if (!activeConv) {
    return (
      <div className="md:col-span-2 flex flex-col items-center justify-center p-8 text-center bg-slate-50/30 space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center shadow-xs">
          <MessageSquarePlus className="w-7 h-7" />
        </div>
        <div className="space-y-1 max-w-md">
          <h3 className="text-sm font-bold text-slate-900">
            Select a past doctor to start chatting
          </h3>
          <p className="text-xs text-slate-500">
            You can discuss prescriptions, post-visit symptoms, and follow-up
            appointments directly with doctors you have visited.
          </p>
        </div>

        {eligibleDoctors.length > 0 && onStartChatWithDoctor && (
          <div className="w-full max-w-md space-y-2 text-left">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
              Doctors you&apos;ve had appointments with
            </p>
            <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto pr-1">
              {eligibleDoctors.map((doc) => (
                <button
                  key={doc.doctorId}
                  type="button"
                  disabled={creatingDoctorId === doc.doctorId}
                  onClick={() => onStartChatWithDoctor(doc.doctorId)}
                  className="p-3 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-sm transition-all flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={doc.doctorAvatar}
                      alt={doc.doctorName}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        Dr. {doc.doctorName}
                      </p>
                      <p className="text-[11px] text-teal-700 font-medium truncate">
                        {doc.departmentName}
                        {doc.specialty ? ` • ${doc.specialty}` : ""}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold shrink-0">
                    {creatingDoctorId === doc.doctorId
                      ? "Opening..."
                      : "Chat"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="md:col-span-2 flex flex-col h-full min-h-0 bg-slate-50/30">
      {/* Chat Top Bar */}
      <div className="shrink-0 p-4 bg-white border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={activeConv.doctorAvatar}
            alt={activeConv.doctorName}
            className="w-10 h-10 rounded-xl object-cover border border-slate-200"
          />
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Dr. {activeConv.doctorName}
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
              <span className="text-teal-700 font-medium">
                {activeConv.departmentName}
                {activeConv.specialty ? ` • ${activeConv.specialty}` : ""}
              </span>
              {activeConv.lastAppointmentDate && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Calendar className="w-3 h-3" />
                    Last visit: {activeConv.lastAppointmentDate}
                  </span>
                </>
              )}
              <span>•</span>
              {!wsConnected ? (
                <span className="text-amber-600 font-semibold flex items-center gap-1">
                  <WifiOff className="w-3 h-3" />
                  Reconnecting...
                </span>
              ) : doctorPresence?.online ? (
                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Online
                </span>
              ) : (
                <span className="text-slate-500 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                  {formatLastSeen(doctorPresence?.lastSeenAt)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold ${
              wsConnected
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-amber-50 text-amber-700 border border-amber-200"
            }`}
          >
            <Wifi className="w-3 h-3" />
            {wsConnected ? "WebSocket Connected" : "REST Fallback"}
          </span>
          <a
            href="tel:19001234"
            className="p-2 rounded-xl text-slate-500 hover:text-teal-700 hover:bg-slate-100 transition-colors"
            title="Call medical support hotline"
          >
            <PhoneCall className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
        <div className="text-center my-2">
          <span className="px-3 py-1 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500">
            Secure consultation channel for patients with past appointments with
            Dr. {activeConv.doctorName}
          </span>
        </div>

        {messagesLoading ? (
          <div className="py-16 text-center space-y-2">
            <Loader2 className="w-6 h-6 text-teal-600 animate-spin mx-auto" />
            <p className="text-xs text-slate-400">Loading message history...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="py-14 text-center space-y-2">
            <p className="text-xs font-semibold text-slate-600">
              No messages in this conversation yet
            </p>
            <p className="text-[11px] text-slate-400">
              Send a question or choose a suggestion below to start chatting
              with Dr. {activeConv.doctorName}.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderRole === "PATIENT";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isMe ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[80%] sm:max-w-md p-3.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                    isMe
                      ? "bg-teal-600 text-white rounded-tr-xs"
                      : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                </div>
                <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400 px-1">
                  <span>{msg.timestamp}</span>
                  {isMe && (
                    <CheckCheck
                      className={`w-3.5 h-3.5 ${
                        msg.isRead ? "text-teal-600" : "text-slate-300"
                      }`}
                    />
                  )}
                </div>
              </div>
            );
          })
        )}

        {isDoctorTyping && (
          <div className="flex items-center gap-2 text-xs text-slate-500 pl-1">
            <div className="px-3 py-2 rounded-2xl bg-white border border-slate-200 inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-bounce [animation-delay:150ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-bounce [animation-delay:300ms]" />
              <span className="text-[11px] text-slate-500 ml-1">
                Dr. {activeConv.doctorName} is typing...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggested Prompts */}
      <div className="shrink-0 px-4 py-2 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto">
        <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-teal-600" /> Quick replies:
        </span>
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onInputChange(p)}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 text-[11px] whitespace-nowrap transition-colors"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={onSendMessage}
        className="shrink-0 p-3 bg-white border-t border-slate-100 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder={`Type a message to Dr. ${activeConv.doctorName}...`}
          className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="p-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
