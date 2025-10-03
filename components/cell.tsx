"use client"

import type { Player } from "./connect-four-game"
import { cn } from "@/lib/utils"

interface CellProps {
  value: Player
  onClick: () => void
  isWinning: boolean
  isBlocked: boolean
}

export default function Cell({ value, onClick, isWinning, isBlocked }: CellProps) {
  return (
    <button
      onClick={onClick}
      disabled={isBlocked}
      className={cn(
        "w-12 h-12 md:w-16 md:h-16 rounded-full border-2 transition-all duration-200",
        "hover:scale-110 hover:border-primary active:scale-95",
        "disabled:cursor-not-allowed disabled:opacity-50",
        !value && "bg-secondary border-border hover:bg-secondary/80",
        value === "X" && "disc-fall",
        value === "O" && "disc-fall",
        isWinning && "win-flash",
      )}
      style={{
        backgroundColor:
          value === "X" ? "var(--color-player-red)" : value === "O" ? "var(--color-player-yellow)" : undefined,
        borderColor: value === "X" ? "var(--color-neon-red)" : value === "O" ? "var(--color-neon-yellow)" : undefined,
        boxShadow: value
          ? `0 0 20px ${value === "X" ? "var(--color-neon-red)" : "var(--color-neon-yellow)"}`
          : undefined,
      }}
    />
  )
}
