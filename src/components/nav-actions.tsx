"use client"

import * as React from "react"

export function NavActions() {
  const [isOpen, setIsOpen] = React.useState(false)
  const [currentTime, setCurrentTime] = React.useState("")

  // Atualiza a hora automaticamente a cada minuto
  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const hours = now.getHours().toString().padStart(2, "0")
      const minutes = now.getMinutes().toString().padStart(2, "0")
      const day = now.getDate().toString().padStart(2, "0")

      const month = now.toLocaleString("pt-BR", { month: "short" })
      const year = now.getFullYear()

      setCurrentTime(`${hours}:${minutes} - ${day}, ${month} ${year}`)
    }

    updateTime() // define logo na montagem
    const interval = setInterval(updateTime, 60000)
    return () => clearInterval(interval)
  }, [])

  React.useEffect(() => {
    setIsOpen(false)
  }, [])

  return (
    <div className="flex items-center gap-2 text-sm px-5">
      <div className="text-muted-foreground hidden font-medium md:inline-block">
        {currentTime}
      </div>
    </div>
  )
}
