/**
 * Schedule math utilities for the Studio Management React frontend.
 * Ported from Dashboard.aspx scheduling logic and project-registration.js
 * Core logic: apptByTime map, blocked minutes, slot grid rendering, shift validation.
 */

/** Generate the full time grid points from 08:00 to 20:00 */
export function generateTimeGrid(startHour: number = 8, endHour: number = 20, stepMinutes: number = 15): string[] {
  const grid: string[] = []
  for (let h = startHour; h < endHour; h++) {
    for (let m = 0; m < 60; m += stepMinutes) {
      const time = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
      grid.push(time)
    }
  }
  // Add the last hour's 60:00 boundary
  grid.push(`${endHour.toString().padStart(2, '0')}:00`)
  return grid
}

/** Generate blocked minutes set for a day's appointments.
 *  Each appointment occupies [time, time + duration) minutes.
 */
export function generateBlockedMinutes(appts: Array<{ time: string; durationMinutes: number }>): Set<number> {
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

/** Check if a time slot [start, end) is free of conflicts with blocked minutes. */
export function isSlotFree(startMinutes: number, endMinutes: number, blocked: Set<number>): boolean {
  for (let m = startMinutes; m < endMinutes; m++) {
    if (blocked.has(m)) return false
  }
  return true
}

/** Build the apptByTime map: time string -> appointment.
 *  Key format: "HH:mm" or "HH:mm:hallId" for multi-hall same-time slots.
 */
export function buildApptByTimeMap(appts: Array<{ time: string; hallId?: string; clientName?: string }>): Map<string, any> {
  const map = new Map<string, any>()
  appts.forEach((appt) => {
    const key = appt.hallId ? `${appt.time}:${appt.hallId}` : appt.time
    const existing = map.get(key)
    if (existing) {
      // If already exists, convert to array or push
      if (Array.isArray(existing)) {
        existing.push(appt)
      } else {
        map.set(key, [existing, appt])
      }
    } else {
      map.set(key, appt)
    }
  })
  return map
}

/** Get the list of appointments at a specific time slot.
 *  Returns appointments that start at the given time (considering hall).
 */
export function apptsAtTime(apptByTime: Map<string, any>, time: string, hallId?: string): any[] {
  const key = hallId ? `${time}:${hallId}` : time
  const result = apptByTime.get(key)
  return result ? (Array.isArray(result) ? result : [result]) : []
}

/** Check if appointment at given time would cause overlap with existing.
 *  Returns { blocked, abnormal, misaligned } objects per the legacy logic.
 */
export function checkAppointmentOverlap(
  newAppt: { time: string; durationMinutes: number; hallId?: string },
  existingAppts: Array<{ time: string; durationMinutes: number; hallId?: string }>
): { blocked: boolean; abnormal: boolean; misaligned: boolean } {
  const start = timeToMinutes(newAppt.time)
  const end = start + (newAppt.durationMinutes ?? 0)

  let blocked = false
  let abnormal = false
  let misaligned = false

  // Check each existing appointment for overlap
  existingAppts.forEach((existing) => {
    const es = timeToMinutes(existing.time)
    const ee = es + (existing.durationMinutes ?? 0)

    // Overlap detection
    if (timeRangesOverlap(start, end, es, ee)) {
      blocked = true

      // Abnormal: check if outside shift hours
      const newShift = getShiftNumber(newAppt.time.startsWith('') ? 8 : parseInt(newAppt.time.split(':')[0]))
      const existingShift = getShiftNumber(parseInt(existing.time.split(':')[0]))
      if (newShift !== existingShift) {
        abnormal = true
      }

      // Misaligned: check if duration is not a multiple of slot/step
      const step = 15 // default grid step
      const durMultiple = (newAppt.durationMinutes ?? 0) % step === 0
      const existingMultiple = existing.durationMinutes % step === 0
      if (!durMultiple || !existingMultiple) {
        misaligned = true
      }
    }
  })

  return { blocked, abnormal, misaligned }
}

/** Render a timeslot cell class based on its state.
 *  Returns CSS class name string.
 */
export function timeslotCellClass(
  isBooked: boolean,
  isOutOfRange: boolean,
  isAbnormal: boolean,
  isMisaligned: boolean
): string {
  const base = 'rounded-md px-2 py-1 text-[8px]'
  if (isBooked) return `${base} bg-red-100`
  if (isOutOfRange) return `${base} bg-gray-100 opacity-50`
  if (isAbnormal) return `${base} bg-yellow-100`
  if (isMisaligned) return `${base} bg-purple-100`
  return base
}

/** Format the deposit badge class based on payment status.
 *  Matches legacy logic: getDepositClass(appt)
 *  !requiredGetDeposit || paidPrice > 0 -> ok (green), else warning (yellow)
 */
export function depositBadgeClass(
  requiredGetDeposit: boolean,
  paidPrice: number | null | undefined
): 'bg-green-100' | 'bg-yellow-100' | 'bg-gray-100' {
  if (!requiredGetDeposit) return 'bg-green-100'
  if (paidPrice && paidPrice > 0) return 'bg-green-100'
  return 'bg-yellow-100'
}

/** Calculate total work minutes in a day given booked appointments. */
export function totalWorkMinutes(appts: Array<{ time: string; durationMinutes: number }>): number {
  return appts.reduce((sum, appt) => sum + (appt.durationMinutes ?? 0), 0)
}

/** Calculate booked minutes within a specific time range [rangeStart, rangeEnd). */
export function bookedMinutesInRange(
  appts: Array<{ time: string; durationMinutes: number }>,
  rangeStart: number,
  rangeEnd: number
): number {
  return appts.reduce((sum, appt) => {
    const apptStart = timeToMinutes(appt.time)
    const apptEnd = apptStart + (appt.durationMinutes ?? 0)
    // Overlap with range
    const overlapStart = Math.max(apptStart, rangeStart)
    const overlapEnd = Math.min(apptEnd, rangeEnd)
    if (overlapStart < overlapEnd) {
      return sum + (overlapEnd - overlapStart)
    }
    return sum
  }, 0)
}

/** Format a Persian date + time for display in appointment cards.
 *  Example: "۱۴۰۵/04/15 ۱۴:۳۰"
 */
export function appointmentDateTimeString(date: Date, timeStr: string): string {
  const shamsi = toShamsiString(date)
  return `${shamsi} ${timeStr}`
}

/** Parse the "HH:mm" time from various formats consistently. */
export function parseTimeInput(timeStr: string): { hour: number; minute: number } | null {
  const match = timeStr.match(/^(\d{1,2}):(\d{1,2})$/)
  if (!match) return null
  const h = parseInt(match[1], 10)
  const m = parseInt(match[2], 10)
  if (h < 0 || h > 23 || m < 0 || m > 59) return null
  return { hour: h, minute: m }
}