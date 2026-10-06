"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Send,
  Paperclip,
  CheckCheck,
  Stethoscope,
  Info,
  Clock,
  Sparkles,
  PhoneCall,
} from "lucide-react";
import { patientService } from "@/features/patient/services/patientService";
import { ChatConversation, ChatMessage } from "@/features/patient/types";

export default function PatientChatPage() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>("CONV-01");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    patientService.getChatConversations().then((convs) => {
      setConversations(convs);
      if (convs.length > 0) {
        setActiveConvId(convs[0].id);
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (activeConvId) {
      patientService.getChatMessages(activeConvId).then(setMessages);
    }
  }, [activeConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const activeConv = conversations.find((c) => c.id === activeConvId);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConvId) return;

    const text = inputText;
    setInputText("");

    const newMsg = await patientService.sendChatMessage(activeConvId, text);
    setMessages((prev) => [...prev, newMsg]);

    // Optional simulated doctor reply after 1.5s
    setTimeout(async () => {
      const replies = [
        "I have received your update. Please continue your prescribed dosage as instructed.",
        "If you notice unusual dizziness or chest discomfort, please return to the clinic for a re-check.",
        "Those readings look very good. See you at your next scheduled visit.",
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      const doctorMsg: ChatMessage = {
        id: `MSG-${Date.now()}`,
        conversationId: activeConvId,
        senderId: activeConv?.doctorId || "DOC",
        senderName: activeConv?.doctorName || "Doctor",
        senderRole: "DOCTOR",
        text: randomReply,
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        isRead: true,
      };
      setMessages((prev) => [...prev, doctorMsg]);
    }, 1500);
  };

  const quickPrompts = [
    "My morning blood pressure was 120/80 mmHg.",
    "Doctor, should I take this medicine before or after meals?",
    "My symptoms have significantly improved today.",
  ];

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">Loading conversation with doctor...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Doctor Consultation & Post-Visit Chat</h1>
        <p className="text-xs text-slate-500">
          Direct communication channel with your attending physician for prescription inquiries and recovery monitoring
        </p>
      </div>

      {/* Main Chat Layout */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-3 h-[680px]">
        {/* Left Sidebar: Conversation List */}
        <div className="border-r border-slate-100 flex flex-col h-full bg-slate-50/50">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm">Your Attending Doctors</h3>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
            {conversations.map((conv) => {
              const isActive = conv.id === activeConvId;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setActiveConvId(conv.id)}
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
                      <h4 className="font-bold text-slate-900 text-xs truncate">{conv.doctorName}</h4>
                      <span className="text-[10px] text-slate-400">{conv.lastMessageTime}</span>
                    </div>
                    <p className="text-[11px] text-teal-700 font-medium">{conv.departmentName}</p>
                    <p className="text-xs text-slate-500 truncate">{conv.lastMessage}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-3 border-t border-slate-100 text-[11px] text-slate-400 bg-white text-center">
            Specialist support available during hospital clinic hours
          </div>
        </div>

        {/* Right Chat Area */}
        {activeConv ? (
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
                  <h3 className="font-bold text-slate-900 text-sm">{activeConv.doctorName}</h3>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="text-teal-700 font-medium">{activeConv.departmentName}</span>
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
                  onClick={() => setInputText(p)}
                  className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 text-[11px] whitespace-nowrap transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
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
        ) : (
          <div className="md:col-span-2 flex items-center justify-center text-slate-400 text-xs">
            Select a doctor from the list to begin conversation
          </div>
        )}
      </div>
    </div>
  );
}
