"use client";

import React from "react";
import { ChatConversation } from "../../types";

interface ChatSidebarProps {
  conversations: ChatConversation[];
  activeConvId: string;
  onSelectConversation: (id: string) => void;
}

export function ChatSidebar({
  conversations,
  activeConvId,
  onSelectConversation,
}: ChatSidebarProps) {
  return (
    <div className="border-r border-slate-100 flex flex-col h-full bg-slate-50/50">
      <div className="p-4 border-b border-slate-100">
        <h3 className="font-bold text-slate-900 text-sm">
          Your Attending Doctors
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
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
                  : "hover:bg-white/80"
              }`}
            >
              <div className="relative flex-shrink-0">
                <img
                  src={conv.doctorAvatar}
                  alt={conv.doctorName}
                  className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                />
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-white" />
              </div>

              <div className="space-y-0.5 flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 text-xs truncate">
                    {conv.doctorName}
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {conv.lastMessageTime}
                  </span>
                </div>
                <p className="text-[11px] text-teal-700 font-medium">
                  {conv.departmentName}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {conv.lastMessage}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-3 border-t border-slate-100 text-[11px] text-slate-400 bg-white text-center">
        Specialist support available during hospital clinic hours
      </div>
    </div>
  );
}

