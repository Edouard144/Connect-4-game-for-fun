"use client"

import { Trophy, X, Minus } from "lucide-react"

interface ScoreboardProps {
  scores: {
    wins: number
    losses: number
    draws: number
  }
  playerName: string
}

export default function Scoreboard({ scores, playerName }: ScoreboardProps) {
  const totalGames = scores.wins + scores.losses + scores.draws
  const winRate = totalGames > 0 ? ((scores.wins / totalGames) * 100).toFixed(0) : "0"

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wide flex items-center gap-2">
        <Trophy className="h-4 w-4" />
        Statistics
      </h3>

      <div className="space-y-3">
        {/* Wins */}
        <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
              <Trophy className="h-4 w-4 text-green-500" />
            </div>
            <span className="font-medium">Wins</span>
          </div>
          <span className="text-2xl font-bold text-green-500">{scores.wins}</span>
        </div>

        {/* Losses */}
        <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
              <X className="h-4 w-4 text-red-500" />
            </div>
            <span className="font-medium">Losses</span>
          </div>
          <span className="text-2xl font-bold text-red-500">{scores.losses}</span>
        </div>

        {/* Draws */}
        <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center">
              <Minus className="h-4 w-4 text-yellow-500" />
            </div>
            <span className="font-medium">Draws</span>
          </div>
          <span className="text-2xl font-bold text-yellow-500">{scores.draws}</span>
        </div>
      </div>

      {/* Win Rate */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Win Rate</span>
          <span className="text-lg font-bold text-foreground">{winRate}%</span>
        </div>
        <div className="mt-2 h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${winRate}%` }}
          />
        </div>
      </div>

      {/* Total Games */}
      <div className="mt-3 text-center">
        <span className="text-xs text-muted-foreground">
          Total Games: <span className="font-semibold text-foreground">{totalGames}</span>
        </span>
      </div>
    </div>
  )
}
