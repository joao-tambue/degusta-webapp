"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { BASE_URL } from "@/constants/api";

type SSEOptions = {
  channel: "notifications" | "admin/stats"
  onEvent?: (event: string, data: unknown) => void
  onMessage?: (data: unknown) => void
}

export function useSSE({ channel, onEvent, onMessage }: SSEOptions) {
  const sourceRef = useRef<EventSource | null>(null)

  useEffect(() => {
    const token = useAuthStore.getState().accessToken
    if (!token) return

    const url = `${BASE_URL}/sse/${channel}/?token=${token}`
    const source = new EventSource(url)
    sourceRef.current = source

    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        onMessage?.(data)
      } catch {
        console.warn("SSE: erro ao parsear mensagem:", event.data)
      }
    }

    source.onerror = () => {
      console.warn("SSE: erro na conexão, o navegador tentará reconectar automaticamente")
    }

    return () => {
      source.close()
      sourceRef.current = null
    }
  }, [channel, onEvent, onMessage])

  return sourceRef
}
