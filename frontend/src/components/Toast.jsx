import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

export default function Toast({ toast, onClose }) {
    return (
        <div className="fixed top-5 right-5 z-50 pointer-events-none">
            {/* make a positioning context */}
            <div className="relative w-[360px]">
                <AnimatePresence mode="wait" initial={false}>
                    {toast && (
                        <motion.div
                            key={toast.id}
                            initial={{ opacity: 0, y: -12, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.98 }}
                            transition={{ duration: 0.18 }}
                            className={`absolute top-0 right-0 pointer-events-auto w-[360px] rounded-2xl border backdrop-blur-xl shadow-2xl
                ${toast.type === "error"
                                    ? "border-red-500/30 bg-red-500/10"
                                    : "border-emerald-500/30 bg-emerald-500/10"
                                }`}
                        >
                            <div className="flex items-start gap-3 p-4">
                                <div className="mt-0.5">
                                    {toast.type === "error" ? (
                                        <AlertTriangle className="h-5 w-5 text-red-300" />
                                    ) : (
                                        <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                                    )}
                                </div>

                                <div className="flex-1">
                                    <div className="text-sm font-semibold text-white">
                                        {toast.title}
                                    </div>
                                    {toast.message && (
                                        <div className="mt-1 text-sm text-white/70">
                                            {toast.message}
                                        </div>
                                    )}
                                </div>

                                <button
                                    onClick={onClose}
                                    className="rounded-xl p-1 text-white/60 hover:text-white hover:bg-white/10"
                                    aria-label="Close"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
