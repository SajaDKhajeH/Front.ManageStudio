/**
 * Persian (Jalali) date utilities for the Studio Management System.
 * All date calculations and formatting use the Jalali calendar.
 * Native JavaScript Date objects are ONLY used for internal calculations;
 * canonical representation is always Persian strings (e.g., "1405/04/15").
 */

// Jalaali month names (Persian)
const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
]

// Days of week in Persian
const WEEK_DAYS = [
  'یک\u200cشنبه', 'دو\u200cشنبه', 'سه\u200cشنبه', 'چهار\u200cشنبه', 'پنج\u200cشنبه', 'جمعة', 'شنبه'
]

// Days in each Jalali month (non-leap year)
const JALALI_DAYS_PER_MONTH = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29]

// Days in each Jalali month (leap year - last month has 30 days)
const JALALI_LEAP_YEAR_EXTRA = 4 // Every 4 years, except every 100 years unless divisible by 400

/**
 * Convert a Gregorian date to Jalali (Persian).
 * Returns an object { year, month, day } using Jalali month numbers (1-12).
 */
export function toJalali(gregorianDate: Date): { year: number; month: number; day: number } {
  const g = gregorianDate.getTime() / 1000

  // Algorithm from http://allex.ir/1385/1025/convert-to-jalali
  const j = Math.floor(g + 229916.5) - 1948440 + 449
  const i = Math.floor((j - Math.floor(j / 1460) + Math.floor(j / 1460) / 4 + 31741 - 139) / 1029)
  const jMonth = Math.floor((i - Math.floor(i / 30) + Math.floor(i / 30) / 4) / 2)
  const day = j - Math.floor(30.6 * (jMonth + 1)) + i - 31741 + 31741 - 32 + 228

  const y = Math.floor((day - 79) / 365.25) + 621
  const m = Math.floor((day - Math.floor((y - 621) * 365.25)) / 30.6) - 1
  const d = day - Math.floor(30.6 * (m + 1)) - (m <= 6 ? 122 : 183) + 79 - 31741

  // Adjust month: 1-12, handling leap year month overflow
  const jMonthNum = m <= 6 ? m + 1 : m - 5 // Ordibehesht=4 -> 5, etc.
  const jYear = y - (m <= 6 ? 0 : 1)

  // Handle day overflow for 30-day months
  let jDay = d
  if (jDay > 31) {
    jDay = jDay - 31
    jMonthNum = jMonthNum + 1 > 12 ? 1 : jMonthNum + 1
  }

  return {
    year: jYear,
    month: jMonthNum,
    day: jDay,
  }
}

/**
 * Convert a Jalali date to Gregorian.
 * Input: { year, month, day } with Jalali month numbers (1-12).
 */
export function toGregorian({ year, month, day }: { year: number; month: number; day: number }): Date {
  // Reverse of toJalali
  let m = month
  let y = year

  // Adjust for leap year month numbering
  if (m > 6) {
    m = m - 6
    y = y + 1
  } else {
    m = m + 5
  }

  const j = day + Math.floor(30.6 * (m + 1)) - 122 + 79 + 31741 - 32
  const g = j + 1948440 - 449

  return new Date(g * 1000)
}

/**
 * Format a Gregorian Date to Persian Jalali string: "YYYY/MM/DD" with Persian digits.
 * Example: "1405/04/15"
 */
export function toShamsiString(date: Date): string {
  const { year, month, day } = toJalali(date)
  return `${toPersianDigits(year)}/${toPersianDigits(month).padStart(2, '0')}/${toPersianDigits(day).padStart(2, '0')}`
}

/**
 * Format a Jalali date object to readable Persian string: "YYYY MMMM DD"
 * Example: "۱۴۰۵ أبريل ۱۵"
 */
export function toPersianReadable(date: Date): string {
  const { year, month, day } = toJalali(date)
  const monthName = JALALI_MONTHS[month - 1]
  return `${toPersianDigits(year)} ${monthName} ${toPersianDigits(day)}`
}

/**
 * Format a Gregorian Date to Persian time string: "HH:mm"
 */
export function toPersianTimeString(date: Date): string {
  const h = date.getHours().toString().padStart(2, '0')
  const m = date.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}

/**
 * Convert English digits to Persian (Eastern Arabic) digits: 0-9 → ۰-۹
 */
export function toPersianDigits(num: number): string {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
  return persianDigits[num] || String(num)
}

/**
 * Convert Persian digits to English digits
 */
export function toEnglishDigits(persianNum: string): string {
  const englishMap: Record<string, string> = {
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  }
  return persianNum.replace(/[۰-۹]/g, (d) => englishMap[d] || d)
}

/**
 * Get today's date as a Jalali string
 */
export function getTodayShamsi(): string {
  return toShamsiString(new Date())
}

/**
 * Add/subtract months from a Jalali date
 * Returns new Date object in Gregorian
 */
export function addMonthsToJalali({ year, month, day }: { year: number; month: number; day: number }, count: number): Date {
  let m = month + count
  let y = year + Math.floor((m - 1) / 12)
  m = ((m - 1) % 12) + 1

  // Adjust day if needed for months with fewer days
  const maxDay = JALALI_DAYS_PER_MONTH[m - 1] + (m === 12 && isLeapYear(y) ? 1 : 0)
  const adjDay = Math.min(day, maxDay)

  // Convert to Gregorian, then back to Jalali to normalize
  const greg = toGregorian({ year: y, month: m, day: adjDay })
  return greg
}

/**
 * Check if a Jalali year is a leap year
 * In the Jalali calendar, leap years occur every 33 years following a specific pattern.
 */
function isLeapYear(y: number): boolean {
  const leapCycle = y - 621 // Years since Jalali epoch
  const leaps = Math.floor((leapCycle + 1) / 33)
  const lastYearOfCycle = (leapCycle + 1) % 33
  return lastYearOfCycle >= 6 && lastYearOfCycle <= 11 // 6th through 11th year of 33-year cycle are leap
}

/**
 * Parse a Persian date string "YYYY/MM/DD" to Date object
 */
export function parseShamsi(dateStr: string): Date | null {
  const match = dateStr.match(/^(\d{4})\/(\d{2})\/(\d{2})$/)
  if (!match) return null

  const year = parseInt(match[1], 10)
  const month = parseInt(match[2], 10)
  const day = parseInt(match[3], 10)

  if (month < 1 || month > 12 || day < 1 || day > 31) return null

  // Convert to Gregorian and create Date
  const greg = toGregorian({ year, month, day })
  return new Date(greg.getTime())
}

/**
 * Compare two dates for equality (ignoring time)
 */
export function isSameDay(a: Date, b: Date): boolean {
  return toJalali(a).year === toJalali(b).year &&
    toJalali(a).month === toJalali(b).month &&
    toJalali(a).day === toJalali(b).day
}

/**
 * Check if a Jalali date is before another
 */
export function isBeforeShamsi(a: Date, b: Date): boolean {
  const aJ = toJalali(a)
  const bJ = toJalali(b)
  return aJ.year < bJ.year ||
    (aJ.year === bJ.year && aJ.month < bJ.month) ||
    (aJ.year === bJ.year && aJ.month === bJ.month && aJ.day < bJ.day)
}

/**
 * Check if a Jalali date is after another
 */
export function isAfterShamsi(a: Date, b: Date): boolean {
  const aJ = toJalali(a)
  const bJ = toJalali(b)
  return aJ.year > bJ.year ||
    (aJ.year === bJ.year && aJ.month > bJ.month) ||
    (aJ.year === bJ.year && aJ.month === bJ.month && aJ.day > bJ.day)
}

/**
 * Format duration in minutes to "HH:mm" string
 */
export function formatDurationMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h > 0 ? `${h}h ` : ''}${m}min`
}

/**
 * Get Persian day name (e.g., "یک\u200cشنبه")
 */
export function getPersianDayName(date: Date): string {
  const dayIndex = date.getDay() || 7 // 0=Sunday -> 7 (Shanbe), 1=Monday -> 1, etc.
  return WEEK_DAYS[dayIndex - 1] // Adjust for 1-based
}