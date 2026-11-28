// Holiday theme runs Nov 20 - Jan 6. Preview any day with ?holiday=on or ?holiday=off.
export const isHolidaySeason = (date = new Date()) => {
    const preview = new URLSearchParams(window.location.search).get('holiday');
    if (preview === 'on') return true;
    if (preview === 'off') return false;
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return (month === 11 && day >= 20) || month === 12 || (month === 1 && day <= 6);
};

export const HOLIDAY_CHIP = {
    text: 'Happy Holidays · Free hand wax every month with any membership',
    path: '/services#membership'
};
