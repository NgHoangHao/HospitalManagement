import { QueueTicket } from "../types";
import { mockActiveQueueTicket } from "../data/mockData";
import { delay, getFromStorage, STORAGE_KEYS } from "./storage";

export const queueService = {
  async getQueueTicket(): Promise<QueueTicket | null> {
    await delay(150);
    return getFromStorage(STORAGE_KEYS.QUEUE, mockActiveQueueTicket);
  },
};

