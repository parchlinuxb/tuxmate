import React from 'react';

const TOKENIZER = /(^#.*$|\b(?:sudo|pacman|flatpak|git|makepkg|rm|cd|yay|paru|install)\b|&&|\|\||;)/gm;

function tokenClass(token: string): string {
    if (token.startsWith('#')) return 'text-stone-500';
    if (/\bsudo\b/.test(token)) return 'text-amber-400';
    if (/\b(?:git|makepkg|rm|cd|yay|paru)\b/.test(token)) return 'text-rose-300';
    if (/\b(?:pacman|flatpak|install)\b/.test(token)) return 'text-sky-300';
    if (/&&|\|\||;/.test(token)) return 'text-rose-400';
    return 'text-gray-300';
}

// Lightweight syntax highlighting for generated install commands
export function highlightCommand(command: string): React.ReactNode[] {
    return command.split(TOKENIZER).map((token, i) => (
        <span key={i} className={tokenClass(token)}>
            {token}
        </span>
    ));
}
