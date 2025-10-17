const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

export interface MoveRequest {
  player: "X" | "O"
  column: number
}

export interface PowerUpRequest {
  player: "X" | "O"
  type: "bomb" | "blocker"
  column: number
}

export interface GameStateResponse {
  board: ("X" | "O" | null)[][]
  currentPlayer: "X" | "O"
  winner: "X" | "O" | null
  isDraw: boolean
  winningCells?: number[][]
  blockedColumn?: number | null
}

export interface ScoreboardResponse {
  player1: {
    wins: number
    losses: number
    draws: number
  }
  player2: {
    wins: number
    losses: number
    draws: number
  }
}

/**
 * Make a move in the game
 */
export async function makeMove(data: MoveRequest): Promise<GameStateResponse> {
  const response = await fetch(`${API_BASE_URL}/move`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    let detail = response.statusText
    try {
      const body = await response.json()
      if (body?.detail) detail = body.detail
    } catch (_) {
      // ignore json parse error and keep statusText
    }
    throw new Error(`Failed to make move: ${detail}`)
  }

  return response.json()
}

/**
 * Use a power-up
 */
export async function applyPowerUp(data: PowerUpRequest): Promise<GameStateResponse> {
  const response = await fetch(`${API_BASE_URL}/power-up`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    let detail = response.statusText
    try {
      const body = await response.json()
      if (body?.detail) detail = body.detail
    } catch (_) {
      // ignore
    }
    throw new Error(`Failed to use power-up: ${detail}`)
  }

  return response.json()
}

/**
 * Start a new game
 */
export async function startNewGame(): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/new-game`, {
    method: "GET",
  })

  if (!response.ok) {
    throw new Error(`Failed to start new game: ${response.statusText}`)
  }
}

/**
 * Fetch the current scoreboard
 */
export async function fetchScoreboard(): Promise<ScoreboardResponse> {
  const response = await fetch(`${API_BASE_URL}/scoreboard`, {
    method: "GET",
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch scoreboard: ${response.statusText}`)
  }

  return response.json()
}
