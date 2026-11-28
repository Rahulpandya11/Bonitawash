import React from 'react';
import { isHolidaySeason } from '../../constants/holiday';

const TREES = [
    { x: 70, s: 1 }, { x: 150, s: 0.75 }, { x: 330, s: 0.9 }, { x: 420, s: 0.65 },
    { x: 960, s: 0.8 }, { x: 1040, s: 1.05 }, { x: 1150, s: 0.7 }
];

const Tree = ({ x, s }) => (
    <g transform={`translate(${x} 178) scale(${s})`}>
        <rect x="-4" y="-6" width="8" height="12" fill="#3b2a1f" />
        <path d="M0 -92 L-26 -46 L-14 -46 L-34 -14 L-18 -14 L-40 16 L40 16 L18 -14 L34 -14 L14 -46 L26 -46 Z" fill="#14533a" />
        <path d="M0 -92 L-12 -70 Q0 -64 12 -70 Z M-22 -46 Q-8 -40 4 -46 Q14 -42 22 -46 L14 -50 Q0 -44 -14 -50 Z M-30 -14 Q-14 -8 0 -14 Q16 -8 30 -14 L20 -18 Q2 -12 -18 -18 Z" fill="#f2f8ff" />
        <circle className="ws-light" cx="-10" cy="-30" r="2.6" fill="#ff4d5e" />
        <circle className="ws-light d2" cx="12" cy="-4" r="2.6" fill="#ffd23f" />
        <circle className="ws-light d3" cx="-16" cy="4" r="2.6" fill="#5ec8ff" />
        <circle className="ws-light d2" cx="6" cy="-60" r="2.4" fill="#3ddc84" />
    </g>
);

const Snowman = () => (
    <svg className="ws-snowman" viewBox="0 0 120 170" aria-hidden="true">
        <ellipse cx="60" cy="162" rx="44" ry="7" fill="rgba(80,120,170,0.35)" />
        <circle cx="60" cy="128" r="36" fill="#f7fbff" />
        <circle cx="60" cy="78" r="27" fill="#ffffff" />
        <circle cx="60" cy="40" r="20" fill="#ffffff" />
        <path d="M28 120 A36 36 0 0 0 92 140" fill="none" stroke="#d6e6f7" strokeWidth="6" opacity="0.6" />
        <circle cx="60" cy="72" r="3" fill="#1d2433" />
        <circle cx="60" cy="86" r="3" fill="#1d2433" />
        <circle cx="60" cy="120" r="3.4" fill="#1d2433" />
        <circle cx="53" cy="36" r="2.6" fill="#1d2433" />
        <circle cx="67" cy="36" r="2.6" fill="#1d2433" />
        <path d="M60 42 L78 46 L60 47 Z" fill="#ff8a1e" />
        <path d="M52 50 Q60 55 68 50" fill="none" stroke="#1d2433" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="0.1 4" />
        <g className="ws-scarf">
            <path d="M38 56 Q60 66 82 56 L82 64 Q60 74 38 64 Z" fill="#d62839" />
            <path d="M70 62 L78 96 L68 97 L62 64 Z" fill="#b5172b" />
            <path d="M71 74 L77 74 M72 84 L78 84" stroke="#fff" strokeWidth="2" />
        </g>
        <path d="M86 78 L112 62" stroke="#5a3d2b" strokeWidth="3.5" strokeLinecap="round" />
        <g className="ws-wave">
            <path d="M34 78 L10 56 M18 63 L10 66 M15 60 L14 52" stroke="#5a3d2b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </g>
        <rect x="42" y="16" width="36" height="5" rx="2" fill="#1d2433" />
        <rect x="47" y="-6" width="26" height="23" rx="3" fill="#1d2433" />
        <rect x="47" y="10" width="26" height="5" fill="#d62839" />
    </svg>
);

const WinterScene = () => {
    if (!isHolidaySeason()) return null;
    return (
        <div className="winter-scene" aria-hidden="true">
            <svg className="ws-landscape" viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice">
                <defs>
                    <linearGradient id="wsFar" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#3a5277" />
                        <stop offset="1" stopColor="#1b2b45" />
                    </linearGradient>
                    <linearGradient id="wsNear" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#2b4062" />
                        <stop offset="1" stopColor="#13213a" />
                    </linearGradient>
                    <linearGradient id="wsSnow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#ffffff" />
                        <stop offset="1" stopColor="#cfe2f5" />
                    </linearGradient>
                </defs>
                <path d="M0 150 L120 70 L210 120 L330 40 L450 118 L560 64 L690 130 L820 52 L940 120 L1060 58 L1190 118 L1300 72 L1440 130 L1440 220 L0 220 Z" fill="url(#wsFar)" opacity="0.85" />
                <path d="M300 54 L330 40 L362 62 L346 58 L332 68 L318 56 Z M800 64 L820 52 L846 70 L830 66 L818 74 L806 66 Z M1040 70 L1060 58 L1084 74 L1068 70 L1058 78 L1048 72 Z M100 82 L120 70 L142 86 L128 82 L118 90 L108 84 Z" fill="#eef6ff" />
                <path d="M0 176 L170 110 L290 160 L420 96 L560 168 L700 104 L860 170 L1000 112 L1150 166 L1290 108 L1440 160 L1440 220 L0 220 Z" fill="url(#wsNear)" />
                <path d="M396 108 L420 96 L446 114 L430 110 L418 120 L406 112 Z M676 116 L700 104 L726 122 L710 118 L698 128 L686 120 Z M1268 120 L1290 108 L1314 126 L1298 122 L1288 130 L1276 124 Z M150 120 L170 110 L192 126 L178 122 L168 130 L158 124 Z" fill="#f2f8ff" />
                {TREES.map((t) => <Tree key={t.x} {...t} />)}
                <path d="M0 196 Q180 168 360 190 T720 186 T1080 190 T1440 182 L1440 220 L0 220 Z" fill="url(#wsSnow)" />
                <path d="M0 206 Q240 192 480 204 T960 202 T1440 200 L1440 220 L0 220 Z" fill="#ffffff" />
            </svg>
            <Snowman />
        </div>
    );
};

export default WinterScene;
