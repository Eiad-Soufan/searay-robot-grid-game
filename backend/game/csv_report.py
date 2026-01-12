import csv
import io
import json
from typing import List

from .storage import HistoryEntry


def history_to_csv_bytes(items: List[HistoryEntry]) -> bytes:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["timestamp", "command", "payload_json", "ok", "error"])

    for it in items:
        writer.writerow([it.ts, it.command, json.dumps(it.payload), it.ok, it.error or ""])

    return output.getvalue().encode("utf-8")
