import React from 'react';

const COLORS = ['red', 'gold', 'green', 'blue'];
const BULBS = Array.from({ length: 60 }, (_, i) => i);

const HolidayLights = () => (
    <div className="holiday-lights" aria-hidden="true">
        {BULBS.map((i) => (
            <span
                key={i}
                className={`holiday-bulb ${COLORS[i % COLORS.length]}`}
                style={{ left: `${20 + i * 40}px`, animationDelay: `${(i % 7) * 0.35}s` }}
            />
        ))}
    </div>
);

export default HolidayLights;
