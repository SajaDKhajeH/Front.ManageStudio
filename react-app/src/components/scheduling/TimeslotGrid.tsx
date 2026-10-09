import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { useStore } from '@/stores/schedule'
import { axios } from '@/services/apiClient'

interface TimeslotRow {
  time: string // HH:mm
  isBlocked: boolean
  isOutOfRange: boolean
}

export function TimeslotGrid({ dates, hallData, onAppointmentClick }: {
  dates: Date[]
  hallData: any[]
  onAppointmentClick?: (appt: any) => void
}) {
  const { currentWeekOffset } = useStore()

  // Generate time points (grid rows) - backend logic ported
  const timePoints = useTimePoints(currentWeekOffset)

  // Fetch day schedules from API
  const { data: daySchedules = [] } = useQuery(
    ['day-schedules', currentWeekOffset],
    async () => {
      // Fetch schedules for each day
      const promises = dates.map(date =>
        axios.get(`/api/Schedule/SchedulesOfProject?date=${date.toISOString()}`)
      )
      const results = await Promise.all(promises)
      return results.flatMap(r => r.data || [])
    },
    { staleTime: 30000 }
  )

  // Build rows based on time points
  const rows = timePoints.map((time, i) => (
    <div
      key={i}
      className={`
        border-b border-border/50 flex items-center gap-2 py-1 text-[10px] 
        ${timePoints[i] < '08:00' || timePoints[i] > '20:00' ? 'opacity-30' : ''}
      `}
    >
      <span className="w-14 text-right mr-2">
       {time}
      </span>
      {daySchedules.map((appt: any, j) => {
        const apptTime = appt.time?.substring(0, 5) || ''
        const isMatch = apptTime === time
        const isBlocked = appt.isBlocked ?? false
        const isOutOfRange = appt.isOutOfRange ?? false
        
        if (isMatch) {
          return (
            <div
              key={j}
              className={`
                flex-1 rounded-md px-2 py-1 text-[8px] 
                ${isBlocked ? 'bg-red-100' : ''}
                ${isOutOfRange ? 'bg-gray-100 opacity-50' : ''}
                cursor-pointer ${onAppointmentClick ? 'hover:underline' : ''}
              `}
              onClick={() => onAppointmentClick && onAppointmentClick(appt)}
            >
              {appt.clientName || '--'}
              {appt.projectId ? ` (P#${appt.projectId})` : ''}
            </div>
          )
        }
        return null
      })}
    </div>
  ))

  return (
    <div className="space-y-1">
      {rows}
    </div>
  )
}

function useTimePoints(offset: number): string[] {
  // Generate time grid from 08:00 to 20:00 with 5-minute or 15-minute steps
  // This mirrors the backend shift/slot logic
  const steps: string[] = []
  const startMinutes = 8 * 60 // 08:00
  const endMinutes = 20 * 60 // 20:00
  const step = 15 // 15-minute steps
  
  for (let m = startMinutes; m <= endMinutes; m += step) {
    const h = Math.floor(m / 60)
    const min = m % 60
    const time = `${h.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`
    steps.push(time)
  }
  return steps
}