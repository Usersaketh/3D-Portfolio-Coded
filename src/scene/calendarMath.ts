export const CALENDAR_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sept',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const CALENDAR_TENS = [
  ' ',
  '1',
  '2',
  '3',
  ' ',
  '1',
  '2',
  '3',
  ' ',
  '1',
  '2',
  '3',
] as const;

export const CALENDAR_ONES = [
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
] as const;

export const CALENDAR_WEEKDAYS = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
] as const;

export interface PerpetualCalendarState {
  dateKey: string;
  monthIndex: number;
  monthLabel: string;
  tensSlotIndex: number;
  tensLabel: string;
  onesSlotIndex: number;
  onesLabel: string;
  weekdayIndex: number;
  weekdayLabel: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
};

export function getPerpetualCalendarState(
  now: Date = new Date(),
  timeZone?: string,
): PerpetualCalendarState {
  let year = now.getFullYear();
  let monthIndex = now.getMonth();
  let day = now.getDate();
  let weekdayIndex = now.getDay();

  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        weekday: 'short',
      }).formatToParts(now);
      const map: Record<string, string> = {};
      for (const p of parts) {
        if (p.type !== 'literal') map[p.type] = p.value;
      }
      if (map.year) year = Number(map.year);
      if (map.month) monthIndex = Math.max(0, Math.min(11, Number(map.month) - 1));
      if (map.day) day = Math.max(1, Math.min(31, Number(map.day)));
      if (map.weekday) {
        const key = map.weekday.toLowerCase().slice(0, 3);
        if (key in WEEKDAY_MAP) weekdayIndex = WEEKDAY_MAP[key];
      }
    } catch {
      // Fallback to local Date getters when Intl timezone is unavailable
    }
  }

  const tensDigit = Math.floor(day / 10);
  const onesDigit = day % 10;

  return {
    dateKey: `${year}-${monthIndex + 1}-${day}`,
    monthIndex,
    monthLabel: CALENDAR_MONTHS[monthIndex],
    tensSlotIndex: tensDigit,
    tensLabel: CALENDAR_TENS[tensDigit],
    onesSlotIndex: onesDigit,
    onesLabel: CALENDAR_ONES[onesDigit],
    weekdayIndex,
    weekdayLabel: CALENDAR_WEEKDAYS[weekdayIndex],
  };
}

/**
 * Computes cylinder X rotation angle (radians) so slot `index` out of `totalSlots`
 * aligns centered in the front viewing window (`tiltAngleRad` tilted face).
 */
export function getCalendarDrumRotationX(
  index: number,
  totalSlots: number,
  windowPitchRad = 0.28,
): number {
  const step = (Math.PI * 2) / Math.max(1, totalSlots);
  return -index * step - windowPitchRad;
}
