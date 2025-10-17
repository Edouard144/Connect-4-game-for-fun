from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Literal, Optional, Tuple

Player = Literal["X", "O"]
Cell = Optional[Player]


class MoveRequest(BaseModel):
    player: Player
    column: int


class PowerUpRequest(BaseModel):
    player: Player
    type: Literal["bomb", "blocker"]
    column: int


class GameState(BaseModel):
    board: List[List[Cell]]
    currentPlayer: Player
    winner: Optional[Player]
    isDraw: bool
    winningCells: Optional[List[List[int]]] = None
    blockedColumn: Optional[int] = None


class Scoreboard(BaseModel):
    player1: dict
    player2: dict


ROWS = 6
COLUMNS = 7


def create_empty_board() -> List[List[Cell]]:
    return [[None for _ in range(COLUMNS)] for _ in range(ROWS)]


class ConnectFourEngine:
    def __init__(self) -> None:
        self.board: List[List[Cell]] = create_empty_board()
        self.current_player: Player = "X"
        self.winner: Optional[Player] = None
        self.is_draw: bool = False
        self.winning_cells: List[Tuple[int, int]] = []
        self.blocked_column: Optional[int] = None
        self.scores = {
            "player1": {"wins": 0, "losses": 0, "draws": 0},
            "player2": {"wins": 0, "losses": 0, "draws": 0},
        }

    def reset(self) -> None:
        self.board = create_empty_board()
        self.current_player = "X"
        self.winner = None
        self.is_draw = False
        self.winning_cells = []
        self.blocked_column = None

    def drop_disc(self, player: Player, column: int) -> None:
        if self.winner or self.is_draw:
            raise ValueError("Game over")
        if column < 0 or column >= COLUMNS:
            raise ValueError("Invalid column")
        if self.blocked_column == column:
            raise ValueError("Column is blocked")
        if player != self.current_player:
            raise ValueError(f"Not this player's turn. Current player: {self.current_player}, requested: {player}")

        # drop from bottom
        for row in range(ROWS - 1, -1, -1):
            if self.board[row][column] is None:
                self.board[row][column] = player
                break
        else:
            raise ValueError("Column is full")

        self._post_move_update(player)

    def apply_power_up(self, player: Player, power_type: str, column: int) -> None:
        if self.winner or self.is_draw:
            raise ValueError("Game over")
        if player != self.current_player:
            raise ValueError("Not this player's turn")
        if column < 0 or column >= COLUMNS:
            raise ValueError("Invalid column")

        if power_type == "bomb":
            # remove lowest disc in the column (if any) and shift above down
            removed_index = None
            for row in range(ROWS - 1, -1, -1):
                if self.board[row][column] is not None:
                    removed_index = row
                    break
            if removed_index is not None:
                for r in range(removed_index, 0, -1):
                    self.board[r][column] = self.board[r - 1][column]
                self.board[0][column] = None
        elif power_type == "blocker":
            # block this column for the next turn (one move)
            self.blocked_column = column
        else:
            raise ValueError("Unknown power up")

        # switch player after power-up as it's a turn-consuming action
        self._switch_turn()

    def _switch_turn(self) -> None:
        self.current_player = "O" if self.current_player == "X" else "X"
        # unblock if was set and we just switched turn (block lasts one opponent turn)
        # We'll clear it after the opponent makes a move. Here we keep it until next successful move.

    def _post_move_update(self, player: Player) -> None:
        # After a successful move, clear blocker (lasts exactly one move attempt)
        self.blocked_column = None
        winner, cells = self._check_winner()
        if winner:
            self.winner = winner
            self.winning_cells = cells
            if winner == "X":
                self.scores["player1"]["wins"] += 1
                self.scores["player2"]["losses"] += 1
            else:
                self.scores["player2"]["wins"] += 1
                self.scores["player1"]["losses"] += 1
        elif self._is_board_full():
            self.is_draw = True
            self.scores["player1"]["draws"] += 1
            self.scores["player2"]["draws"] += 1
        else:
            self._switch_turn()

    def _is_board_full(self) -> bool:
        return all(self.board[0][c] is not None for c in range(COLUMNS))

    def _check_winner(self) -> Tuple[Optional[Player], List[Tuple[int, int]]]:
        b = self.board
        directions = [(0, 1), (1, 0), (1, 1), (1, -1)]
        for r in range(ROWS):
            for c in range(COLUMNS):
                if b[r][c] is None:
                    continue
                for dr, dc in directions:
                    cells = [(r + i * dr, c + i * dc) for i in range(4)]
                    if all(0 <= rr < ROWS and 0 <= cc < COLUMNS and b[rr][cc] == b[r][c] for rr, cc in cells):
                        return b[r][c], cells
        return None, []

    def serialize(self) -> GameState:
        return GameState(
            board=self.board,
            currentPlayer=self.current_player,
            winner=self.winner,
            isDraw=self.is_draw,
            winningCells=[[r, c] for r, c in self.winning_cells] if self.winning_cells else [],
            blockedColumn=self.blocked_column,
        )


engine = ConnectFourEngine()

app = FastAPI()

# Allow local Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local dev; tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/new-game")
def new_game():
    engine.reset()
    return {"ok": True}


@app.post("/move", response_model=GameState)
def move(req: MoveRequest):
    try:
        engine.drop_disc(req.player, req.column)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return engine.serialize()


@app.post("/power-up", response_model=GameState)
def power_up(req: PowerUpRequest):
    try:
        engine.apply_power_up(req.player, req.type, req.column)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return engine.serialize()


@app.get("/scoreboard", response_model=Scoreboard)
def scoreboard():
    return Scoreboard(**engine.scores)


@app.get("/")
def root():
    return {"status": "ok"}


