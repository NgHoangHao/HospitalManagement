'use client';

import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Send,
  User,
  Paperclip,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { doctorService } from '@/features/doctor/services/doctorService';
import { DoctorChatMessage } from '@/features/doctor/types';

export default function DoctorChatPage() {
  const [messages, setMessages] = useState<DoctorChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('PAT-10492');

  const loadMessages = () => {
    setMessages(doctorService.getChatMessages());
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    doctorService.sendChatMessage(inputText, selectedPatientId);
    setInputText('');
    loadMessages();
  };

  const patientThreads = [
    {
      id: 'PAT-10492',
      name: 'Nguyen Van An',
      lastMessage: 'Good afternoon Dr. Hayes, my blood pressure...',
      time: 'Yesterday',
      unread: false,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
    },
    {
      id: 'PAT-10884',
      name: 'Sarah Jenkins',
      lastMessage: 'Doctor, I have checked in at Room 302...',
      time: '08:10 AM',
      unread: true,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop',
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
          <MessageSquare className="w-7 h-7 text-primary" />
          Consultation & Tele-health Messages
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Direct post-consultation secure messaging with your patients.
        </p>
      </div>

      {/* Chat Container */}
      <div className="rounded-3xl bg-card border border-border shadow-sm grid grid-cols-1 md:grid-cols-3 min-h-[600px] overflow-hidden">
        {/* Left: Threads */}
        <div className="border-r border-border p-4 space-y-3 bg-muted/20">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-2">
            Patient Conversations
          </p>

          <div className="space-y-1.5">
            {patientThreads.map((thread) => {
              const isSelected = thread.id === selectedPatientId;
              return (
                <div
                  key={thread.id}
                  onClick={() => setSelectedPatientId(thread.id)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                    isSelected
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'border-transparent hover:bg-muted/60 text-foreground'
                  }`}
                >
                  <img
                    src={thread.avatar}
                    alt={thread.name}
                    className="w-10 h-10 rounded-xl object-cover ring-1 ring-border"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-xs truncate">{thread.name}</p>
                      <span className={`text-[10px] ${isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                        {thread.time}
                      </span>
                    </div>
                    <p className={`text-[11px] truncate mt-0.5 ${isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                      {thread.lastMessage}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Message Window */}
        <div className="md:col-span-2 flex flex-col justify-between h-[600px] bg-card">
          {/* Active Chat Header */}
          <div className="p-4 border-b border-border flex items-center justify-between bg-muted/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                {selectedPatientId === 'PAT-10492' ? 'NA' : 'SJ'}
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">
                  {selectedPatientId === 'PAT-10492' ? 'Nguyen Van An' : 'Sarah Jenkins'}
                </p>
                <p className="text-[11px] text-emerald-600 font-medium">● Connected to Clinic</p>
              </div>
            </div>
            <span className="text-xs font-mono text-muted-foreground">{selectedPatientId}</span>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {messages.map((msg) => {
              const isDoctor = msg.senderRole === 'doctor';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isDoctor ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-md p-3.5 rounded-2xl text-xs ${
                      isDoctor
                        ? 'bg-primary text-primary-foreground rounded-tr-sm shadow-sm'
                        : 'bg-muted text-foreground rounded-tl-sm border border-border'
                    }`}
                  >
                    <p>{msg.text}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground mt-1 px-1">
                    {msg.senderName} • {msg.timestamp}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Message Input Box */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-border flex items-center gap-2 bg-muted/10">
            <input
              type="text"
              placeholder="Type clinical advice or follow-up instructions..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 px-4 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
