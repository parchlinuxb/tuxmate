'use client';

import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n';

interface AurFloatingCardProps {
    show: boolean;
    aurAppNames: string[];
    hasYayInstalled: boolean;
    setHasYayInstalled: (value: boolean) => void;
    selectedHelper: 'yay' | 'paru';
    setSelectedHelper: (helper: 'yay' | 'paru') => void;
}

// Asks Arch users which AUR helper they have (installed by default = paru)
export function AurFloatingCard({
    show,
    aurAppNames,
    hasYayInstalled,
    setHasYayInstalled,
    selectedHelper,
    setSelectedHelper,
}: AurFloatingCardProps) {
    const [dismissed, setDismissed] = useState(false);
    const [confirmed, setConfirmed] = useState(false);
    const interacted = useRef(false);
    const { t } = useI18n();

    // Reset when new AUR packages appear, but only if the user hasn't interacted yet
    useEffect(() => {
        if (show && aurAppNames.length > 0 && !interacted.current) {
            setDismissed(false);
            setConfirmed(false);
        }
    }, [aurAppNames.length, show]);

    // Auto-dismiss after a helper is confirmed
    useEffect(() => {
        if (!confirmed) return;
        const timer = setTimeout(() => setDismissed(true), 2800);
        return () => clearTimeout(timer);
    }, [confirmed]);

    const handleHelperSelect = (helper: 'yay' | 'paru') => {
        interacted.current = true;
        setSelectedHelper(helper);
        setConfirmed(true);
    };

    const handleNoHelper = () => {
        interacted.current = true;
        setHasYayInstalled(false);
        setConfirmed(true);
    };

    return (
        <AnimatePresence>
            {show && aurAppNames.length > 0 && !dismissed && (
                <motion.div
                    className="fixed top-4 right-4 z-30 w-72"
                    initial={{ x: 80, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 80, opacity: 0 }}
                    transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
                >
                    <div className="bg-[var(--bg-secondary)] backdrop-blur-xl border border-[var(--border-primary)]/60 rounded-2xl shadow-xl shadow-black/10 overflow-hidden">
                        {/* Header */}
                        <div className="px-4 py-3 flex items-start justify-between gap-3">
                            <div className="flex-1">
                                <p className="text-[11px] text-[var(--text-muted)] tracking-wide uppercase mb-1">
                                    {aurAppNames.length} AUR package{aurAppNames.length !== 1 ? 's' : ''}
                                </p>
                                {confirmed ? (
                                    <p className="text-[13px] text-[var(--text-primary)] font-medium leading-snug">
                                        {hasYayInstalled
                                            ? `${selectedHelper} selected`
                                            : t.aur.noHelperSelected}
                                    </p>
                                ) : (
                                    <p className="text-[15px] text-[var(--text-primary)] font-medium leading-snug">
                                        {t.aur.whichHelper}
                                    </p>
                                )}
                            </div>
                            <button
                                onClick={() => { interacted.current = true; setDismissed(true); }}
                                className="text-[var(--text-muted)]/60 hover:text-[var(--text-primary)] transition-colors duration-150 p-1 -mr-1 -mt-1 rounded-lg hover:bg-[var(--bg-hover)]"
                                aria-label="Dismiss"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {!confirmed ? (
                            <>
                                {/* Helper selection */}
                                <div className="px-4 pb-3 flex gap-2">
                                    <button
                                        onClick={() => handleHelperSelect('paru')}
                                        className="flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-[background-color,color] duration-200 ease-out bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                                    >
                                        <span className="block font-semibold">paru</span>
                                        <span className="block text-[10px] mt-0.5 opacity-50">{t.aur.paruRecommended}</span>
                                    </button>
                                    <button
                                        onClick={() => handleHelperSelect('yay')}
                                        className="flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-[background-color,color] duration-200 ease-out bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                                    >
                                        <span className="block font-semibold">yay</span>
                                        <span className="block text-[10px] mt-0.5 opacity-50">{t.aur.yayDesc}</span>
                                    </button>
                                </div>

                                {/* Not installed link */}
                                <div className="px-4 pb-3 -mt-0.5">
                                    <button
                                        onClick={handleNoHelper}
                                        className="text-[10px] text-[var(--text-muted)]/60 hover:text-[var(--text-primary)] transition-colors cursor-pointer underline decoration-dotted underline-offset-2"
                                    >
                                        {t.aur.iDontHave}
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="px-4 pb-3">
                                <p className="text-[10px] text-[var(--text-muted)]/60 leading-relaxed">
                                    {t.aur.changeAnytime}
                                </p>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
