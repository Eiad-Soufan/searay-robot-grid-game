import { AnimatePresence, motion } from "framer-motion";

function circleColor(color) {
    if (color === "RED") return "bg-red-500";
    if (color === "GREEN") return "bg-emerald-500";
    return "bg-blue-500";
}

export default function GridPro({ state, solved }) {
    const { grid, robot } = state;
    const holding = robot?.holding || null;

    return (
        <div className="rounded-3xl p-6 sm:p-6 bg-gradient-to-b from-white/5 to-transparent border border-white/10">
            <div className="grid grid-cols-3 gap-2 sm:gap-4">

                {grid.map((row, r) =>
                    row.map((cell, c) => {
                        const isRobot = robot.row === r && robot.col === c;

                        return (
                            <div
                                key={`${r}-${c}`}
                                className={`relative h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28 rounded-3xl border border-white/10 bg-black/30 overflow-hidden
                                ${isRobot ? "ring-2 ring-sky-400/50" : ""}`}

                            >
                                {/* subtle glow */}
                                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-70" />

                                {/* robot badge */}
                                <div className="absolute top-2 left-2 z-10">
                                    {isRobot && (
                                        <motion.div
                                            initial={{ scale: 0.9, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            className="text-xs px-2 py-1 rounded-full border border-white/10 bg-white/10"
                                        >
                                            🤖 Robot
                                        </motion.div>
                                    )}
                                </div>

                                {/* stack (bottom->top) */}
                                <div className="absolute inset-x-0 bottom-3 flex items-end justify-center">
                                    <div className="relative h-24 w-16">
                                        {cell.map((circle, idx) => (
                                            <div
                                                key={circle.id}
                                                className="absolute left-1/2 -translate-x-1/2"
                                                style={{ bottom: idx * 10 }}
                                                title={`${circle.id} (${circle.color})`}
                                            >
                                                <motion.div
                                                    layout
                                                    layoutId={`circle-${circle.id}`}
                                                    transition={{ type: "spring", stiffness: 520, damping: 34 }}
                                                    className={`relative h-10 w-10 rounded-full border border-black/40 shadow-xl ${circleColor(
                                                        circle.color
                                                    )}`}
                                                >
                                                    <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/30 to-transparent" />
                                                </motion.div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Holding circle animation (shows inside robot cell, floats) */}
                                <AnimatePresence>
                                    {isRobot && holding && (
                                        <motion.div
                                            key={`holding-${holding.id}`}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="absolute inset-x-0 top-11 flex justify-center z-20 pointer-events-none"
                                        >
                                            <motion.div
                                                layoutId={`circle-${holding.id}`}
                                                animate={{ y: [0, -4, 0] }}
                                                transition={{
                                                    layout: { type: "spring", stiffness: 520, damping: 34 },
                                                    y: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
                                                }}
                                                className={`relative h-10 w-10 rounded-full border border-black/40 shadow-2xl ${circleColor(
                                                    holding.color
                                                )}`}
                                            >
                                                <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/35 to-transparent" />
                                            </motion.div>

                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* solved sparkle */}
                                {solved && c === 2 && (
                                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_30%,rgba(16,185,129,0.6),transparent_55%)]" />
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
