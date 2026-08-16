'use client';

import { useCallback, useRef, useState } from 'react';

export interface ToastAction {
    label: string;
    onClick: () => void;
}

export interface ToastData {
    key: number;
    message: string;
    action?: ToastAction;
}

export function useToast(duration = 4000) {
    const [toast, setToast] = useState<ToastData | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const show = useCallback((message: string, action?: ToastAction) => {
        setToast({ key: Date.now(), message, action });
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setToast(null), duration);
    }, [duration]);

    const dismiss = useCallback(() => {
        if (timer.current) clearTimeout(timer.current);
        setToast(null);
    }, []);

    return { toast, show, dismiss };
}
