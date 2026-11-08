"use client";

import React, { useState, useEffect, useRef } from "react";
import { chatService } from "../services/chat.service";
import { ChatConversation, ChatMessage } from "../types";
import { quickPrompts, simulatedDoctorReplies } from "../data/chat";

export function usePatientChat() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>("CONV-01");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatService.getChatConversations().then((convs) => {
      setConversations(convs);
      if (convs.length > 0) {
        setActiveConvId(convs[0].id);
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (activeConvId) {
      chatService.getChatMessages(activeConvId).then(setMessages);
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

    const newMsg = await chatService.sendChatMessage(activeConvId, text);
    setMessages((prev) => [...prev, newMsg]);

    // Optional simulated doctor reply after 1.5s
    setTimeout(async () => {
      const randomReply =
        simulatedDoctorReplies[
          Math.floor(Math.random() * simulatedDoctorReplies.length)
        ];
      const doctorMsg: ChatMessage = {
        id: `MSG-${Date.now()}`,
        conversationId: activeConvId,
        senderId: activeConv?.doctorId || "DOC",
        senderName: activeConv?.doctorName || "Doctor",
        senderRole: "DOCTOR",
        text: randomReply,
        timestamp: new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        isRead: true,
      };
      setMessages((prev) => [...prev, doctorMsg]);
    }, 1500);
  };

  return {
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
  };
}

