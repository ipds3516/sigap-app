import { useCallback, useEffect, useState } from 'react';

function readStoredCooldownSeconds(storageKey: string): number {
    try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) {
            return 0;
        }
        const until = Number(raw);
        if (!Number.isFinite(until)) {
            return 0;
        }
        return Math.max(0, Math.ceil((until - Date.now()) / 1000));
    } catch {
        return 0;
    }
}

export function useCooldown(storageKey: string, serverSeconds = 0) {
    const [seconds, setSeconds] = useState<number>(() =>
        Math.max(readStoredCooldownSeconds(storageKey), serverSeconds),
    );

    const startCooldown = useCallback(
        (durationSeconds: number) => {
            if (durationSeconds <= 0) {
                return;
            }
            try {
                localStorage.setItem(
                    storageKey,
                    String(Date.now() + durationSeconds * 1000),
                );
            } catch {
                // ignore storage failures
            }
            setSeconds((prev) => Math.max(prev, durationSeconds));
        },
        [storageKey],
    );

    useEffect(() => {
        if (serverSeconds > 0) {
            startCooldown(serverSeconds);
        }
    }, [serverSeconds, startCooldown]);

    useEffect(() => {
        if (seconds <= 0) {
            try {
                localStorage.removeItem(storageKey);
            } catch {
                // ignore storage failures
            }
            return;
        }

        const timer = window.setInterval(() => {
            setSeconds((prev) => Math.max(0, prev - 1));
        }, 1000);

        return () => window.clearInterval(timer);
    }, [seconds > 0, storageKey]);

    return { seconds, startCooldown };
}
