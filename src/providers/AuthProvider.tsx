"use client"

import { useEffect, useRef } from "react"
import { useAuthStore } from "@/store/useAuthStore"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const getUser = useAuthStore(state => state.getUser)
  const isAuthInitialized = useAuthStore(state => state.isAuthInitialized)

  const initializedRef = useRef(false)

  useEffect(() => {
    if (!initializedRef.current && !isAuthInitialized) {
      initializedRef.current = true
      getUser()
    }
  }, [getUser, isAuthInitialized])

  return <>{children}</>
}