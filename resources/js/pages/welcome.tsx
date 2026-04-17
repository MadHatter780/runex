import { useEffect, useState } from 'react';

import styles from './welcome.module.css';

const LOGO_ANIMATION_DURATION_MS = 1000;
const LINE_ANIMATION_DURATION_MS = 1000;
const AUTHOR_ANIMATION_DELAY_MS = 250;
const HOLD_BEFORE_EXIT_MS = 2000;
const RUNEX_APPEAR_DELAY_MS = 700;
const RUNEX_FILL_DELAY_MS = 900;
const RUNEX_LETTERS = ['R', 'U', 'N', 'E', 'X'] as const;

export default function Welcome() {
    const [isLogoVisible, setIsLogoVisible] = useState(false);
    const [isLineVisible, setIsLineVisible] = useState(false);
    const [isQuoteVisible, setIsQuoteVisible] = useState(false);
    const [isAuthorVisible, setIsAuthorVisible] = useState(false);
    const [isExiting, setIsExiting] = useState(false);
    const [showRunex, setShowRunex] = useState(false);
    const [isRunexFilled, setIsRunexFilled] = useState(false);

    useEffect(() => {
        const frameId = window.requestAnimationFrame(() => {
            setIsLogoVisible(true);
        });

        const timeoutId = window.setTimeout(() => {
            setIsLineVisible(true);
        }, LOGO_ANIMATION_DURATION_MS);

        const quoteTimeoutId = window.setTimeout(() => {
            setIsQuoteVisible(true);
        }, LOGO_ANIMATION_DURATION_MS + LINE_ANIMATION_DURATION_MS);

        const authorTimeoutId = window.setTimeout(
            () => {
                setIsAuthorVisible(true);
            },
            LOGO_ANIMATION_DURATION_MS +
                LINE_ANIMATION_DURATION_MS +
                AUTHOR_ANIMATION_DELAY_MS,
        );

        const exitTimeoutId = window.setTimeout(
            () => {
                setIsExiting(true);
            },
            LOGO_ANIMATION_DURATION_MS +
                LINE_ANIMATION_DURATION_MS +
                AUTHOR_ANIMATION_DELAY_MS +
                HOLD_BEFORE_EXIT_MS,
        );

        const runexTimeoutId = window.setTimeout(
            () => {
                setShowRunex(true);
            },
            LOGO_ANIMATION_DURATION_MS +
                LINE_ANIMATION_DURATION_MS +
                AUTHOR_ANIMATION_DELAY_MS +
                HOLD_BEFORE_EXIT_MS +
                RUNEX_APPEAR_DELAY_MS,
        );

        const runexFillTimeoutId = window.setTimeout(
            () => {
                setIsRunexFilled(true);
            },
            LOGO_ANIMATION_DURATION_MS +
                LINE_ANIMATION_DURATION_MS +
                AUTHOR_ANIMATION_DELAY_MS +
                HOLD_BEFORE_EXIT_MS +
                RUNEX_APPEAR_DELAY_MS +
                RUNEX_FILL_DELAY_MS,
        );

        return () => {
            window.cancelAnimationFrame(frameId);
            window.clearTimeout(timeoutId);
            window.clearTimeout(quoteTimeoutId);
            window.clearTimeout(authorTimeoutId);
            window.clearTimeout(exitTimeoutId);
            window.clearTimeout(runexTimeoutId);
            window.clearTimeout(runexFillTimeoutId);
        };
    }, []);

    return (
        <section className="relative">
            <div
                id="main"
                className="relative min-h-screen bg-[#060505] text-white"
            >
                <div
                    className={`absolute top-1/2 left-1/2 flex w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center px-6 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isExiting ? 'opacity-0' : 'opacity-100'
                    }`}
                >
                    {/* logo */}
                    <div
                        className={`relative h-16 w-16 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isExiting
                                ? 'translate-y-4 opacity-0'
                                : isLogoVisible
                                  ? 'translate-y-0 opacity-100'
                                  : 'translate-y-4 opacity-0'
                        } ${styles.loader}`}
                    >
                        <svg>
                            <rect></rect>
                        </svg>
                        <span className="absolute inset-0 z-1 flex items-center justify-center text-[1.75rem] leading-none font-bold text-white">
                            R
                        </span>
                    </div>

                    {/* line */}
                    <div className="mt-4 flex w-72 items-center">
                        <div className="relative h-px flex-1 overflow-hidden">
                            <div
                                className={`absolute inset-y-0 right-0 w-full bg-white ${
                                    isExiting
                                        ? styles.lineHiddenLeft
                                        : isLineVisible
                                          ? styles.lineRevealLeft
                                          : styles.lineHiddenLeft
                                }`}
                            ></div>
                        </div>
                        <div className="relative h-px flex-1 overflow-hidden">
                            <div
                                className={`absolute inset-y-0 left-0 w-full bg-white ${
                                    isExiting
                                        ? styles.lineHiddenRight
                                        : isLineVisible
                                          ? styles.lineRevealRight
                                          : styles.lineHiddenRight
                                }`}
                            ></div>
                        </div>
                    </div>
                    <figure
                        className={`mt-3 max-w-md px-6 text-white transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isExiting
                                ? '-translate-y-4 opacity-0'
                                : isQuoteVisible
                                  ? 'translate-y-0 opacity-100'
                                  : '-translate-y-4 opacity-0'
                        }`}
                    >
                        <blockquote className="text-center [font-family:'Courier_New',Courier,monospace] text-[0.9rem] leading-7 tracking-[0.16em] text-white/80">
                            <span className="mr-2 text-white/35">"</span>
                            Small systems become dependable when every detail is
                            handled on purpose.
                            <span className="ml-2 text-white/35">"</span>
                        </blockquote>
                        <figcaption
                            className={`mt-2 text-right [font-family:'Courier_New',Courier,monospace] text-[0.72rem] tracking-[0.24em] text-white/50 uppercase transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                isExiting
                                    ? 'translate-x-4 opacity-0'
                                    : isAuthorVisible
                                      ? 'translate-x-0 opacity-100'
                                      : 'translate-x-4 opacity-0'
                            }`}
                        >
                            Runex System
                        </figcaption>
                    </figure>
                </div>
                <div
                    className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        showRunex
                            ? 'translate-y-0 opacity-100'
                            : 'translate-y-3 opacity-0'
                    }`}
                >
                    <div className="flex items-center justify-center gap-3 text-center text-6xl font-bold text-white sm:text-7xl">
                        {RUNEX_LETTERS.map((letter, index) => (
                            <span
                                key={letter}
                                className={`relative inline-flex transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                    showRunex
                                        ? 'translate-y-0 opacity-100'
                                        : 'translate-y-4 opacity-0'
                                }`}
                                style={{
                                    transitionDelay: `${index * 120}ms`,
                                }}
                            >
                                <span
                                    className="text-black"
                                    style={{
                                        WebkitTextStroke: '1.5px #fff',
                                    }}
                                >
                                    {letter}
                                </span>
                                <span
                                    className="absolute inset-x-0 bottom-0 overflow-hidden text-white transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                                    style={{
                                        height: isRunexFilled ? '100%' : '0%',
                                        transitionDelay: `${index * 120}ms`,
                                    }}
                                >
                                    <span
                                        className="block"
                                        style={{
                                            WebkitTextStroke: '1.5px #fff',
                                        }}
                                    >
                                        {letter}
                                    </span>
                                </span>
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
