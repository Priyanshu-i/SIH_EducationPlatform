"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { type User, type AuthState, authenticateUser, registerUser } from "@/lib/auth"

interface AuthStore extends AuthState {
  login: (email: string, password: string) => Promise<boolean>
  register: (userData: Omit<User, "id"> & { password: string }) => Promise<boolean>
  logout: () => void
}

export const useAuth = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        try {
          const user = await authenticateUser(email, password)
          if (user) {
            set({ user, isAuthenticated: true })
            return true
          }
          return false
        } catch (error) {
          console.error("Login error:", error)
          return false
        }
      },

      register: async (userData) => {
        try {
          const user = await registerUser(userData)
          if (user) {
            set({ user, isAuthenticated: true })
            return true
          }
          return false
        } catch (error) {
          console.error("Registration error:", error)
          return false
        }
      },

      logout: () => {
        set({ user: null, isAuthenticated: false })
      },
    }),
    {
      name: "auth-storage",
    },
  ),
)
