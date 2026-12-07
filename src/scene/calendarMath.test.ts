import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CALENDAR_MONTHS,
  CALENDAR_ONES,
  CALENDAR_TENS,
  CALENDAR_WEEKDAYS,
  getCalendarDrumRotationX,
  getPerpetualCalendarState,
} from './calendarMath';

test('getPerpetualCalendarState formats single-digit and double-digit dates accurately', () => {
  const dec2 = new Date(Date.UTC(2026, 11, 2, 12, 0, 0));
  const s1 = getPerpetualCalendarState(dec2, 'UTC');
  assert.equal(s1.dateKey, '2026-12-2');
  assert.equal(s1.monthLabel, 'Dec');
  assert.equal(s1.tensLabel, ' ');
  assert.equal(s1.onesLabel, '2');
  assert.equal(s1.weekdayLabel, 'Wed');

  const sept30 = new Date(Date.UTC(2024, 8, 30, 12, 0, 0));
  const s2 = getPerpetualCalendarState(sept30, 'UTC');
  assert.equal(s2.monthLabel, 'Sept');
  assert.equal(s2.tensLabel, '3');
  assert.equal(s2.onesLabel, '0');
  assert.equal(s2.weekdayLabel, 'Mon');
});

test('getCalendarDrumRotationX steps monotonically around full cylinder', () => {
  const r0 = getCalendarDrumRotationX(0, CALENDAR_MONTHS.length, 0);
  const r6 = getCalendarDrumRotationX(6, CALENDAR_MONTHS.length, 0);
  assert.ok(Math.abs(Math.abs(r6 - r0) - Math.PI) < 1e-6);

  assert.equal(CALENDAR_TENS.length, 12);
  assert.equal(CALENDAR_ONES.length, 10);
  assert.equal(CALENDAR_WEEKDAYS.length, 7);
});
