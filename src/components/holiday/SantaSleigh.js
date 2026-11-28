import React, { useEffect, useState } from 'react';

const FLIGHT_MS = 13000;
const FIRST_DELAY_MS = 5000;
const nextDelay = () => 35000 + Math.random() * 15000;

const Reindeer = ({ x, rudolph }) => (
    <g transform={`translate(${x} 0)`}>
        <g className="rd-legs-back">
            <path d="M14 46 L8 62 M20 46 L18 63" stroke="#5b3a24" strokeWidth="3.2" strokeLinecap="round" />
        </g>
        <ellipse cx="26" cy="40" rx="20" ry="10" fill="#8a5a36" />
        <ellipse cx="28" cy="44" rx="12" ry="5" fill="#c99a6b" opacity="0.55" />
        <g className="rd-legs-front">
            <path d="M36 46 L44 60 M40 45 L50 56" stroke="#5b3a24" strokeWidth="3.2" strokeLinecap="round" />
        </g>
        <path d="M6 36 Q0 32 2 28" stroke="#8a5a36" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M40 34 Q46 22 52 20" stroke="#8a5a36" strokeWidth="8" strokeLinecap="round" fill="none" />
        <ellipse cx="57" cy="19" rx="8" ry="5.5" fill="#8a5a36" />
        <circle cx="57" cy="16" r="1.4" fill="#1d1208" />
        <path d="M51 14 L49 9" stroke="#8a5a36" strokeWidth="3" strokeLinecap="round" />
        <path d="M52 13 Q48 4 44 0 M48 6 L52 2 M46 3 L43 6 M55 12 Q56 3 60 -2 M57 5 L62 3" stroke="#d9b98c" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        {rudolph ? (
            <>
                <circle className="rd-nose-glow" cx="65" cy="20" r="7" fill="rgba(255,60,60,0.45)" />
                <circle cx="65" cy="20" r="3.4" fill="#ff2b2b" />
            </>
        ) : (
            <circle cx="64.5" cy="20" r="2.4" fill="#2a1a10" />
        )}
        <rect x="22" y="31" width="10" height="3" rx="1.5" fill="#d62839" />
        <circle cx="27" cy="34.5" r="2" fill="#ffd23f" />
    </g>
);

const SantaSleigh = () => {
    const [flight, setFlight] = useState(null);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        let timer;
        const launch = () => {
            setFlight({ id: Date.now(), top: 9 + Math.random() * 16, scale: 0.85 + Math.random() * 0.3 });
            timer = setTimeout(() => {
                setFlight(null);
                timer = setTimeout(launch, nextDelay());
            }, FLIGHT_MS);
        };
        timer = setTimeout(launch, FIRST_DELAY_MS);
        return () => clearTimeout(timer);
    }, []);

    if (!flight) return null;

    return (
        <div
            key={flight.id}
            className="santa-flight"
            style={{ top: `${flight.top}vh`, '--sleigh-scale': flight.scale }}
            aria-hidden="true"
        >
            <div className="santa-bob">
                <div className="santa-trail" />
                <svg className="santa-svg" viewBox="-10 -10 470 110">
                    <path d="M120 52 Q170 40 200 42 M120 58 Q170 52 200 50" stroke="#e8d3a6" strokeWidth="1.4" fill="none" opacity="0.8" />
                    <path d="M200 46 Q260 40 290 40 M200 46 L360 36" stroke="#e8d3a6" strokeWidth="1.4" fill="none" opacity="0.8" />
                    <Reindeer x={290} rudolph />
                    <Reindeer x={210} />
                    <g transform="translate(130 8)">
                        <Reindeer x={0} />
                    </g>
                    <g transform="translate(0 4)">
                        <path d="M4 82 Q-6 82 -4 74 M-4 74 Q40 90 118 80 Q128 79 126 70" stroke="#ffd23f" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                        <path d="M10 44 L110 44 Q118 44 116 54 L108 72 Q104 76 96 76 L22 76 Q12 76 10 66 Z" fill="#c1121f" />
                        <path d="M10 44 L110 44 Q118 44 116 54 L114 58 L10 58 Z" fill="#e63946" />
                        <path d="M10 44 L116 44" stroke="#ffd23f" strokeWidth="3" strokeLinecap="round" />
                        <path d="M24 64 Q60 70 100 64" stroke="#ffd23f" strokeWidth="2" fill="none" />
                        <ellipse cx="34" cy="38" rx="20" ry="16" fill="#7a4a2a" />
                        <path d="M26 24 Q34 18 42 24" stroke="#5b3a24" strokeWidth="2" fill="none" />
                        <rect x="20" y="30" width="12" height="10" rx="2" fill="#3ddc84" />
                        <rect x="34" y="27" width="11" height="11" rx="2" fill="#5ec8ff" />
                        <path d="M26 30 L26 40 M20 35 L32 35 M39.5 27 L39.5 38" stroke="#ffd23f" strokeWidth="1.6" />
                        <path d="M62 44 Q62 24 76 22 Q90 24 90 44 Z" fill="#d62839" />
                        <path d="M70 22 Q76 30 82 22 Q80 36 76 38 Q72 36 70 22 Z" fill="#ffffff" />
                        <circle cx="76" cy="15" r="7.5" fill="#f2c4a0" />
                        <path d="M69 16 Q76 30 83 16 Q80 22 76 23 Q72 22 69 16 Z" fill="#ffffff" />
                        <path d="M68 12 Q74 0 86 2 Q90 8 96 10" stroke="#d62839" strokeWidth="6" strokeLinecap="round" fill="none" />
                        <path d="M68 12 L84 12" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
                        <circle cx="97" cy="11" r="3.4" fill="#ffffff" />
                        <path d="M88 32 Q102 32 112 46" stroke="#d62839" strokeWidth="6" strokeLinecap="round" fill="none" />
                        <circle cx="112" cy="47" r="3.4" fill="#ffffff" />
                    </g>
                </svg>
            </div>
        </div>
    );
};

export default SantaSleigh;
