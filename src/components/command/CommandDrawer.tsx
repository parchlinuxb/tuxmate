'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion, animate, useMotionValue, useDragControls, type PanInfo } from 'framer-motion';
import { Check, Copy, X, Download, Beaker } from 'lucide-react';
import { AurDrawerSettings } from './AurDrawerSettings';
import { cn } from '@/lib/utils';
import { generateNixFlake, generateNixProfileCommand } from '@/lib/scripts';
import { highlightCommand } from '@/lib/highlightCommand';
import { type DistroId, type AppData } from '@/lib/data';
import { useI18n } from '@/hooks/useI18n';
import { useIsMobile } from '@/hooks/useIsMobile';

interface CommandDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    command: string;
    selectedCount: number;
    selectedDistro: DistroId;
    copied: boolean;
    onCopy: () => void;
    onDownload: () => void;
    showAur: boolean;
    aurAppNames: string[];
    hasYayInstalled: boolean;
    setHasYayInstalled: (value: boolean) => void;
    selectedHelper: 'yay' | 'paru';
    setSelectedHelper: (helper: 'yay' | 'paru') => void;
    nixPackages: { app: AppData; pkg: string }[];
    showNixGenerator: boolean;
}

const spring = { type: 'spring', bounce: 0, duration: 0.35 } as const;

export function CommandDrawer({
    isOpen,
    onClose,
    command,
    selectedCount,
    selectedDistro,
    copied,
    onCopy,
    onDownload,
    showAur,
    aurAppNames,
    hasYayInstalled,
    setHasYayInstalled,
    selectedHelper,
    setSelectedHelper,
    nixPackages,
    showNixGenerator,
}: CommandDrawerProps) {
    const [activeTab, setActiveTab] = useState<'distro' | 'nix'>('distro');
    const { t, fmt, dir } = useI18n();
    const isRtl = dir === 'rtl';
    const isMobile = useIsMobile();
    const desktopScrollRef = useRef<HTMLDivElement>(null);

    const handleCopyAndClose = () => {
        onCopy();
        setTimeout(onClose, 800);
    };

    const appsLabel = selectedCount === 1
        ? fmt(t.footer.appsCount, { count: selectedCount })
        : fmt(t.footer.appsCount_plural, { count: selectedCount });

    const sheetBodyProps = {
        activeTab, setActiveTab, appsLabel, isRtl, t, command, onDownload, onCopy, copied,
        handleCopyAndClose, onClose, selectedDistro, showAur, aurAppNames, hasYayInstalled,
        setHasYayInstalled, selectedHelper, setSelectedHelper, nixPackages, showNixGenerator,
    };

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        key="drawer-scrim"
                        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                        onClick={onClose}
                        aria-hidden="true"
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {isOpen &&
                    (isMobile ? (
                        <MobileSheet key="sheet-mobile" {...sheetBodyProps} />
                    ) : (
                        <div key="sheet-desktop" className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-6">
                            <motion.div
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="drawer-title"
                                className="w-full max-w-2xl max-h-[80vh] flex flex-col bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl shadow-2xl shadow-black/20 pointer-events-auto"
                                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                                transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
                            >
                                <SheetBody {...sheetBodyProps} isMobile={false} scrollRef={desktopScrollRef} />
                            </motion.div>
                        </div>
                    ))}
            </AnimatePresence>
        </>
    );
}

interface SheetBodyProps {
    activeTab: 'distro' | 'nix';
    setActiveTab: (tab: 'distro' | 'nix') => void;
    appsLabel: string;
    isRtl: boolean;
    t: ReturnType<typeof useI18n>['t'];
    command: string;
    onDownload: () => void;
    onCopy: () => void;
    copied: boolean;
    handleCopyAndClose: () => void;
    onClose: () => void;
    selectedDistro: DistroId;
    showAur: boolean;
    aurAppNames: string[];
    hasYayInstalled: boolean;
    setHasYayInstalled: (value: boolean) => void;
    selectedHelper: 'yay' | 'paru';
    setSelectedHelper: (helper: 'yay' | 'paru') => void;
    nixPackages: { app: AppData; pkg: string }[];
    showNixGenerator: boolean;
    scrollRef: React.RefObject<HTMLDivElement | null>;
    isMobile: boolean;
}

type MobileSheetProps = Omit<SheetBodyProps, 'isMobile' | 'scrollRef'>;

function MobileSheet(props: MobileSheetProps) {
    const y = useMotionValue(0);
    const dragControls = useDragControls();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [dragDismissed, setDragDismissed] = useState(false);

    const dismissByDrag = (velocity: number) => {
        setDragDismissed(true);
        const target = typeof window !== 'undefined' ? window.innerHeight + 240 : 1000;
        animate(y, target, { type: 'spring', bounce: 0, duration: 0.3, velocity }).then(() => props.onClose());
    };

    const handleDragEnd = (_: unknown, info: PanInfo) => {
        if (info.offset.y > 120 || info.velocity.y > 600) {
            dismissByDrag(info.velocity.y);
        } else {
            animate(y, 0, { type: 'spring', bounce: 0, duration: 0.45, velocity: info.velocity.y });
        }
    };

    const startDrag = (e: React.PointerEvent) => {
        if (e.button !== 0) return;
        if (scrollRef.current?.contains(e.target as Node)) return;
        dragControls.start(e);
    };

    return (
        <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            className="fixed bottom-0 left-0 right-0 z-50 bg-[var(--bg-secondary)] border border-[var(--border-primary)] border-b-0 rounded-t-2xl shadow-2xl shadow-black/20"
            style={{ y, maxHeight: '88vh' }}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onPointerDown={startDrag}
            onDragEnd={handleDragEnd}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={dragDismissed ? { opacity: 0 } : { y: '100%', opacity: 0 }}
            transition={spring}
        >
            <SheetBody {...props} isMobile={true} scrollRef={scrollRef} />
        </motion.div>
    );
}

function SheetBody(props: SheetBodyProps) {
    const {
        activeTab, setActiveTab, appsLabel, isRtl, t,
        command, onDownload, copied, handleCopyAndClose, onClose,
        selectedDistro, showAur, aurAppNames, hasYayInstalled, setHasYayInstalled,
        selectedHelper, setSelectedHelper, nixPackages, showNixGenerator,
        scrollRef, isMobile,
    } = props;

    return (
        <>
            {isMobile && (
                <div className="flex justify-center pt-3 pb-2">
                    <div className="w-12 h-1.5 bg-[var(--text-muted)]/40 rounded-full" aria-hidden="true" />
                </div>
            )}

            <div className={`flex items-center justify-between px-4 sm:px-6 pb-3 md:pt-4 border-b border-[var(--border-primary)] ${isRtl ? 'flex-row-reverse' : ''}`}>
                <div className={`flex items-center gap-3 ${isRtl ? 'flex-row-reverse' : ''}`}>
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        <span className="text-emerald-500 font-bold text-sm">$</span>
                    </div>
                    <div className={`${isRtl ? 'text-right' : ''}`}>
                        <h3 id="drawer-title" className="text-sm font-semibold text-[var(--text-primary)]">{t.footer.terminalCommand}</h3>
                        <p className="text-xs text-[var(--text-muted)]">{appsLabel} &bull; {t.footer.pressEsc}</p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[var(--bg-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                    aria-label="Close drawer"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div ref={scrollRef} className="p-4 sm:p-6 overflow-y-auto" style={{ maxHeight: isMobile ? 'calc(88vh - 240px)' : 'calc(80vh - 220px)' }}>
                {showAur && (
                    <AurDrawerSettings
                        aurAppNames={aurAppNames}
                        hasYayInstalled={hasYayInstalled}
                        setHasYayInstalled={setHasYayInstalled}
                        selectedHelper={selectedHelper}
                        setSelectedHelper={setSelectedHelper}
                    />
                )}

                {/* Tab bar for distro vs experimental */}
                <div className="flex gap-1 mb-3 bg-[var(--bg-tertiary)] rounded-lg p-1">
                    <button
                        onClick={() => setActiveTab('distro')}
                        className={`flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-all ${
                            activeTab === 'distro'
                                ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] shadow-sm'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                    >
                        {selectedDistro === 'arch' ? t.distro.parch : t.distro.flatpak}
                    </button>
                    {showNixGenerator && (
                        <button
                            onClick={() => setActiveTab('nix')}
                            className={`flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                                activeTab === 'nix'
                                    ? 'bg-purple-500/20 text-purple-400 shadow-sm'
                                    : 'text-[var(--text-muted)] hover:text-purple-400'
                            }`}
                        >
                            <Beaker className="w-3 h-3" />
                            {t.footer.nixExperimental}
                        </button>
                    )}
                </div>

                {activeTab === 'distro' && (
                    <div className="bg-[#1a1a1a] rounded-xl overflow-hidden border border-[var(--border-primary)]">
                        <div className={`flex items-center justify-between px-4 py-2 bg-[#252525] border-b border-[var(--border-primary)] ${isRtl ? 'flex-row-reverse' : ''}`}>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                                <div className="w-3 h-3 rounded-full bg-green-500/80" />
                                <span className="text-xs text-stone-500" style={{ [isRtl ? 'marginRight' : 'marginLeft']: '0.5rem' }}>{t.footer.bash}</span>
                            </div>
                            <div className="hidden md:flex items-center gap-2">
                                <button
                                    onClick={onDownload}
                                    className="h-7 px-3 flex items-center gap-1.5 rounded-md bg-[var(--bg-tertiary)]/75 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors text-xs font-medium cursor-pointer"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    {t.footer.download}
                                </button>
                                <button
                                    onClick={handleCopyAndClose}
                                    className={cn('h-7 px-3 flex items-center gap-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer', copied
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600 hover:text-white'
                                    )}
                                >
                                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                    {copied ? t.footer.copied : t.footer.copy}
                                </button>
                            </div>
                        </div>
                        <div className="p-4 font-mono text-sm overflow-x-auto">
                            <div className="flex gap-2">
                                <span className="text-emerald-400 select-none shrink-0">$</span>
                                <code className="text-gray-300 break-all whitespace-pre-wrap" style={{ lineHeight: '1.6', direction: 'ltr', textAlign: 'left' }}>
                                    {highlightCommand(command)}
                                </code>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'nix' && nixPackages.length > 0 && (
                    <div className="space-y-3">
                        <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl px-4 py-3">
                            <div className={`flex items-start gap-3 ${isRtl ? 'flex-row-reverse' : ''}`}>
                                <Beaker className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
                                <div className={`${isRtl ? 'text-right' : ''}`}>
                                    <p className="text-sm font-medium text-purple-300">{t.footer.nixGenerator}</p>
                                    <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                                        {t.footer.nixDesc}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Profile command */}
                        <div className="bg-[#1a1a1a] rounded-xl overflow-hidden border border-[var(--border-primary)]">
                            <div className={`flex items-center justify-between px-4 py-2 bg-[#252525] border-b border-[var(--border-primary)] ${isRtl ? 'flex-row-reverse' : ''}`}>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500/80" />
                                    <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                                    <div className="w-3 h-3 rounded-full bg-green-500/80" />
                                    <span className="text-xs text-stone-400" style={{ [isRtl ? 'marginRight' : 'marginLeft']: '0.5rem' }}>{t.footer.nixProfile}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => {
                                            const cmd = generateNixProfileCommand(nixPackages);
                                            navigator.clipboard.writeText(cmd);
                                        }}
                                        className="h-7 px-3 flex items-center gap-1.5 rounded-md bg-purple-600/20 text-purple-400 hover:bg-purple-600 hover:text-white transition-colors text-xs font-medium cursor-pointer"
                                    >
                                        <Copy className="w-3.5 h-3.5" />
                                        {t.footer.copy}
                                    </button>
                                </div>
                            </div>
                            <div className="p-4 font-mono text-sm overflow-x-auto">
                                <code className="text-gray-300 whitespace-pre-wrap break-all" style={{ lineHeight: '1.6', direction: 'ltr', textAlign: 'left' }}>
                                    {generateNixProfileCommand(nixPackages)}
                                </code>
                            </div>
                        </div>

                        {/* Flake output */}
                        <details className="group">
                            <summary className="cursor-pointer text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors select-none py-1">
                                <span className="group-open:hidden">▶</span>
                                <span className="hidden group-open:inline">▼</span>
                                {' '}{t.footer.showFlake}
                            </summary>
                            <div className="mt-2 bg-[#1a1a1a] rounded-xl overflow-hidden border border-[var(--border-primary)]">
                                <div className={`flex items-center justify-between px-4 py-2 bg-[#252525] border-b border-[var(--border-primary)] ${isRtl ? 'flex-row-reverse' : ''}`}>
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-red-500/80" />
                                        <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                                        <div className="w-3 h-3 rounded-full bg-green-500/80" />
                                        <span className="text-xs text-stone-400" style={{ [isRtl ? 'marginRight' : 'marginLeft']: '0.5rem' }}>flake.nix</span>
                                    </div>
                                    <button
                                        onClick={() => {
                                            const flake = generateNixFlake(nixPackages);
                                            navigator.clipboard.writeText(flake);
                                        }}
                                        className="h-7 px-3 flex items-center gap-1.5 rounded-md bg-purple-600/20 text-purple-400 hover:bg-purple-600 hover:text-white transition-colors text-xs font-medium cursor-pointer"
                                    >
                                        <Copy className="w-3.5 h-3.5" />
                                        {t.footer.copy}
                                    </button>
                                </div>
                                <div className="p-4 font-mono text-sm overflow-x-auto max-h-80 overflow-y-auto">
                                    <pre className="text-gray-300 whitespace-pre-wrap break-all" style={{ lineHeight: '1.5', direction: 'ltr', textAlign: 'left' }}>
                                        {generateNixFlake(nixPackages)}
                                    </pre>
                                </div>
                            </div>
                        </details>

                        <p className="text-[10px] text-[var(--text-muted)]/50 leading-relaxed">
                            {t.footer.nixNote}
                        </p>
                    </div>
                )}
            </div>

            {isMobile && (
                <div className="flex flex-col items-stretch gap-3 px-4 py-4 border-t border-[var(--border-primary)]">
                    <button
                        onClick={onDownload}
                        className="flex-1 h-14 flex items-center justify-center gap-2 rounded-xl bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors font-medium text-base"
                    >
                        <Download className="w-5 h-5" />
                        {t.footer.downloadScript}
                    </button>
                    <button
                        onClick={handleCopyAndClose}
                        className={`flex-1 h-14 flex items-center justify-center gap-2 rounded-xl font-medium text-base transition-colors ${copied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[var(--text-primary)] text-[var(--bg-primary)] hover:opacity-90'
                        }`}
                    >
                        {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                        {copied ? t.footer.copied : t.footer.copyCommand}
                    </button>
                </div>
            )}
        </>
    );
}
