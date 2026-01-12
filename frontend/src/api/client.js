const API_BASE = "http://127.0.0.1:8000/api";

async function parseJsonSafe(res) {
    const text = await res.text();
    try {
        return JSON.parse(text);
    } catch {
        return { raw: text };
    }
}

export async function fetchState() {
    const res = await fetch(`${API_BASE}/state`);
    const data = await parseJsonSafe(res);
    return data;
}

export async function resetGame() {
    const res = await fetch(`${API_BASE}/reset`, { method: "POST" });
    const data = await parseJsonSafe(res);
    return data;
}

export async function sendCommand(payload) {
    const res = await fetch(`${API_BASE}/command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    const data = await parseJsonSafe(res);
    return { res, data };
}

export function csvUrl() {
    return `${API_BASE}/history.csv`;
}
