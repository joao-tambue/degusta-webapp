"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { BASE_URL } from "@/constants/api";

type SSEOptions = {
  channel: "notifications" | "admin/stats"
  events?: string[]
  onEvent?: (event: string, data: unknown) => void
  onMessage?: (data: unknown) => void
}

export function useSSE({ channel, events = [], onEvent, onMessage }: SSEOptions) {
  const sourceRef = useRef<EventSource | null>(null)

  useEffect(() => {
    const token = useAuthStore.getState().accessToken
    if (!token) return

    const url = `${BASE_URL}/sse/${channel}/?token=${token}`
    const source = new EventSource(url)
    sourceRef.current = source

    for (const eventName of events) {
      source.addEventListener(eventName, (event) => {
        try {
          const data = JSON.parse(event.data)
          onEvent?.(eventName, data)
        } catch {
          console.warn(`SSE: erro ao parsear evento ${eventName}:`, event.data)
        }
      })
    }

    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        onMessage?.(data)
      } catch {
        console.warn("SSE: erro ao parsear mensagem:", event.data)
      }
    }

    source.onerror = () => {}

    return () => {
      source.close()
      sourceRef.current = null
    }
  }, [channel, events.join(","), onEvent, onMessage])

  return sourceRef
}
