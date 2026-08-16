'use client';

import { useCallback, useSyncExternalStore } from 'react';

export interface Preset {
    id: string;
    name: string;
    apps: string[];
}

const STORAGE_KEY = 'parchmate_presets';

const EMPTY: Preset[] = [];
let cache: Preset[] | null = null;
const listeners = new Set<() => void>();

function load(): Preset[] {
    if (cache !== null) return cache;
    if (typeof window === 'undefined') return EMPTY;
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as Preset[];
            if (Array.isArray(parsed)) {
                cache = parsed;
                return parsed;
            }
        }
    } catch {
        // Ignore localStorage errors
    }
    cache = EMPTY;
    return EMPTY;
}

function getSnapshot(): Preset[] {
    return load();
}

function getServerSnapshot(): Preset[] {
    return EMPTY;
}

function emit() {
    listeners.forEach(listener => listener());
}

function subscribe(callback: () => void): () => void {
    listeners.add(callback);
    return () => {
        listeners.delete(callback);
    };
}

export function usePresets() {
    const presets = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    const savePreset = useCallback((name: string, apps: string[]): Preset => {
        const preset: Preset = { id: `${Date.now()}`, name, apps };
        const next = [...load(), preset];
        cache = next;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
            // Ignore localStorage errors
        }
        emit();
        return preset;
    }, []);

    const deletePreset = useCallback((id: string) => {
        const next = load().filter(p => p.id !== id);
        cache = next;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
            // Ignore localStorage errors
        }
        emit();
    }, []);

    return { presets, savePreset, deletePreset };
}
