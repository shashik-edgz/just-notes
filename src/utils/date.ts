import { format, isWeekend, startOfDay, endOfDay } from 'date-fns'

export function isWorkday(date: Date): boolean {
  return !isWeekend(date)
}

export function getTodayDateString(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function formatNoteDate(date: string): string {
  return format(new Date(date), 'EEEE, MMMM do, yyyy')
}

export function getWorkdaysInRange(start: Date, end: Date): Date[] {
  const days: Date[] = []
  let current = startOfDay(start)
  const endDate = endOfDay(end)

  while (current <= endDate) {
    if (isWorkday(current)) {
      days.push(new Date(current))
    }
    current.setDate(current.getDate() + 1)
  }

  return days
}