"use client"

import { useEffect, useState } from "react"

interface ConfettiPiece {
  id: number
  left: number
  animationDuration: number
  backgroundColor: string
  delay: number
}

export default function Confetti() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([])

  useEffect(() => {
    const colors = [
      "var(--color-player-red)",
      "var(--color-player-yellow)",
      "var(--color-neon-blue)",
      "#10b981",
      "#f59e0b",
      "#ec4899",
    ]

    const newPieces: ConfettiPiece[] = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      animationDuration: 2 + Math.random() * 3,
      backgroundColor: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.5,
    }))

    setPieces(newPieces)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="absolute w-3 h-3 opacity-0 animate-confetti"
          style={{
            left: `${piece.left}%`,
            top: "-10%",
            backgroundColor: piece.backgroundColor,
            animationDuration: `${piece.animationDuration}s`,
            animationDelay: `${piece.delay}s`,
            transform: `rotate(${Math.random() * 360}deg)`,
          }}
        />
      ))}
    </div>
  )
}
