import { User } from "@/auth/types/auth";
import { create } from "zustand";

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    initialized: boolean;
    setUser: (user: User) => void;
    setAuthenticated: (isAuthenticated: boolean) => void;
    setInitialized: (initialized: boolean) => void;
    reset: () => void;
}

import { persist } from "zustand/middleware";

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,
            initialized: false,
            setUser: (user) => set({ user }),
            setAuthenticated: (value) => set({ isAuthenticated: value }),
            setInitialized: (value) => set({ initialized: value }),
            reset: () => set({ user: null, isAuthenticated: false, initialized: false })
        }),
        {
            name: 'auth-storage', // name of the item in the storage (must be unique)
        }
    )
);