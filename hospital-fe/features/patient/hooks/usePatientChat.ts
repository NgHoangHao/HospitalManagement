"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Client, StompSubscription } from "@stomp/stompjs";
import { useAuthStore } from "@/stores/auth-store";
import { chatService } from "../services/chat.service";
import {
  ChatConversation,
  ChatMessage,
  EligibleChatDoctor,
  ReadReceiptPayload,
  TypingIndicatorPayload,
} from "../types";
import { quickPrompts } from "../data/chat";
import { useChatPresence } from "./useChatPresence";

export function usePatientChat() {
  const user = useAuthStore((s) => s.user);
  const currentUserId = user?.userId ? String(user.userId) : "";

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [eligibleDoctors, setEligibleDoctors] = useState<EligibleChatDoctor[]>(
    []
  );
  const [activeConvId, setActiveConvId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [creatingDoctorId, setCreatingDoctorId] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [isDoctorTyping, setIsDoctorTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const stompClientRef = useRef<Client | null>(null);
  const activeConvIdRef = useRef<string>("");
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doctorTypingResetRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  useEffect(() => {
    activeConvIdRef.current = activeConvId;
  }, [activeConvId]);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [convList, doctorList] = await Promise.all([
        chatService.getChatConversations(),
        chatService.getEligibleDoctors(),
      ]);

      setConversations(convList);
      setEligibleDoctors(doctorList);

      if (convList.length > 0) {
        setActiveConvId((prev) =>
          prev && convList.some((c) => c.id === prev) ? prev : convList[0].id
        );
      } else if (doctorList.length > 0) {
        // Automatically initialize a conversation with the most recent attending doctor
        try {
          const firstConv = await chatService.createOrGetConversation({
            doctorId: doctorList[0].doctorId,
          });
          setConversations([firstConv]);
          setEligibleDoctors((prev) =>
            prev.map((d) =>
              d.doctorId === firstConv.doctorId
                ? { ...d, conversationId: firstConv.id }
                : d
            )
          );
          setActiveConvId(firstConv.id);
        } catch {
          // Keep empty state so patient can manually pick from eligible doctors
        }
      }
    } catch (err) {
      console.error("Failed to load patient chat data:", err);
      setError("Không thể tải danh sách cuộc trò chuyện. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Load messages via REST API whenever activeConvId changes
  useEffect(() => {
    if (!activeConvId) {
      setMessages([]);
      return;
    }

    let cancelled = false;
    setMessagesLoading(true);
    setIsDoctorTyping(false);

    chatService
      .getChatMessages(activeConvId)
      .then((msgs) => {
        if (cancelled) return;
        setMessages(msgs);
        setConversations((prev) =>
          prev.map((c) => (c.id === activeConvId ? { ...c, unreadCount: 0 } : c))
        );
      })
      .catch((err) => {
        console.error("Failed to fetch conversation messages:", err);
      })
      .finally(() => {
        if (!cancelled) {
          setMessagesLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeConvId]);

  // Connect STOMP over WebSocket client
  useEffect(() => {
    const client = chatService.createStompClient({
      onConnect: () => {
        setWsConnected(true);
      },
      onDisconnect: () => {
        setWsConnected(false);
      },
      onError: (msg) => {
        console.warn("STOMP error:", msg);
      },
    });

    stompClientRef.current = client;
    client.activate();

    return () => {
      client.deactivate();
      stompClientRef.current = null;
      setWsConnected(false);
    };
  }, []);

  // Subscribe to user-level STOMP topics for sidebar updates across all conversations
  useEffect(() => {
    const client = stompClientRef.current;
    if (!client || !wsConnected || !currentUserId) return;

    const subs: StompSubscription[] = [];

    // 1. Incoming/outgoing messages across any conversation of this patient
    subs.push(
      client.subscribe(`/topic/chat/user/${currentUserId}`, (frame) => {
        try {
          const raw = JSON.parse(frame.body) as ChatMessage;
          const incoming = chatService.normalizeMessage(raw);
          const isCurrentConv = incoming.conversationId === activeConvIdRef.current;

          setConversations((prev) => {
            const exists = prev.some((c) => c.id === incoming.conversationId);
            if (!exists) {
              // Refresh conversations if a new conversation message arrived
              chatService.getChatConversations().then(setConversations).catch(() => {});
              return prev;
            }
            const updated = prev.map((c) => {
              if (c.id !== incoming.conversationId) return c;
              const shouldIncrementUnread =
                !isCurrentConv && incoming.senderRole === "DOCTOR";
              return {
                ...c,
                lastMessage: incoming.text,
                lastMessageTime: incoming.timestamp || "Vừa xong",
                unreadCount: shouldIncrementUnread
                  ? (c.unreadCount || 0) + 1
                  : isCurrentConv
                  ? 0
                  : c.unreadCount,
              };
            });
            // Move the updated conversation to the top
            const target = updated.find((c) => c.id === incoming.conversationId);
            const rest = updated.filter((c) => c.id !== incoming.conversationId);
            return target ? [target, ...rest] : updated;
          });
        } catch (err) {
          console.error("Failed to parse user chat message frame:", err);
        }
      })
    );

    // 2. Newly created conversations for this patient
    subs.push(
      client.subscribe(
        `/topic/chat/user/${currentUserId}/conversations`,
        (frame) => {
          try {
            const raw = JSON.parse(frame.body) as ChatConversation;
            const conv = chatService.normalizeConversation(raw);
            setConversations((prev) => {
              const exists = prev.some((c) => c.id === conv.id);
              if (exists) {
                return prev.map((c) => (c.id === conv.id ? conv : c));
              }
              return [conv, ...prev];
            });
            setEligibleDoctors((prev) =>
              prev.map((d) =>
                d.doctorId === conv.doctorId
                  ? { ...d, conversationId: conv.id }
                  : d
              )
            );
          } catch (err) {
            console.error("Failed to parse conversation frame:", err);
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

  // Subscribe to active conversation STOMP topics (messages, typing, read receipts)
  useEffect(() => {
    const client = stompClientRef.current;
    if (!client || !wsConnected || !activeConvId) return;

    const subs: StompSubscription[] = [];

    // 1. Live messages in the active conversation
    subs.push(
      client.subscribe(`/topic/chat/${activeConvId}`, (frame) => {
        try {
          const raw = JSON.parse(frame.body) as ChatMessage;
          const incoming = chatService.normalizeMessage(raw);

          setMessages((prev) => {
            if (prev.some((m) => m.id === incoming.id)) {
              return prev;
            }
            return [...prev, incoming];
          });

          if (incoming.senderRole === "DOCTOR") {
            setIsDoctorTyping(false);
            // Send STOMP read receipt back to the doctor
            if (client.connected) {
              client.publish({
                destination: "/app/chat.read",
                body: JSON.stringify({ conversationId: activeConvId }),
              });
            }
          }
        } catch (err) {
          console.error("Failed to parse STOMP chat message:", err);
        }
      })
    );

    // 2. Typing indicator in the active conversation
    subs.push(
      client.subscribe(`/topic/chat/${activeConvId}/typing`, (frame) => {
        try {
          const payload = JSON.parse(frame.body) as TypingIndicatorPayload;
          if (payload.senderRole === "DOCTOR") {
            setIsDoctorTyping(Boolean(payload.typing));
            if (doctorTypingResetRef.current) {
              clearTimeout(doctorTypingResetRef.current);
            }
            if (payload.typing) {
              doctorTypingResetRef.current = setTimeout(() => {
                setIsDoctorTyping(false);
              }, 4000);
            }
          }
        } catch {
          // ignore
        }
      })
    );

    // 3. Read receipt in the active conversation
    subs.push(
      client.subscribe(`/topic/chat/${activeConvId}/read`, (frame) => {
        try {
          const receipt = JSON.parse(frame.body) as ReadReceiptPayload;
          if (receipt.readerRole === "DOCTOR") {
            setMessages((prev) =>
              prev.map((m) =>
                m.senderRole === "PATIENT" ? { ...m, isRead: true } : m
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

  // Scroll to bottom when messages or typing state changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isDoctorTyping]);

  // Start or select a chat conversation with a doctor who has had an appointment with the patient
  const handleStartChatWithDoctor = useCallback(
    async (doctorId: string) => {
      if (!doctorId) return;

      // If conversation already exists locally, select it immediately
      const existing = conversations.find((c) => c.doctorId === doctorId);
      if (existing) {
        setActiveConvId(existing.id);
        return;
      }

      setCreatingDoctorId(doctorId);
      setError(null);
      try {
        const conv = await chatService.createOrGetConversation({ doctorId });
        setConversations((prev) => {
          const alreadyIn = prev.some((c) => c.id === conv.id);
          return alreadyIn
            ? prev.map((c) => (c.id === conv.id ? conv : c))
            : [conv, ...prev];
        });
        setEligibleDoctors((prev) =>
          prev.map((d) =>
            d.doctorId === doctorId ? { ...d, conversationId: conv.id } : d
          )
        );
        setActiveConvId(conv.id);
      } catch (err) {
        console.error("Failed to start chat with doctor:", err);
        setError(
          "Không thể khởi tạo cuộc trò chuyện với bác sĩ này. Vui lòng thử lại."
        );
      } finally {
        setCreatingDoctorId(null);
      }
    },
    [conversations]
  );

  // Handle input change & broadcast STOMP typing status
  const handleInputChange = useCallback(
    (value: string) => {
      setInputText(value);
      const client = stompClientRef.current;
      if (!client || !client.connected || !activeConvId) return;

      client.publish({
        destination: "/app/chat.typing",
        body: JSON.stringify({
          conversationId: activeConvId,
          typing: value.trim().length > 0,
        }),
      });

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = setTimeout(() => {
        if (client.connected && activeConvIdRef.current) {
          client.publish({
            destination: "/app/chat.typing",
            body: JSON.stringify({
              conversationId: activeConvIdRef.current,
              typing: false,
            }),
          });
        }
      }, 2000);
    },
    [activeConvId]
  );

  // Send message over STOMP WebSocket (with REST fallback if WS is disconnected)
  const handleSendMessage = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const text = inputText.trim();
      if (!text || !activeConvId) return;

      setInputText("");
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      const client = stompClientRef.current;
      if (client && client.connected) {
        client.publish({
          destination: "/app/chat.typing",
          body: JSON.stringify({
            conversationId: activeConvId,
            typing: false,
          }),
        });
        client.publish({
          destination: "/app/chat.sendMessage",
          body: JSON.stringify({
            conversationId: activeConvId,
            text,
          }),
        });
        return;
      }

      // Fallback to REST API if WebSocket is currently reconnecting
      try {
        const sent = await chatService.sendChatMessage(activeConvId, text);
        setMessages((prev) =>
          prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]
        );
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConvId
              ? {
                  ...c,
                  lastMessage: sent.text,
                  lastMessageTime: sent.timestamp || "Vừa xong",
                }
              : c
          )
        );
      } catch (err) {
        console.error("Failed to send message via REST:", err);
        setError("Gửi tin nhắn thất bại. Vui lòng thử lại.");
      }
    },
    [inputText, activeConvId]
  );

  const activeConv = conversations.find((c) => c.id === activeConvId);

  const presence = useChatPresence(
    stompClientRef,
    wsConnected,
    currentUserId,
    conversations,
    "PATIENT"
  );
  const filteredConversations = conversations.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.doctorName.toLowerCase().includes(q) ||
      c.departmentName.toLowerCase().includes(q) ||
      (c.specialty && c.specialty.toLowerCase().includes(q))
    );
  });

  const filteredEligibleDoctors = eligibleDoctors.filter((d) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      d.doctorName.toLowerCase().includes(q) ||
      d.departmentName.toLowerCase().includes(q) ||
      (d.specialty && d.specialty.toLowerCase().includes(q))
    );
  });

  return {
    conversations: filteredConversations,
    allConversations: conversations,
    eligibleDoctors: filteredEligibleDoctors,
    allEligibleDoctors: eligibleDoctors,
    activeConvId,
    setActiveConvId,
    activeConv,
    messages,
    inputText,
    setInputText: handleInputChange,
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
    refreshChat: loadInitialData,
  };
}
