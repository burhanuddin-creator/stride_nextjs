import { afterEach, describe, expect, it, vi } from 'vitest';
import { BOOKING_OPENS_LABEL, DEFAULT_BOOKING_OPENS_AT, isBookingPaused, parseBookingOpensAt, serverBookingOpensAt } from './booking';

const chicago = (date: Date) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', dateStyle: 'long', timeStyle: 'short', hourCycle: 'h23' }).format(date);

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('online scheduling pause', () => {
  it('opens at midnight on January 15, 2027 in America/Chicago', () => {
    const opensAt = new Date(DEFAULT_BOOKING_OPENS_AT);
    expect(chicago(opensAt)).toBe('January 15, 2027 at 00:00');
    expect(opensAt.toISOString()).toBe('2027-01-15T06:00:00.000Z');
    expect(chicago(opensAt)).toContain(BOOKING_OPENS_LABEL);
  });

  it('is paused until that moment and open from it, whatever the visitor’s zone', () => {
    const opensAt = new Date(DEFAULT_BOOKING_OPENS_AT);
    expect(isBookingPaused(new Date('2026-12-15T12:00:00Z'), opensAt)).toBe(true);
    // 11:59 pm on January 14 in Chicago is already January 15 in UTC — still paused.
    expect(isBookingPaused(new Date('2027-01-15T05:59:59Z'), opensAt)).toBe(true);
    expect(isBookingPaused(new Date('2027-01-15T06:00:00Z'), opensAt)).toBe(false);
    expect(isBookingPaused(new Date('2027-03-01T12:00:00Z'), opensAt)).toBe(false);
  });

  it('reads the server-only BOOKING_OPENS_AT override and ignores invalid values', () => {
    expect(serverBookingOpensAt().toISOString()).toBe('2027-01-15T06:00:00.000Z');
    vi.stubEnv('BOOKING_OPENS_AT', '2000-01-01T00:00:00-06:00');
    expect(serverBookingOpensAt().toISOString()).toBe('2000-01-01T06:00:00.000Z');
    vi.stubEnv('BOOKING_OPENS_AT', 'not a date');
    expect(serverBookingOpensAt().toISOString()).toBe('2027-01-15T06:00:00.000Z');
    expect(parseBookingOpensAt(undefined).toISOString()).toBe('2027-01-15T06:00:00.000Z');
  });
});
