import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Download,
  Hand,
  Package,
  RotateCcw,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { csvUrl, fetchState, resetGame, sendCommand } from "./api/client";
import GridPro from "./components/GridPro";
import Toast from "./components/Toast";

function uid() {
  return Math.random().toString(16).slice(2);
}

export default function App() {
  const [gameState, setGameState] = useState(null);
  const [solved, setSolved] = useState(false);
  const [busy, setBusy] = useState(false);

  // Toast state: {id, type, title, message}
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // Keyboard control refs (clean approach)
  const commandRef = useRef(null);
  const resetRef = useRef(null);
  const busyRef = useRef(false);
  const holdingRef = useRef(null);
  const solvedRef = useRef(false);

  const showToast = (t) => {
    setToast({ id: uid(), ...t });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  };

  const load = async () => {
    const data = await fetchState();
    setGameState(data.state);
    setSolved(data.solved);
  };

  useEffect(() => {
    load();
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const holding = gameState?.robot?.holding || null;
  const canPick = !holding && !busy && !solved;
  const canDrop = !!holding && !busy && !solved;


  const stats = useMemo(() => {
    if (!gameState) return { total: 0, rightCol: 0 };
    const { rows, cols, grid } = gameState;
    const targetCol = cols - 1;
    let total = 0;
    let rightCol = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        total += grid[r][c].length;
        if (c === targetCol) rightCol += grid[r][c].length;
      }
    }
    return { total, rightCol };
  }, [gameState]);

  const safeCommand = async (payload) => {
    if (solvedRef.current) return;
    if (busyRef.current) return; // hard lock

    busyRef.current = true;      // lock immediately
    setBusy(true);

    try {
      const { res, data } = await sendCommand(payload);

      if (!res.ok) {
        showToast({
          type: "error",
          title: "Invalid action",
          message: data.error || "Command failed",
        });
      }

      setGameState(data.state);
      setSolved(data.solved);

      if (data.solved) {
        showToast({
          type: "success",
          title: "Solved",
          message: "All circles are on the right side.",
        });
      }
    } finally {
      busyRef.current = false;   // unlock immediately
      setBusy(false);
    }
  };


  const onReset = async () => {
    setBusy(true);
    const data = await resetGame();
    setGameState(data.state);
    setSolved(data.solved);
    setBusy(false);
    showToast({ type: "success", title: "Reset", message: "Game state reset." });
  };

  // Keep refs updated for keyboard shortcuts (latest truth, no stale closures)
  useEffect(() => {
    commandRef.current = safeCommand;
    resetRef.current = onReset;
    busyRef.current = busy;
    holdingRef.current = gameState?.robot?.holding || null;
    solvedRef.current = solved;
  }, [busy, gameState, solved]);


  // Keyboard shortcuts: arrows move, H pick, D drop, R reset
  useEffect(() => {
    const handler = (e) => {
      // avoid interfering while typing
      const tag = (e.target?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea") return;

      // prevent key-hold repeat spam
      if (e.repeat) return;

      // ignore while request in-flight
      if (busyRef.current) return;
      if (solvedRef.current) return;

      const key = e.key;

      // arrows = move (prevent scroll)
      if (key === "ArrowUp") {
        e.preventDefault();
        return commandRef.current?.({ type: "MOVE", direction: "UP" });
      }
      if (key === "ArrowDown") {
        e.preventDefault();
        return commandRef.current?.({ type: "MOVE", direction: "DOWN" });
      }
      if (key === "ArrowLeft") {
        e.preventDefault();
        return commandRef.current?.({ type: "MOVE", direction: "LEFT" });
      }
      if (key === "ArrowRight") {
        e.preventDefault();
        return commandRef.current?.({ type: "MOVE", direction: "RIGHT" });
      }

      // H = Pick (only if NOT holding)
      if (key === "h" || key === "H") {
        if (holdingRef.current) return;
        return commandRef.current?.({ type: "PICK" });
      }

      // D = Drop (only if holding)
      if (key === "d" || key === "D") {
        if (!holdingRef.current) return;
        return commandRef.current?.({ type: "DROP" });
      }

      // R = Reset
      if (key === "r" || key === "R") {
        return resetRef.current?.();
      }
    };

    window.addEventListener("keydown", handler, { passive: false });
    return () => window.removeEventListener("keydown", handler);
  }, []);

  if (!gameState) {
    return (
      <div className="min-h-screen bg-[#070A12] text-white grid place-items-center">
        <div className="text-white/70">Loading…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070A12] text-white">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Top bar */}
      <div className="sticky top-0 z-40 border-b border-white/10 bg-[#070A12]/70 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-widest text-white/50">
              Searay Take-Home
            </div>
            <div className="text-xl font-semibold">Robot Grid Game</div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-sm text-white/70">
              Right column:{" "}
              <span className="font-semibold text-white">{stats.rightCol}</span>{" "}
              / {stats.total}
            </div>

            <div
              className={`px-3 py-1 rounded-full text-xs border ${solved
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                : "border-white/15 bg-white/5 text-white/70"
                }`}
            >
              {solved ? "SOLVED" : "IN PROGRESS"}
            </div>
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="mx-auto max-w-6xl px-4 py-8 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        {/* Left: Visual board */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm text-white/60">Board</div>
              <div className="text-lg font-semibold">3×3 Grid</div>
            </div>

            <div className="text-right">
              <div className="text-sm text-white/60">Holding</div>
              <div className="text-sm font-semibold">
                {holding ? `${holding.id} (${holding.color})` : "None"}
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <GridPro state={gameState} solved={solved} />
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div className="text-xs text-white/50">
              Movement: orthogonal only • Stacking rules enforced by backend
            </div>

            <a
              className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white"
              href={csvUrl()}
              target="_blank"
              rel="noreferrer"
            >
              <Download className="h-4 w-4" />
              Download History
            </a>
          </div>
        </motion.div>

        {/* Right: Control panel */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
          className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-white/60">Control Panel</div>
              <div className="text-lg font-semibold">Commands</div>
            </div>
            <button
              onClick={onReset}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/80 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>

          <div className="mt-6">
            <div className="text-sm text-white/60 mb-3">Move</div>

            <div className="grid grid-cols-3 gap-3 place-items-center">
              <div />
              <CmdButton
                icon={<ArrowUp className="h-5 w-5" />}
                label="Up"
                onClick={() => safeCommand({ type: "MOVE", direction: "UP" })}
                disabled={busy || solved}

              />
              <div />

              <CmdButton
                icon={<ArrowLeft className="h-5 w-5" />}
                label="Left"
                onClick={() => safeCommand({ type: "MOVE", direction: "LEFT" })}
                disabled={busy || solved}

              />
              <CmdButton
                icon={<ArrowDown className="h-5 w-5" />}
                label="Down"
                onClick={() => safeCommand({ type: "MOVE", direction: "DOWN" })}
                disabled={busy || solved}

              />
              <CmdButton
                icon={<ArrowRight className="h-5 w-5" />}
                label="Right"
                onClick={() => safeCommand({ type: "MOVE", direction: "RIGHT" })}
                disabled={busy || solved}

              />
            </div>
          </div>

          <div className="mt-8">
            <div className="text-sm text-white/60 mb-3">Actions</div>
            <div className="grid grid-cols-2 gap-3">
              <CmdButton
                icon={<Hand className="h-5 w-5" />}
                label="Pick"
                onClick={() => safeCommand({ type: "PICK" })}
                disabled={!canPick}
              />
              <CmdButton
                icon={<Package className="h-5 w-5" />}
                label="Drop"
                onClick={() => safeCommand({ type: "DROP" })}
                disabled={!canDrop}
              />
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-white/10 bg-black/20 p-4">
            <div className="text-xs uppercase tracking-widest text-white/50">
              Rules
            </div>
            <ul className="mt-2 text-sm text-white/75 space-y-1">
              <li>• Red: cannot have circles above it</li>
              <li>• Green: can have any color above it</li>
              <li>• Blue: only Red can be placed above it</li>
            </ul>

            <div className="mt-3 text-xs text-white/50">
              Shortcuts: ↑↓←→ move • H pick • D drop • R reset
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function CmdButton({ icon, label, onClick, disabled }) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      whileHover={{ y: -1 }}
      transition={{ duration: 0.12 }}
      onClick={onClick}
      disabled={disabled}
      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10
                 bg-white/5 px-4 py-3 text-sm font-semibold text-white/85
                 hover:bg-white/10 disabled:opacity-50 disabled:hover:bg-white/5 disabled:cursor-not-allowed"
      aria-label={label}
      title={label}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </motion.button>
  );
}
