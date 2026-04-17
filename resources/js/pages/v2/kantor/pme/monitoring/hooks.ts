import { useEffect, useState } from 'react';

export function useDelayedVisibility(delayMs: number) {
    const [isVisible, setIsVisible] = useState(delayMs === 0);

    useEffect(() => {
        if (delayMs === 0) {
            return;
        }

        const timer = window.setTimeout(() => setIsVisible(true), delayMs);
        return () => window.clearTimeout(timer);
    }, [delayMs]);

    return isVisible;
}
