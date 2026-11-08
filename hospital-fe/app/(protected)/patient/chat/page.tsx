"use client";

import React from "react";
import { usePatientChat } from "@/features/patient/hooks/usePatientChat";
import { ChatSidebar } from "@/features/patient/components/chat/ChatSidebar";
import { ChatWindow } from "@/features/patient/components/chat/ChatWindow";

export default function PatientChatPage() {
  const {
    conversations,
    activeConvId,
    setActiveConvId,
    activeConv,
    messages,
    inputText,
    setInputText,
    loading,
    messagesEndRef,
    quickPrompts,
    handleSendMessage,
  } = usePatientChat();

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">
          Loading conversation with doctor...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Doctor Consultation & Post-Visit Chat
        </h1>
        <p className="text-xs text-slate-500">
          Direct communication channel with your attending physician for
          prescription inquiries and recovery monitoring
        </p>
      </div>

      {/* Main Chat Layout */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-3 h-[680px]">
        <ChatSidebar
          conversations={conversations}
          activeConvId={activeConvId}
          onSelectConversation={setActiveConvId}
        />

        <ChatWindow
          activeConv={activeConv}
          messages={messages}
          inputText={inputText}
          onInputChange={setInputText}
          onSendMessage={handleSendMessage}
          quickPrompts={quickPrompts}
          messagesEndRef={messagesEndRef}
        />
      </div>
    </div>
  );
}
