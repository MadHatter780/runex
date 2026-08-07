import { Clock } from 'lucide-react';
import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

export interface CardProps {
    children: ReactNode;
    title: string;
    subtitle: string;
    logo?: ReactNode;
    bgColor?: string;
    enableParallax?: boolean;
    fadeUp?: boolean;
    fadeUpDelayMs?: number;
    className?: string;
}

type CardStyleVars = CSSProperties & {
    '--rx': string;
    '--ry': string;
};

export default function Card({
    children,
    title,
    subtitle,
    logo,
    bgColor,
    enableParallax = false,
    fadeUp = true,
    fadeUpDelayMs = 0,
    className = '',
}: CardProps) {
    const cardRef = useRef<HTMLDivElement | null>(null);
    const [isVisible, setIsVisible] = useState(!fadeUp);

    useEffect(() => {
        if (!fadeUp) return;
        const timer = window.setTimeout(
            () => setIsVisible(true),
            fadeUpDelayMs,
        );
        return () => window.clearTimeout(timer);
    }, [fadeUp, fadeUpDelayMs]);

    const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current || !enableParallax) return;
        const rect = cardRef.current.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateY = ((x - centerX) / centerX) * 5;
        const rotateX = ((centerY - y) / centerY) * 5;

        cardRef.current.style.setProperty('--rx', `${rotateX.toFixed(2)}deg`);
        cardRef.current.style.setProperty('--ry', `${rotateY.toFixed(2)}deg`);
    };

    const handleMouseLeave = () => {
        if (!cardRef.current) return;
        cardRef.current.style.setProperty('--rx', '0deg');
        cardRef.current.style.setProperty('--ry', '0deg');
    };

    return (
        <div
            className={`transition-all duration-500 ease-out ${
                isVisible
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-3 opacity-0'
            }`}
        >
            <div
                ref={cardRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={
                    {
                        '--rx': '0deg',
                        '--ry': '0deg',
                        backgroundColor: bgColor ?? undefined,
                    } as CardStyleVars
                }
                className={`v2-card-surface relative w-full rounded-lg border border-slate-200 bg-white p-4 shadow dark:border-[#2a2a2a] dark:bg-[#111111] dark:shadow-none ${
                    enableParallax
                        ? '[transform:perspective(1000px)_rotateX(var(--rx))_rotateY(var(--ry))]'
                        : ''
                } ${className}`}
            >
                <div className="relative flex items-start gap-x-1 text-sm font-medium text-slate-700 dark:text-slate-100">
                    {logo ?? <Clock size={15} className="mt-1" />}
                    <div className="w-full">
                        {title}
                        <div className="-mt-0.5 text-xs tracking-wide text-slate-500 opacity-65 dark:text-slate-400">
                            {subtitle}
                        </div>

                        <div className="mt-1 w-full">{children}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
