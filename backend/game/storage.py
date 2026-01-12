from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Dict, List, Optional

from .domain import GameState, initial_state, state_to_dict, utc_now_iso


@dataclass
class HistoryEntry:
    ts: str
    command: str
    payload: Dict[str, Any]
    ok: bool
    error: Optional[str]
    state_snapshot: Dict[str, Any]


# In-memory single-session store (sufficient for take-home)
_STATE: GameState = initial_state()
_HISTORY: List[HistoryEntry] = []


def get_state() -> GameState:
    return _STATE


def reset_state() -> GameState:
    global _STATE, _HISTORY
    _STATE = initial_state()
    _HISTORY = []
    return _STATE


def add_history(command: str, payload: Dict[str, Any], ok: bool, error: Optional[str]) -> None:
    entry = HistoryEntry(
        ts=utc_now_iso(),
        command=command,
        payload=payload,
        ok=ok,
        error=error,
        state_snapshot=state_to_dict(_STATE),
    )
    _HISTORY.append(entry)


def list_history() -> List[HistoryEntry]:
    return list(_HISTORY)
