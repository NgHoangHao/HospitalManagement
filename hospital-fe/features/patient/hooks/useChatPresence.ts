"use client";

import { useEffect, useState } from "react";
import type { Client, StompSubscription } from "@stomp/stompjs";
import { chatService } from "../services/chat.service";
import { ChatConversation, PresenceMap, PresenceUpdate } from "../types";

/**
 * Online/offline state of the people the user chats with.
 *
 * Sources, in order: the snapshot embedded in each conversation (REST), a full REST
 * refresh every time the STOMP connection (re)opens, and live pushes on
 * `/topic/chat/user/{me}/presence`.
 */
export function useChatPresence(
  clientRef: React.RefObject<Client | null>,
  wsConnected: boolean,
  currentUserId: string,
  conversations: ChatConversation[],
  role: "PATIENT" | "DOCTOR"
): PresenceMap {
  const [presence, setPresence] = useState<PresenceMap>({});

  // Seed from conversation snapshots (does not overwrite fresher live data).
  useEffect(() => {
    setPresence((prev) => {
      const next = { ...prev };
      for (const c of conversations) {
        const id = role === "PATIENT" ? c.doctorId : c.patientId;
        if (id && !next[id]) {
          next[id] = {
            online: Boolean(c.counterpartOnline),
            lastSeenAt: c.counterpartLastSeenAt ?? null,
          };
        }
      }
      return next;
    });
  }, [conversations, role]);

  // Full refresh whenever the socket (re)connects, to cover events missed while offline.
  useEffect(() => {
    if (!wsConnected) return;
    chatService
      .getPresence()
      .then((list) =>
        setPresence((prev) => {
          const next = { ...prev };
          list.forEach((p) => {
            next[p.userId] = { online: p.online, lastSeenAt: p.lastSeenAt };
          });
          return next;
        })
      )
      .catch(() => {});
  }, [wsConnected]);

  // Live updates.
  useEffect(() => {
    const client = clientRef.current;
    if (!client || !wsConnected || !currentUserId) return;

    let sub: StompSubscription | undefined;
    sub = client.subscribe(
      `/topic/chat/user/${currentUserId}/presence`,
      (frame) => {
        try {
          const p = JSON.parse(frame.body) as PresenceUpdate;
          setPresence((prev) => ({
            ...prev,
            [String(p.userId)]: { online: p.online, lastSeenAt: p.lastSeenAt },
          }));
        } catch {
          // ignore malformed frame
        }
      }
    );

    return () => {
      try {
        sub?.unsubscribe();
      } catch {
        // ignore
      }
    };
  }, [clientRef, wsConnected, currentUserId]);

  // While the socket is down we cannot trust anyone's status.
  return wsConnected ? presence : {};
}

