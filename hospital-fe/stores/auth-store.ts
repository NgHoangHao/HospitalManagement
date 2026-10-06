import { create } from "zustand";

interface AuthState {
    isAuthenticated: boolean;
    initialized: boolean;

    setAuthenticated: (isAuthenticated: boolean) => void;
    setInitialized: (initialized: boolean) => void;
    reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    isAuthenticated: false,
    initialized: false,
    setAuthenticated: (value) => set({ isAuthenticated:value }),
    setInitialized: (value) => set({ initialized: value }),
    reset: () => set({ isAuthenticated: false, initialized: false })
}));