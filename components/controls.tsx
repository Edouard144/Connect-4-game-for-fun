"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { PowerUpType, Player } from "./connect-four-game"
import { Bomb, ShieldX, RotateCcw } from "lucide-react"

interface ControlsProps {
  onNewGame: () => void
  onPowerUp: (type: PowerUpType, column: number) => void
  powerUps: { bomb: boolean; blocker: boolean }
  currentPlayer: Player
  disabled: boolean
}

export default function Controls({ onNewGame, onPowerUp, powerUps, currentPlayer, disabled }: ControlsProps) {
  const [selectedPowerUp, setSelectedPowerUp] = useState<PowerUpType | null>(null)
  const [selectedColumn, setSelectedColumn] = useState<number | null>(null)

  const handlePowerUpClick = (type: PowerUpType) => {
    if (!powerUps[type] || disabled) return
    setSelectedPowerUp(type)
  }

  const handleColumnSelect = (column: number) => {
    setSelectedColumn(column)
    if (selectedPowerUp) {
      onPowerUp(selectedPowerUp, column)
      setSelectedPowerUp(null)
      setSelectedColumn(null)
    }
  }

  const playerColor = currentPlayer === "X" ? "var(--color-player-red)" : "var(--color-player-yellow)"

  return (
    <div className="flex flex-col gap-4">
      {/* New Game Button */}
      <Button onClick={onNewGame} size="lg" className="w-full text-lg font-bold">
        <RotateCcw className="mr-2 h-5 w-5" />
        New Game
      </Button>

      {/* Power-Ups Section */}
      <div className="bg-card border border-border rounded-lg p-4">
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Power-Ups</h3>

        {selectedPowerUp && (
          <div className="mb-3 p-2 bg-accent rounded text-sm text-center animate-pulse">
            Select a column to use {selectedPowerUp}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          {/* Bomb Power-Up */}
          <button
            onClick={() => handlePowerUpClick("bomb")}
            disabled={!powerUps.bomb || disabled}
            className="relative group"
          >
            <div
              className={`
                flex flex-col items-center justify-center gap-2 p-4 rounded-lg border-2 
                transition-all duration-200
                ${
                  powerUps.bomb && !disabled
                    ? "border-destructive bg-destructive/10 hover:bg-destructive/20 hover:scale-105 cursor-pointer"
                    : "border-border bg-muted opacity-50 cursor-not-allowed"
                }
                ${selectedPowerUp === "bomb" ? "ring-2 ring-destructive scale-105" : ""}
              `}
            >
              <Bomb
                className="h-8 w-8"
                style={{
                  color: powerUps.bomb && !disabled ? "var(--color-destructive)" : undefined,
                }}
              />
              <span className="text-xs font-bold uppercase">Bomb</span>
              {!powerUps.bomb && (
                <span className="absolute top-1 right-1 text-xs bg-destructive text-destructive-foreground px-1.5 py-0.5 rounded">
                  Used
                </span>
              )}
            </div>
            {powerUps.bomb && !disabled && (
              <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute inset-0 rounded-lg bg-destructive/20 blur-xl" />
              </div>
            )}
          </button>

          {/* Blocker Power-Up */}
          <button
            onClick={() => handlePowerUpClick("blocker")}
            disabled={!powerUps.blocker || disabled}
            className="relative group"
          >
            <div
              className={`
                flex flex-col items-center justify-center gap-2 p-4 rounded-lg border-2 
                transition-all duration-200
                ${
                  powerUps.blocker && !disabled
                    ? "hover:scale-105 cursor-pointer"
                    : "border-border bg-muted opacity-50 cursor-not-allowed"
                }
                ${selectedPowerUp === "blocker" ? "ring-2 scale-105" : ""}
              `}
              style={{
                borderColor: powerUps.blocker && !disabled ? "var(--color-neon-blue)" : undefined,
                backgroundColor: powerUps.blocker && !disabled ? "oklch(0.65 0.25 265 / 0.1)" : undefined,
              }}
            >
              <ShieldX
                className="h-8 w-8"
                style={{
                  color: powerUps.blocker && !disabled ? "var(--color-neon-blue)" : undefined,
                }}
              />
              <span className="text-xs font-bold uppercase">Blocker</span>
              {!powerUps.blocker && (
                <span
                  className="absolute top-1 right-1 text-xs px-1.5 py-0.5 rounded"
                  style={{
                    backgroundColor: "var(--color-neon-blue)",
                    color: "var(--color-background)",
                  }}
                >
                  Used
                </span>
              )}
            </div>
            {powerUps.blocker && !disabled && (
              <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                <div
                  className="absolute inset-0 rounded-lg blur-xl"
                  style={{ backgroundColor: "oklch(0.65 0.25 265 / 0.2)" }}
                />
              </div>
            )}
          </button>
        </div>

        {/* Column Selector for Power-Ups */}
        {selectedPowerUp && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2 text-center">Select column (1-7):</p>
            <div className="grid grid-cols-7 gap-1">
              {[0, 1, 2, 3, 4, 5, 6].map((col) => (
                <button
                  key={col}
                  onClick={() => handleColumnSelect(col)}
                  className="aspect-square rounded border-2 border-border hover:border-primary hover:bg-accent transition-all text-sm font-bold"
                >
                  {col + 1}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Power-Up Descriptions */}
        <div className="mt-4 pt-4 border-t border-border space-y-2 text-xs text-muted-foreground">
          <div className="flex items-start gap-2">
            <Bomb className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <p>
              <span className="font-semibold">Bomb:</span> Clear an entire column
            </p>
          </div>
          <div className="flex items-start gap-2">
            <ShieldX className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <p>
              <span className="font-semibold">Blocker:</span> Disable a column for 1 turn
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
