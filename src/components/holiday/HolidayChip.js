import React from 'react';
import { Link } from 'react-router-dom';
import { HOLIDAY_CHIP, isHolidaySeason } from '../../constants/holiday';

const HolidayChip = () => {
    if (!isHolidaySeason()) return null;
    return (
        <Link to={HOLIDAY_CHIP.path} className="holiday-chip">
            <span className="holiday-chip-icon" aria-hidden="true">🎄</span>
            {HOLIDAY_CHIP.text}
            <i className="fas fa-arrow-right"></i>
        </Link>
    );
};

export default HolidayChip;
