"use client"

import { Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface TimerProps {
  timeLeft: number
  isActive: boolean
  color: "red" | "yellow"
}

export default function Timer({ timeLeft, isActive, color }: TimerProps) {
  const percentage = (timeLeft / 15) * 100
  const isLowTime = timeLeft <= 5

  const barColor = color === "red" ? "var(--color-player-red)" : "var(--color-player-yellow)"
  const glowColor = color === "red" ? "var(--color-neon-red)" : "var(--color-neon-yellow)"

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className={cn("h-5 w-5", isActive && "animate-pulse")} />
          <span className="text-sm font-medium text-muted-foreground">Time Remaining</span>
        </div>
        <span
          className={cn("text-2xl font-bold tabular-nums", isLowTime && isActive && "animate-pulse")}
          style={{ color: isActive ? barColor : undefined }}
        >
          {timeLeft}s
        </span>
      </div>

      {/* Progress Bar */}
      <div className="relative h-3 bg-secondary rounded-full overflow-hidden border border-border">
        <div
          className={cn("h-full transition-all duration-1000 ease-linear", isLowTime && isActive && "animate-pulse")}
          style={{
            width: `${percentage}%`,
            backgroundColor: barColor,
            boxShadow: isActive ? `0 0 10px ${glowColor}` : undefined,
          }}
        />
      </div>

      {isLowTime && isActive && (
        <p className="text-xs text-destructive font-semibold text-center animate-pulse">Hurry up!</p>
      )}
    </div>
  )
}
