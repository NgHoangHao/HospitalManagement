"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Client, StompSubscription } from "@stomp/stompjs";
import {
  ArrowLeft,
  MessageSquare,
  Send,
  Wifi,
  WifiOff,
  CheckCheck,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useChatPresence } from "@/features/patient/hooks/useChatPresence";
import { formatLastSeen } from "@/lib/presence";
import { chatService } from "@/features/patient/services/chat.service";
import {
  ChatConversation,
  ChatMessage,
  ReadReceiptPayload,
  TypingIndicatorPayload,
} from "@/features/patient/types";

export default function DoctorChatPage() {
  const user = useAuthStore((s) => s.user);
  const currentUserId = user?.userId ? String(user.userId) : "";

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [isPatientTyping, setIsPatientTyping] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const stompClientRef = useRef<Client | null>(null);
  const activeConvIdRef = useRef<string>("");

  useEffect(() => {
    activeConvIdRef.current = activeConvId;
  }, [activeConvId]);

  const loadConversations = useCallback(async () => {
    setLoading(true);
    try {
      const list = await chatService.getChatConversations();
      setConversations(list);
      if (list.length > 0) {
        setActiveConvId((prev) =>
          prev && list.some((c) => c.id === prev) ? prev : list[0].id
        );
      }
    } catch (err) {
      console.error("Failed to load doctor conversations:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (!activeConvId) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    setMessagesLoading(true);
    setIsPatientTyping(false);

    chatService
      .getChatMessages(activeConvId)
      .then((msgs) => {
        if (cancelled) return;
        setMessages(msgs);
        setConversations((prev) =>
          prev.map((c) => (c.id === activeConvId ? { ...c, unreadCount: 0 } : c))
        );
      })
      .catch((err) => console.error("Failed to load messages:", err))
      .finally(() => {
        if (!cancelled) setMessagesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeConvId]);

  useEffect(() => {
    const client = chatService.createStompClient({
      onConnect: () => setWsConnected(true),
      onDisconnect: () => setWsConnected(false),
    });
    stompClientRef.current = client;
    client.activate();

    return () => {
      client.deactivate();
      stompClientRef.current = null;
      setWsConnected(false);
    };
  }, []);

  useEffect(() => {
    const client = stompClientRef.current;
    if (!client || !wsConnected || !currentUserId) return;

    const subs: StompSubscription[] = [];

    subs.push(
      client.subscribe(`/topic/chat/user/${currentUserId}`, (frame) => {
        try {
          const incoming = chatService.normalizeMessage(
            JSON.parse(frame.body) as ChatMessage
          );
          const isCurrent = incoming.conversationId === activeConvIdRef.current;
          setConversations((prev) => {
            const exists = prev.some((c) => c.id === incoming.conversationId);
            if (!exists) {
              chatService
                .getChatConversations()
                .then(setConversations)
                .catch(() => {});
              return prev;
            }
            const updated = prev.map((c) =>
              c.id === incoming.conversationId
                ? {
                    ...c,
                    lastMessage: incoming.text,
                    lastMessageTime: incoming.timestamp || "Vừa xong",
                    unreadCount:
                      !isCurrent && incoming.senderRole === "PATIENT"
                        ? (c.unreadCount || 0) + 1
                        : isCurrent
                        ? 0
                        : c.unreadCount,
                  }
                : c
            );
            const target = updated.find(
              (c) => c.id === incoming.conversationId
            );
            const rest = updated.filter(
              (c) => c.id !== incoming.conversationId
            );
            return target ? [target, ...rest] : updated;
          });
        } catch {
          // ignore
        }
      })
    );

    subs.push(
      client.subscribe(
        `/topic/chat/user/${currentUserId}/conversations`,
        (frame) => {
          try {
            const conv = chatService.normalizeConversation(
              JSON.parse(frame.body) as ChatConversation
            );
            setConversations((prev) =>
              prev.some((c) => c.id === conv.id)
                ? prev.map((c) => (c.id === conv.id ? conv : c))
                : [conv, ...prev]
            );
            setActiveConvId((prev) => prev || conv.id);
          } catch {
            // ignore
          }
        }
      )
    );

    return () => {
      subs.forEach((s) => {
        try {
          s.unsubscribe();
        } catch {
          // ignore
        }
      });
    };
  }, [wsConnected, currentUserId]);

  useEffect(() => {
    const client = stompClientRef.current;
    if (!client || !wsConnected || !activeConvId) return;

    const subs: StompSubscription[] = [];

    subs.push(
      client.subscribe(`/topic/chat/${activeConvId}`, (frame) => {
        try {
          const incoming = chatService.normalizeMessage(
            JSON.parse(frame.body) as ChatMessage
          );
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
          if (incoming.senderRole === "PATIENT" && client.connected) {
            setIsPatientTyping(false);
            client.publish({
              destination: "/app/chat.read",
              body: JSON.stringify({ conversationId: activeConvId }),
            });
          }
        } catch {
          // ignore
        }
      })
    );

    subs.push(
      client.subscribe(`/topic/chat/${activeConvId}/typing`, (frame) => {
        try {
          const payload = JSON.parse(frame.body) as TypingIndicatorPayload;
          if (payload.senderRole === "PATIENT") {
            setIsPatientTyping(Boolean(payload.typing));
          }
        } catch {
          // ignore
        }
      })
    );

    subs.push(
      client.subscribe(`/topic/chat/${activeConvId}/read`, (frame) => {
        try {
          const receipt = JSON.parse(frame.body) as ReadReceiptPayload;
          if (receipt.readerRole === "PATIENT") {
            setMessages((prev) =>
              prev.map((m) =>
                m.senderRole === "DOCTOR" ? { ...m, isRead: true } : m
              )
            );
          }
        } catch {
          // ignore
        }
      })
    );

    return () => {
      subs.forEach((s) => {
        try {
          s.unsubscribe();
        } catch {
          // ignore
        }
      });
    };
  }, [wsConnected, activeConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isPatientTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text || !activeConvId) return;

    setInputText("");
    const client = stompClientRef.current;
    if (client && client.connected) {
      client.publish({
        destination: "/app/chat.sendMessage",
        body: JSON.stringify({
          conversationId: activeConvId,
          text,
        }),
      });
      return;
    }

    try {
      const sent = await chatService.sendChatMessage(activeConvId, text);
      setMessages((prev) =>
        prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]
      );
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  const activeConv = conversations.find((c) => c.id === activeConvId);

  const presence = useChatPresence(
    stompClientRef,
    wsConnected,
    currentUserId,
    conversations,
    "DOCTOR"
  );
  const patientPresence = activeConv?.patientId
    ? presence[activeConv.patientId]
    : undefined;
  return (
    <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <MessageSquare className="w-6 h-6 sm:w-7 sm:h-7 text-primary shrink-0" />
            <span>Consultation Messages</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Direct post-consultation secure messaging with your patients over
            STOMP WebSocket.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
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
                STOMP Live
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                Reconnecting...
              </>
            )}
          </span>
          <button
            type="button"
            onClick={loadConversations}
            className="p-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="rounded-2xl sm:rounded-3xl bg-card border border-border shadow-sm grid grid-cols-1 md:grid-cols-3 h-[calc(100dvh-13.5rem)] min-h-[460px] md:h-[640px] overflow-hidden">
        {/* Left: Patient Threads */}
        <div
          className={`${
            mobileShowChat ? "hidden md:flex" : "flex"
          } md:border-r border-border p-3.5 sm:p-4 space-y-3 bg-muted/20 flex-col h-full overflow-hidden`}
        >
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-2">
            Patient Conversations ({conversations.length})
          </p>

          <div className="flex-1 overflow-y-auto space-y-1.5">
            {loading ? (
              <div className="py-12 text-center">
                <Loader2 className="w-5 h-5 animate-spin mx-auto text-primary" />
              </div>
            ) : conversations.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-10 px-3">
                Chưa có cuộc trò chuyện nào từ bệnh nhân.
              </p>
            ) : (
              conversations.map((thread) => {
                const isSelected = thread.id === activeConvId;
                return (
                  <button
                    type="button"
                    key={thread.id}
                    onClick={() => {
                      setActiveConvId(thread.id);
                      setMobileShowChat(true);
                    }}
                    className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center gap-3 ${
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "border-transparent hover:bg-muted/60 text-foreground"
                    }`}
                  >
                    <img
                      src={thread.patientAvatar}
                      alt={thread.patientName}
                      className="w-10 h-10 rounded-xl object-cover ring-1 ring-border bg-white shrink-0"
                    />
                    <span
                      className={`-ml-4 mt-7 w-2.5 h-2.5 rounded-full ring-2 ring-card shrink-0 ${
                        thread.patientId && presence[thread.patientId]?.online
                          ? "bg-emerald-500"
                          : "bg-slate-300"
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className="font-bold text-xs truncate">
                          {thread.patientName}
                        </p>
                        <span
                          className={`text-[10px] shrink-0 ${
                            isSelected
                              ? "text-primary-foreground/80"
                              : "text-muted-foreground"
                          }`}
                        >
                          {thread.lastMessageTime}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <p
                          className={`text-[11px] truncate ${
                            isSelected
                              ? "text-primary-foreground/80"
                              : "text-muted-foreground"
                          }`}
                        >
                          {thread.lastMessage}
                        </p>
                        {thread.unreadCount > 0 && !isSelected && (
                          <span className="px-1.5 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                            {thread.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Message Window */}
        <div
          className={`${
            mobileShowChat ? "flex" : "hidden md:flex"
          } md:col-span-2 flex-col justify-between h-full bg-card overflow-hidden`}
        >
          {!activeConv ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground text-xs p-4 text-center">
              Chọn một cuộc trò chuyện với bệnh nhân để bắt đầu tư vấn
            </div>
          ) : (
            <>
              <div className="p-3 sm:p-4 border-b border-border flex items-center justify-between gap-2 bg-muted/10">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    className="md:hidden p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted shrink-0"
                    aria-label="Back to conversations"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <img
                    src={activeConv.patientAvatar}
                    alt={activeConv.patientName}
                    className="w-9 h-9 rounded-xl object-cover border border-border bg-white shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">
                      {activeConv.patientName}
                    </p>
                    <p
                      className={`text-[11px] font-medium truncate ${
                        patientPresence?.online
                          ? "text-emerald-600"
                          : "text-muted-foreground"
                      }`}
                    >
                      ●{" "}
                      {!wsConnected
                        ? "Đang kết nối lại..."
                        : patientPresence?.online
                        ? "Đang trực tuyến"
                        : formatLastSeen(patientPresence?.lastSeenAt)}
                    </p>
                  </div>
                </div>
                {activeConv.lastAppointmentDate && (
                  <span className="hidden sm:inline text-xs text-muted-foreground shrink-0">
                    Khám gần nhất: {activeConv.lastAppointmentDate}
                  </span>
                )}
              </div>

              <div className="flex-1 p-3.5 sm:p-5 overflow-y-auto space-y-3 sm:space-y-4">
                {messagesLoading ? (
                  <div className="py-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isDoctor = msg.senderRole === "DOCTOR";
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isDoctor ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-md p-3.5 rounded-2xl text-xs ${
                            isDoctor
                              ? "bg-primary text-primary-foreground rounded-tr-sm shadow-sm"
                              : "bg-muted text-foreground rounded-tl-sm border border-border"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">
                            {msg.text}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-1 px-1">
                          <span>
                            {msg.senderName} • {msg.timestamp}
                          </span>
                          {isDoctor && (
                            <CheckCheck
                              className={`w-3.5 h-3.5 ${
                                msg.isRead
                                  ? "text-primary"
                                  : "text-muted-foreground/40"
                              }`}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                {isPatientTyping && (
                  <div className="text-xs text-muted-foreground italic">
                    {activeConv.patientName} đang nhập tin nhắn...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={handleSendMessage}
                className="p-3 sm:p-4 border-t border-border flex items-center gap-2 bg-muted/10"
              >
                <input
                  type="text"
                  placeholder="Nhập tư vấn y khoa..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 min-w-0 px-3.5 sm:px-4 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="px-3.5 sm:px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-all flex items-center gap-1.5 disabled:opacity-50 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Gửi</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
