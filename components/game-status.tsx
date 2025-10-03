"use client"

import type { Player } from "./connect-four-game"
import { Trophy, Users } from "lucide-react"

interface GameStatusProps {
  currentPlayer: Player
  winner: Player
  isDraw: boolean
}

export default function GameStatus({ currentPlayer, winner, isDraw }: GameStatusProps) {
  if (winner) {
    const winnerName = winner === "X" ? "Player 1" : "Player 2"
    const winnerColor = winner === "X" ? "var(--color-player-red)" : "var(--color-player-yellow)"
    const glowColor = winner === "X" ? "var(--color-neon-red)" : "var(--color-neon-yellow)"

    return (
      <div
        className="bg-card border-2 rounded-xl p-6 text-center animate-pulse"
        style={{
          borderColor: winnerColor,
          boxShadow: `0 0 30px ${glowColor}`,
        }}
      >
        <Trophy className="h-12 w-12 mx-auto mb-3" style={{ color: winnerColor }} />
        <h2 className="text-3xl font-bold mb-1" style={{ color: winnerColor }}>
          {winnerName} Wins!
        </h2>
        <p className="text-muted-foreground">Congratulations on your victory!</p>
      </div>
    )
  }

  if (isDraw) {
    return (
      <div className="bg-card border-2 border-muted rounded-xl p-6 text-center">
        <Users className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
        <h2 className="text-3xl font-bold text-foreground mb-1">{"It's a Draw!"}</h2>
        <p className="text-muted-foreground">Well played by both players!</p>
      </div>
    )
  }

  const playerName = currentPlayer === "X" ? "Player 1" : "Player 2"
  const playerColor = currentPlayer === "X" ? "var(--color-player-red)" : "var(--color-player-yellow)"
  const glowColor = currentPlayer === "X" ? "var(--color-neon-red)" : "var(--color-neon-yellow)"

  return (
    <div
      className="bg-card border-2 rounded-xl p-6 text-center transition-all duration-300"
      style={{
        borderColor: playerColor,
        boxShadow: `0 0 20px ${glowColor}`,
      }}
    >
      <div className="flex items-center justify-center gap-3 mb-2">
        <div
          className="w-6 h-6 rounded-full pulse-glow"
          style={{
            backgroundColor: playerColor,
            boxShadow: `0 0 15px ${glowColor}`,
          }}
        />
        <h2 className="text-2xl font-bold" style={{ color: playerColor }}>
          {playerName}
          {"'"}s Turn
        </h2>
      </div>
      <p className="text-sm text-muted-foreground">Make your move or use a power-up</p>
    </div>
  )
}
