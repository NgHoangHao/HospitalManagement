"use client";

import { useState, useEffect } from "react";
import { queueService } from "../services/queue.service";
import { QueueTicket } from "../types";

export function usePatientQueue() {
  const [ticket, setTicket] = useState<QueueTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCallingMe, setIsCallingMe] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    queueService.getQueueTicket().then((data) => {
      setTicket(data);
      setLoading(false);
    });
  }, []);

  // Demo simulation function to advance the queue
  const handleSimulateNextCall = () => {
    if (!ticket) return;

    const currentNum = parseInt(ticket.currentServing.split("-")[1]);
    const myNum = parseInt(ticket.ticketNumber.split("-")[1]);

    if (currentNum < myNum) {
      const nextNum = currentNum + 1;
      const nextServingStr = `A-${nextNum.toString().padStart(2, "0")}`;
      const newAhead = Math.max(0, myNum - nextNum);

      const updatedTicket: QueueTicket = {
        ...ticket,
        currentServing: nextServingStr,
        patientsAhead: newAhead,
        estimatedWaitMinutes: newAhead * 7,
        status: newAhead === 0 ? "CALLING" : "WAITING",
      };

      setTicket(updatedTicket);
      if (newAhead === 0) {
        setIsCallingMe(true);
      }
    }
  };

  return {
    ticket,
    loading,
    isCallingMe,
    setIsCallingMe,
    soundEnabled,
    setSoundEnabled,
    handleSimulateNextCall,
  };
}

