"use client"

import { useState, useEffect } from "react"
import Board from "./board"
import Controls from "./controls"
import Scoreboard from "./scoreboard"
import Timer from "./timer"
import GameStatus from "./game-status"
import Confetti from "./confetti"
import { makeMove, applyPowerUp, startNewGame, fetchScoreboard } from "@/lib/api"

export type Player = "X" | "O" | null
export type BoardState = Player[][]
export type PowerUpType = "bomb" | "blocker"

export interface GameState {
  board: BoardState
  currentPlayer: Player
  winner: Player
  isDraw: boolean
  winningCells: number[][]
  blockedColumn: number | null
}

export interface ScoreData {
  player1: { wins: number; losses: number; draws: number }
  player2: { wins: number; losses: number; draws: number }
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

export default function ConnectFourGame() {
  const [gameState, setGameState] = useState<GameState>({
    board: Array(6)
      .fill(null)
      .map(() => Array(7).fill(null)),
    currentPlayer: "X",
    winner: null,
    isDraw: false,
    winningCells: [],
    blockedColumn: null,
  })

  const [scores, setScores] = useState<ScoreData>({
    player1: { wins: 0, losses: 0, draws: 0 },
    player2: { wins: 0, losses: 0, draws: 0 },
  })

  const [powerUps, setPowerUps] = useState({
    X: { bomb: true, blocker: true },
    O: { bomb: true, blocker: true },
  })

  const [timeLeft, setTimeLeft] = useState(15)
  const [showConfetti, setShowConfetti] = useState(false)
  const [isBusy, setIsBusy] = useState(false)

  // Sync backend game state and fetch scoreboard on mount
  useEffect(() => {
    // ensure backend is in a clean state to match local initial state
    startNewGame().catch(() => {})
    loadScoreboard()
  }, [])

  // Timer countdown
  useEffect(() => {
    if (gameState.winner || gameState.isDraw) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Time's up - switch player
          handleTimeUp()
          return 15
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [gameState.currentPlayer, gameState.winner, gameState.isDraw])

  // Show confetti on win
  useEffect(() => {
    if (gameState.winner) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 5000)
    }
  }, [gameState.winner])

  const loadScoreboard = async () => {
    try {
      const data = await fetchScoreboard()
      setScores(data)
    } catch (error) {
      console.error("[v0] Failed to fetch scoreboard:", error)
    }
  }

  const handleTimeUp = () => {
    // Switch to other player when time runs out
    setGameState((prev) => ({
      ...prev,
      currentPlayer: prev.currentPlayer === "X" ? "O" : "X",
    }))
  }

  const handleMove = async (column: number) => {
    if (isBusy || gameState.winner || gameState.isDraw || gameState.blockedColumn === column) {
      return
    }

    try {
      setIsBusy(true)
      const data = await makeMove({
        player: gameState.currentPlayer,
        column,
      })

      setGameState({
        board: data.board,
        currentPlayer: data.currentPlayer,
        winner: data.winner,
        isDraw: data.isDraw,
        winningCells: data.winningCells || [],
        blockedColumn: data.blockedColumn || null,
      })

      setTimeLeft(15)

      if (data.winner || data.isDraw) {
        loadScoreboard()
      }
    } catch (error) {
      console.error("[v0] Failed to make move:", error)
    } finally {
      setIsBusy(false)
    }
  }

  const handlePowerUp = async (type: PowerUpType, column: number) => {
    if (isBusy) return
    const playerPowerUps = powerUps[gameState.currentPlayer]
    if (!playerPowerUps[type]) return

    try {
      setIsBusy(true)
      const data = await applyPowerUp({
        player: gameState.currentPlayer,
        type,
        column,
      })

      setGameState({
        board: data.board,
        currentPlayer: data.currentPlayer,
        winner: data.winner,
        isDraw: data.isDraw,
        winningCells: data.winningCells || [],
        blockedColumn: data.blockedColumn || null,
      })

      setPowerUps((prev) => ({
        ...prev,
        [gameState.currentPlayer]: {
          ...prev[gameState.currentPlayer],
          [type]: false,
        },
      }))

      setTimeLeft(15)
    } catch (error) {
      console.error("[v0] Failed to use power-up:", error)
    } finally {
      setIsBusy(false)
    }
  }

  const handleNewGame = async () => {
    try {
      await startNewGame()

      setGameState({
        board: Array(6)
          .fill(null)
          .map(() => Array(7).fill(null)),
        currentPlayer: "X",
        winner: null,
        isDraw: false,
        winningCells: [],
        blockedColumn: null,
      })

      setPowerUps({
        X: { bomb: true, blocker: true },
        O: { bomb: true, blocker: true },
      })

      setTimeLeft(15)
      setShowConfetti(false)
    } catch (error) {
      console.error("[v0] Failed to start new game:", error)
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {showConfetti && <Confetti />}

      <div className="text-center mb-8">
        <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-2 tracking-tight">Connect Four</h1>
        <p className="text-muted-foreground text-lg">Modified Edition</p>
      </div>

      <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-8 items-start">
        {/* Player 1 Section */}
        <div className="flex flex-col gap-4">
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--color-player-red)" }}>
              Player 1 (Blue)
            </h2>
            <Timer
              timeLeft={gameState.currentPlayer === "X" ? timeLeft : 15}
              isActive={gameState.currentPlayer === "X" && !gameState.winner && !gameState.isDraw}
              color="red"
            />
          </div>
          <Scoreboard scores={scores.player1} playerName="Player 1" />
        </div>

        {/* Game Board Section */}
        <div className="flex flex-col gap-6">
          <GameStatus currentPlayer={gameState.currentPlayer} winner={gameState.winner} isDraw={gameState.isDraw} />

          <Board
            board={gameState.board}
            onMove={handleMove}
            winningCells={gameState.winningCells}
            blockedColumn={gameState.blockedColumn}
          />

          <Controls
            onNewGame={handleNewGame}
            onPowerUp={handlePowerUp}
            powerUps={powerUps[gameState.currentPlayer]}
            currentPlayer={gameState.currentPlayer}
            disabled={!!gameState.winner || gameState.isDraw}
          />
        </div>

        {/* Player 2 Section */}
        <div className="flex flex-col gap-4">
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--color-player-yellow)" }}>
              Player 2 (Yellow)
            </h2>
            <Timer
              timeLeft={gameState.currentPlayer === "O" ? timeLeft : 15}
              isActive={gameState.currentPlayer === "O" && !gameState.winner && !gameState.isDraw}
              color="yellow"
            />
          </div>
          <Scoreboard scores={scores.player2} playerName="Player 2" />
        </div>
      </div>
    </div>
  )
}
