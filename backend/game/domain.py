from __future__ import annotations

from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from enum import Enum
from typing import List, Optional, Dict, Any, Tuple


class Color(str, Enum):
    RED = "RED"
    GREEN = "GREEN"
    BLUE = "BLUE"


@dataclass(frozen=True)
class Circle:
    id: str
    color: Color


@dataclass
class Robot:
    row: int
    col: int
    holding: Optional[Circle] = None


@dataclass
class GameState:
    rows: int
    cols: int
    # grid[r][c] = list(stack bottom->top)
    grid: List[List[List[Circle]]]
    robot: Robot


def _circle_to_dict(c: Circle) -> Dict[str, Any]:
    return {"id": c.id, "color": c.color.value}


def state_to_dict(state: GameState) -> Dict[str, Any]:
    return {
        "rows": state.rows,
        "cols": state.cols,
        "grid": [
            [
                [_circle_to_dict(c) for c in cell_stack]
                for cell_stack in row
            ]
            for row in state.grid
        ],
        "robot": {
            "row": state.robot.row,
            "col": state.robot.col,
            "holding": _circle_to_dict(state.robot.holding) if state.robot.holding else None,
        },
    }


def initial_state() -> GameState:
    """
    3x3 grid, total 9 circles: 3 RED, 3 GREEN, 3 BLUE.
    Each cell starts with 1 circle (no stacks initially) to keep it simple.
    """
    rows, cols = 3, 3

    # توزيع ابتدائي ثابت (يمكن تغييره لاحقاً بسهولة)
    # R G B
    # G B R
    # B R G
    layout = [
        [Color.RED,   Color.GREEN, Color.BLUE],
        [Color.GREEN, Color.BLUE,  Color.RED],
        [Color.BLUE,  Color.RED,   Color.GREEN],
    ]

    grid: List[List[List[Circle]]] = []
    counter = 1
    for r in range(rows):
        row_cells: List[List[Circle]] = []
        for c in range(cols):
            color = layout[r][c]
            row_cells.append([Circle(id=f"C{counter}", color=color)])
            counter += 1
        grid.append(row_cells)

    robot = Robot(row=0, col=0, holding=None)
    return GameState(rows=rows, cols=cols, grid=grid, robot=robot)


def _in_bounds(state: GameState, r: int, c: int) -> bool:
    return 0 <= r < state.rows and 0 <= c < state.cols


def _can_place_on_stack(stack: List[Circle], circle: Circle) -> Tuple[bool, str]:
    """
    Apply stacking rules:
    - Red circles cannot have any circles above them => if top is RED, can't place anything on it.
    - Green circles can have any color stacked on top.
    - Blue circles can only have red circles placed above them.
    """
    if not stack:
        return True, ""

    top = stack[-1]
    if top.color == Color.RED:
        return False, "Cannot place any circle on top of a RED circle."
    if top.color == Color.GREEN:
        return True, ""
    if top.color == Color.BLUE:
        if circle.color == Color.RED:
            return True, ""
        return False, "Can only place a RED circle on top of a BLUE circle."

    return False, "Invalid stack state."


def move_robot(state: GameState, direction: str) -> Tuple[bool, str]:
    dr, dc = 0, 0
    direction = direction.upper().strip()
    if direction == "UP":
        dr = -1
    elif direction == "DOWN":
        dr = 1
    elif direction == "LEFT":
        dc = -1
    elif direction == "RIGHT":
        dc = 1
    else:
        return False, "Invalid direction. Use UP/DOWN/LEFT/RIGHT."

    nr = state.robot.row + dr
    nc = state.robot.col + dc
    if not _in_bounds(state, nr, nc):
        return False, "Move out of bounds."

    state.robot.row = nr
    state.robot.col = nc
    return True, ""


def pick_circle(state: GameState) -> Tuple[bool, str]:
    if state.robot.holding is not None:
        return False, "Robot is already holding a circle."

    stack = state.grid[state.robot.row][state.robot.col]
    if not stack:
        return False, "No circle to pick in this cell."

    state.robot.holding = stack.pop()
    return True, ""


def drop_circle(state: GameState) -> Tuple[bool, str]:
    if state.robot.holding is None:
        return False, "Robot is not holding any circle."

    stack = state.grid[state.robot.row][state.robot.col]
    ok, reason = _can_place_on_stack(stack, state.robot.holding)
    if not ok:
        return False, reason

    stack.append(state.robot.holding)
    state.robot.holding = None
    return True, ""


def is_solved(state: GameState) -> bool:
    """
    Interpret "stack them on the right side" as:
    - All circles are in the last column (col = cols-1)
    - Robot must not be holding a circle
    """
    # Must have dropped everything
    if state.robot.holding is not None:
        return False

    target_col = state.cols - 1

    # Ensure no circles exist outside the target column
    for r in range(state.rows):
        for c in range(state.cols):
            if c == target_col:
                continue
            if len(state.grid[r][c]) > 0:
                return False

    # (Stronger check) ensure all 9 circles are actually in the target column
    total_in_target = sum(len(state.grid[r][target_col]) for r in range(state.rows))
    total_all = sum(len(state.grid[r][c]) for r in range(state.rows) for c in range(state.cols))
    return total_in_target == total_all == 9



def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()
