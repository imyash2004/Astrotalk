const signs = [
  { sign: 'Capricorn', start: [12, 22], end: [1, 19] },
  { sign: 'Aquarius', start: [1, 20], end: [2, 18] },
  { sign: 'Pisces', start: [2, 19], end: [3, 20] },
  { sign: 'Aries', start: [3, 21], end: [4, 19] },
  { sign: 'Taurus', start: [4, 20], end: [5, 20] },
  { sign: 'Gemini', start: [5, 21], end: [6, 20] },
  { sign: 'Cancer', start: [6, 21], end: [7, 22] },
  { sign: 'Leo', start: [7, 23], end: [8, 22] },
  { sign: 'Virgo', start: [8, 23], end: [9, 22] },
  { sign: 'Libra', start: [9, 23], end: [10, 22] },
  { sign: 'Scorpio', start: [10, 23], end: [11, 21] },
  { sign: 'Sagittarius', start: [11, 22], end: [12, 21] },
];

function isBetween(month, day, [startM, startD], [endM, endD]) {
  if (startM === 12 && endM === 1) {
    return (month === 12 && day >= startD) || (month === 1 && day <= endD);
  }
  if (month === startM) return day >= startD;
  if (month === endM) return day <= endD;
  return month > startM && month < endM;
}

export function calculateZodiac(date) {
  const d = new Date(date);
  const month = d.getUTCMonth() + 1; // 1-12
  const day = d.getUTCDate();
  for (const s of signs) {
    if (isBetween(month, day, s.start, s.end)) return s.sign;
  }
  return 'Capricorn';
}
