"use client";

import React from "react";
import { Send, CheckCheck, Sparkles, PhoneCall } from "lucide-react";
import { ChatConversation, ChatMessage } from "../../types";

interface ChatWindowProps {
  activeConv: ChatConversation | undefined;
  messages: ChatMessage[];
  inputText: string;
  onInputChange: (text: string) => void;
  onSendMessage: (e: React.FormEvent) => void;
  quickPrompts: string[];
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export function ChatWindow({
  activeConv,
  messages,
  inputText,
  onInputChange,
  onSendMessage,
  quickPrompts,
  messagesEndRef,
}: ChatWindowProps) {
  if (!activeConv) {
    return (
      <div className="md:col-span-2 flex items-center justify-center text-slate-400 text-xs">
        Select a doctor from the list to begin conversation
      </div>
    );
  }

  return (
    <div className="md:col-span-2 flex flex-col h-full bg-slate-50/30">
      {/* Chat Top Bar */}
      <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={activeConv.doctorAvatar}
            alt={activeConv.doctorName}
            className="w-10 h-10 rounded-xl object-cover border border-slate-200"
          />
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              {activeConv.doctorName}
            </h3>
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="text-teal-700 font-medium">
                {activeConv.departmentName}
              </span>
              <span>•</span>
              <span className="text-emerald-600 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Online
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="tel:19001234"
            className="p-2 rounded-xl text-slate-500 hover:text-teal-700 hover:bg-slate-100 transition-colors"
            title="Call medical helpline"
          >
            <PhoneCall className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="text-center my-2">
          <span className="px-3 py-1 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500">
            Encrypted Medlink EMR Clinical Messaging
          </span>
        </div>

        {messages.map((msg) => {
          const isMe = msg.senderRole === "PATIENT";
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[80%] sm:max-w-md p-3.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                  isMe
                    ? "bg-teal-600 text-white rounded-tr-xs"
                    : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs"
                }`}
              >
                <p>{msg.text}</p>
              </div>
              <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400 px-1">
                <span>{msg.timestamp}</span>
                {isMe && <CheckCheck className="w-3 h-3 text-teal-600" />}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggested Prompts */}
      <div className="px-4 py-2 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto">
        <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-teal-600" /> Quick prompts:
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
        className="p-3 bg-white border-t border-slate-100 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="Type your message or question for the doctor..."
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

