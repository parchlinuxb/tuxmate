'use client';

import { useState } from 'react';

export function AppIcon({ url, name }: { url: string; name: string }) {
    const [error, setError] = useState(false);

    if (error) {
        return (
            <div className="w-[22px] h-[22px] rounded bg-[var(--accent)]/20 text-[var(--accent)] flex items-center justify-center text-[11px] font-bold shrink-0">
                {name[0]}
            </div>
        );
    }

    return (
        <img
            src={url}
            alt=""
            aria-hidden="true"
            width={22}
            height={22}
            className="w-[22px] h-[22px] object-contain opacity-80 shrink-0"
            onError={() => setError(true)}
            loading="lazy"
        />
    );
}
