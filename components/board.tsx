"use client"

import type { BoardState } from "./connect-four-game"
import Cell from "./cell"

interface BoardProps {
  board: BoardState
  onMove: (column: number) => void
  winningCells: number[][]
  blockedColumn: number | null
}

export default function Board({ board, onMove, winningCells, blockedColumn }: BoardProps) {
  const isWinningCell = (row: number, col: number) => {
    return winningCells.some(([r, c]) => r === row && c === col)
  }

  return (
    <div className="inline-block bg-card border-2 border-primary rounded-xl p-4 shadow-2xl">
      <div className="grid grid-cols-7 gap-2">
        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <Cell
              key={`${rowIndex}-${colIndex}`}
              value={cell}
              onClick={() => onMove(colIndex)}
              isWinning={isWinningCell(rowIndex, colIndex)}
              isBlocked={blockedColumn === colIndex}
            />
          )),
        )}
      </div>
    </div>
  )
}
