export const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const STORAGE_KEYS = {
  PROFILE: "patient_mock_profile",
  QUEUE: "patient_mock_queue",
  INVOICES: "patient_mock_invoices",
  CHATS: "patient_mock_chats",
  NOTIFICATIONS: "patient_mock_notifications",
};

export const getFromStorage = <T>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
};

export const saveToStorage = <T>(key: string, data: T): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error("Storage error:", e);
  }
};

