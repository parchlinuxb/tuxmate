'use client';

import { AnimatePresence, motion } from 'framer-motion';
import type { ToastData } from '@/hooks/useToast';

interface ToastProps {
    toast: ToastData | null;
    onDismiss: () => void;
}

// Bottom-center toast for forgiving actions (undo, confirmations)
export function Toast({ toast, onDismiss }: ToastProps) {
    return (
        <AnimatePresence>
            {toast && (
                <motion.div
                    key={toast.key}
                    role="status"
                    aria-live="polite"
                    className="fixed left-1/2 bottom-24 lg:bottom-10 z-[70] w-max max-w-[92vw]"
                    style={{ x: '-50%' }}
                    initial={{ opacity: 0, y: 16, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.97 }}
                    transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                >
                    <div className="flex items-center gap-3 pl-4 pr-2 py-2.5 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-primary)] shadow-2xl shadow-black/20">
                        <p className="text-sm text-[var(--text-primary)] whitespace-nowrap overflow-hidden text-ellipsis">
                            {toast.message}
                        </p>
                        {toast.action && (
                            <button
                                onClick={() => {
                                    toast.action?.onClick();
                                    onDismiss();
                                }}
                                className="shrink-0 px-3 py-1.5 rounded-xl text-sm font-semibold bg-[var(--text-primary)] text-[var(--bg-primary)] hover:opacity-90 active:scale-[0.96] transition-[opacity,transform] duration-100 cursor-pointer"
                            >
                                {toast.action.label}
                            </button>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
