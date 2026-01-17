import React from 'react';

interface LogoProps {
    className?: string;
    size?: number;
}

export function Logo({ className, size = 48 }: LogoProps) {
    return (
        <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
            <svg
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full drop-shadow-md"
            >
                <defs>
                    <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#2563EB" />
                        <stop offset="100%" stopColor="#3B82F6" />
                    </linearGradient>
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                </defs>

                {/* Back part of the Saturn ring (tilted ellipse) - Enlarged and Centered */}
                <path
                    d="M5 65 A 55 22 -20 0 1 95 35"
                    stroke="url(#ringGradient)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    className="opacity-40"
                    filter="url(#glow)"
                />

                {/* The Equal Sign (=) - Positioned in the middle - Enlarged */}
                <g className="text-primary">
                    <rect
                        x="28" y="42" width="44" height="6"
                        rx="3"
                        fill="currentColor"
                        className="drop-shadow-sm"
                    />
                    <rect
                        x="28" y="52" width="44" height="6"
                        rx="3"
                        fill="currentColor"
                        className="drop-shadow-sm"
                    />
                </g>

                {/* Front part of the Saturn ring (tilted ellipse) - Enlarged and Centered */}
                <path
                    d="M95 35 A 55 22 -20 0 1 5 65"
                    stroke="url(#ringGradient)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    filter="url(#glow)"
                />
            </svg>
        </div>
    );
}
