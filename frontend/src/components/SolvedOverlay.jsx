import { motion } from "framer-motion";
import { Download, RotateCcw } from "lucide-react";

function rand(min, max) {
    return Math.random() * (max - min) + min;
}

export default function SolvedOverlay({ open, onReset, onDownload }) {
    if (!open) return null;

    const pieces = Array.from({ length: 42 }).map((_, i) => ({
        id: i,
        left: rand(2, 98),
        delay: rand(0, 0.6),
        duration: rand(1.6, 2.6),
        size: rand(6, 10),
        rotate: rand(0, 360),
    }));

    return (
        <div className="fixed inset-0 z-[60]">
            <style>
                {`
          @keyframes confettiFall {
            0% { transform: translateY(-20px) rotate(0deg); opacity: 0; }
            8% { opacity: 1; }
            100% { transform: translateY(110vh) rotate(720deg); opacity: 0.95; }
          }
        `}
            </style>

            {/* backdrop */}
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

            {/* confetti */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {pieces.map((p) => (
                    <div
                        key={p.id}
                        style={{
                            position: "absolute",
                            top: -20,
                            left: `${p.left}%`,
                            width: p.size,
                            height: p.size * 1.6,
                            borderRadius: 3,
                            opacity: 0,
                            animation: `confettiFall ${p.duration}s linear ${p.delay}s infinite`,
                            transform: `rotate(${p.rotate}deg)`,
                            background:
                                p.id % 3 === 0
                                    ? "rgba(16,185,129,0.9)"
                                    : p.id % 3 === 1
                                        ? "rgba(59,130,246,0.9)"
                                        : "rgba(239,68,68,0.9)",
                            boxShadow: "0 10px 20px rgba(0,0,0,0.25)",
                        }}
                    />
                ))}
            </div>

            {/* modal */}
            <div className="relative h-full grid place-items-center px-4">
                <motion.div
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.18 }}
                    className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#0b1022]/90 backdrop-blur-xl p-6 shadow-2xl"
                >
                    <div className="text-xs uppercase tracking-widest text-white/50">
                        Completed
                    </div>
                    <div className="mt-2 text-2xl font-semibold">🎉 You solved it!</div>
                    <div className="mt-2 text-white/70 text-sm">
                        The board is locked to preserve the solved state. Reset to play again.
                    </div>

                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                            onClick={onReset}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 font-semibold hover:bg-white/15"
                        >
                            <RotateCcw className="h-5 w-5" />
                            Reset
                        </button>

                        <button
                            onClick={onDownload}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold hover:bg-white/10"
                        >
                            <Download className="h-5 w-5" />
                            Download CSV
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
