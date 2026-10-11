/**
 * Time formatting and schedule math utilities.
 * Ported from the Dashboard.aspx inline scripts and project-registration.js logic.
 * All times are in HH:mm 24-hour format. Persian digits should be applied at display.
 */

/** Convert "HH:mm" string to minutes since midnight */
export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number)
  return h * 60 + m
}

/** Convert minutes since midnight to "HH:mm" string */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

/** Convert "HH:mm" to a sortable numeric label */
export function minutesToLabel(minutes: number): string {
  return `${minutes.toString().padStart(4, '0')}`
}

/** Format minutes as display string with Arabic/Persian digits at render time */
export function formatTimeDisplay(minutes: number): string {
  return minutesToTime(minutes)
}

/** Get the time point index in the grid given minutes from midnight */
export function timePointIndex(minutesFromMidnight: number, gridStep: number = 15): number {
  // Grid step is typically 15 minutes in the backend
  return Math.floor(minutesFromMidnight / gridStep)
}

/** Get the time string at a given grid index */
export function gridTimeAt(index: number, gridStep: number = 15): string {
  const minutes = index * gridStep
  return minutesToTime(minutes)
}

/** Check if an appointment time overlaps with existing blocked minutes.
 *  Uses the apptByTime map logic from Dashboard.aspx.
 *  Returns true if the time slot is blocked.
 */
export function isTimeBlocked(apptStart: string, apptEnd: string, blockedMinutes: Set<number>, gridStep: number = 15): boolean {
  const startMin = timeToMinutes(apptStart)
  const endMin = timeToMinutes(apptEnd)

  for (let m = startMin; m < endMin; m += gridStep) {
    if (blockedMinutes.has(m)) return true
  }
  return false
}

/** Build the apptByTime map from a list of appointments.
 *  Maps time string -> appointment object.
 *  Key includes hallId to handle multiple appointments at same time in different halls.
 */
export function buildApptByTime(appts: Array<{ time: string; hallId?: string }>): Map<string, any> {
  const map = new Map<string, any>()
  appts.forEach((appt) => {
    const key = appt.hallId ? `${appt.time}:${appt.hallId}` : appt.time
    // If multiple aps at same time in same hall, array
    if (map.has(key)) {
      const existing = map.get(key)!
      // If not already an array, convert to array
      if (!Array.isArray(existing)) {
        map.set(key, [existing, appt])
      } else {
        existing.push(appt)
      }
    } else {
      map.set(key, appt)
    }
  })
  return map
}

/** Get the set of blocked minutes from appointments.
 *  Each appointment occupies its start time minutes and subsequent minutes
 *  up to its duration.
 */
export function buildBlockedMinutes(appts: Array<{ time: string; durationMinutes: number }>): Set<number> {
  const blocked = new Set<number>()
  appts.forEach((appt) => {
    const start = timeToMinutes(appt.time)
    const end = start + (appt.durationMinutes ?? 0)
    for (let m = start; m < end; m++) {
      blocked.add(m)
    }
  })
  return blocked
}

/** Get sorted unique time points from a set of blocked minutes,
 *  starting from 08:00 (the grid start) */
export function getTimePointsFromBlocked(blocked: Set<number>, startAt: number = 8 * 60): string[] {
  const points: number[] = []
  for (let m = startAt; m <= 20 * 60; m++) {
    if (blocked.has(m)) points.push(m)
  }
  // Also include the start boundary
  if (!points.includes(startAt)) points.unshift(startAt)
  points.sort((a, b) => a - b)
  return points.map(minutesToLabel).map(gridTimeAt)
}

/** Check if two time ranges overlap */
export function timeRangesOverlap(
  start1: number, end1: number,
  start2: number, end2: number
): boolean {
  return start1 < end2 && start2 < end1
}

/** Get the shift number for a given time (1 or 2 based on backend rules) */
export function getShiftNumber(hour: number): 1 | 2 {
  // Shift 1: 08:00 - 14:00, Shift 2: 14:00 - 20:00 (typical studio shifts)
  return hour < 14 ? 1 : 2
}

/** Get shift start/end times */
export function shiftTimes(shift: 1 | 2): { start: string; end: string } {
  return shift === 1 ? { start: '08:00', end: '14:00' } : { start: '14:00', end: '20:00' }
}