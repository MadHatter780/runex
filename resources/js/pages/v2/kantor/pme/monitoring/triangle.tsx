import React, { useEffect, useState } from 'react';

type Point = {
    x: number;
    y: number;
};

function randomAngle(): number {
    return Math.floor(Math.random() * 51) + 25;
}

export default function AngleFromXAxis(): React.ReactElement {
    const [angle, setAngle] = useState<number>(() => randomAngle());
    const [targetAngle, setTargetAngle] = useState<number>(() => randomAngle());

    const originX = 50;
    const originY = 215;
    const lineLength = 155;
    const arcRadius = 42;
    const xAxisEndX = originX + lineLength;
    const yAxisEndY = originY - lineLength;

    function degToRad(deg: number): number {
        return (deg * Math.PI) / 180;
    }

    function polarFromX(
        cx: number,
        cy: number,
        radius: number,
        angleDeg: number,
    ): Point {
        const rad = degToRad(angleDeg);
        const x = cx + radius * Math.cos(rad);
        const y = cy - radius * Math.sin(rad);

        return { x, y };
    }

    const lineEnd: Point = polarFromX(originX, originY, lineLength, angle);
    const arcStartX = originX + arcRadius;
    const arcStartY = originY;
    const arcEnd: Point = polarFromX(originX, originY, arcRadius, angle);

    const arcPath = `
        M ${arcStartX} ${arcStartY}
        A ${arcRadius} ${arcRadius} 0 0 0 ${arcEnd.x} ${arcEnd.y}
    `;

    const textPos: Point = polarFromX(
        originX,
        originY,
        arcRadius + 18,
        angle / 2,
    );
    const displayedAngle = Math.round(angle);

    useEffect(() => {
        const intervalId = window.setInterval(() => {
            setTargetAngle(randomAngle());
        }, 2_000);

        return () => window.clearInterval(intervalId);
    }, []);

    useEffect(() => {
        const startAngle = angle;
        const angleDistance = targetAngle - startAngle;
        const durationMs = 900;
        const startTime = window.performance.now();
        let animationFrameId = 0;

        function animate(now: number): void {
            const progress = Math.min((now - startTime) / durationMs, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3);

            setAngle(startAngle + angleDistance * easedProgress);

            if (progress < 1) {
                animationFrameId = window.requestAnimationFrame(animate);
            }
        }

        animationFrameId = window.requestAnimationFrame(animate);

        return () => window.cancelAnimationFrame(animationFrameId);
    }, [targetAngle]);

    return (
        <div className="flex h-full min-h-[200px] w-full items-center justify-center">
            <svg
                viewBox="0 35 235 215"
                className="h-[200px] w-full max-w-[320px] text-black dark:text-white"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <marker
                        id="triangle-line-chevron"
                        markerWidth="8"
                        markerHeight="8"
                        refX="6"
                        refY="4"
                        orient="auto"
                        markerUnits="strokeWidth"
                    >
                        <path
                            d="M1,1 L6,4 L1,7"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.3"
                        />
                    </marker>
                </defs>

                <line
                    x1={originX}
                    y1={originY}
                    x2={originX}
                    y2={yAxisEndY}
                    stroke="currentColor"
                    strokeWidth={3}
                    strokeLinecap="round"
                    markerEnd="url(#triangle-line-chevron)"
                />

                <line
                    x1={originX}
                    y1={originY}
                    x2={xAxisEndX}
                    y2={originY}
                    stroke="currentColor"
                    strokeWidth={3}
                    strokeLinecap="round"
                    markerEnd="url(#triangle-line-chevron)"
                />

                <line
                    x1={originX}
                    y1={originY}
                    x2={lineEnd.x}
                    y2={lineEnd.y}
                    stroke="currentColor"
                    strokeWidth={3}
                    strokeLinecap="round"
                    markerEnd="url(#triangle-line-chevron)"
                />

                <path
                    d={arcPath}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                />

                <text
                    x={textPos.x}
                    y={textPos.y - 4}
                    fill="currentColor"
                    fontSize={16}
                    textAnchor="middle"
                >
                    {displayedAngle}&deg;
                </text>
            </svg>
        </div>
    );
}
