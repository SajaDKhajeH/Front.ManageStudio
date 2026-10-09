import React, { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useStore } from '@/stores/schedule'
import { axios } from '@/services/apiClient'
import {
  timeToMinutes,
  generateTimeGrid,
  buildBlockedMinutes,
  getShiftNumber,
  shiftTimes,
  apptsAtTime,
  buildApptByTimeMap,
} from '@/lib/time'

interface HallSlot {
  time: string // "HH:mm"
  isBooked: boolean
  isOutOfRange: boolean
  hallId: string
  clientName?: string
  projectId?: string
}

interface HallCalendarProps {
  hallId: string
  defaultProjectTypeId?: string
  onAppointmentClick?: (slot: HallSlot) => void
}

export function HallCalendar({ hallId, onAppointmentClick }: HallCalendarProps) {
  const { currentWeekOffset, setCurrentWeekOffset } = useStore()
  const weekDates = useStore(state => state.currentWeekDates) || []

  // Fetch schedules for this hall
  const { data: schedules = [], isLoading } = useQuery({
    queryKey: ['hall-schedules', hallId, currentWeekOffset],
    queryFn: async () => {
      const resp = await axios.get('/api/Schedule/SchedulesOfProject', {
        params: { hallId, dateRange: `${currentWeekOffset}` }
      })
      return resp.data || []
    },
    staleTime: 60000
  })

  // Build time grid
  const timeGrid = useMemo(() => generateTimeGrid(), [])

  // Build blocked minutes from schedules
  const blockedMinutes = useMemo(() =>
    schedules.length > 0 ? buildBlockedMinutes(schedules) : new Set<number>(), [schedules])

  // Build apptByTime map
  const apptByTime = useMemo(() =>
    schedules.length > 0 ? buildApptByTimeMap(schedules) : new Map(), [schedules])

  // Handle appointment click
  const handleAppointmentClick = (appt: any) => {
    onAppointmentClick && onAppointmentClick({
      time: appt.time,
      hallId,
      clientName: appt.clientName,
      projectId: appt.projectId,
      isBooked: true,
      isOutOfRange: false
    })
  }

  if (isLoading) return <div>در حال بارگذاری تقویم سالن...</div>

  return (
    <div className="rounded-lg border-border/50 bg-[--_r_surface:var(--background)]">
      <div className="p-3 border-b border-border/30">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-medium text-foreground">
           سالن {hallId || 'انتخاب نشده'}
          </span>
          <button
            onClick={() => setCurrentWeekOffset(cw => cw - 1)}
            className="p-1 rounded hover:bg-muted/20"
            aria-label="Previous week"
          >
            ←
          </button>
          <span className="text-[10px] font-medium">
           {weekDates.length > 0 ? weekDates[0].toLocaleDateString('fa-IR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'هفته'}
          </span>
          <button
            onClick={() => setCurrentWeekOffset(cw => cw + 1)}
            className="p-1 rounded hover:bg-muted/20"
            aria-label="Next week"
          >
            →
          </button>
        </div>
      </div>

      {/* Shift Chips */}
      <div className="p-2 border-b border-border/10">
        {[1, 2].map(shiftNum => {
          const { start, end } = shiftTimes(shiftNum as 1 | 2)
          const isShift2 = shiftNum === 2
          
          return (
            <div
              key={shiftNum}
              className={`
                inline-flex items-center gap-1 rounded-full bg-sidebar/50 px-3 py-1 text-xs 
                ${isShift2 ? 'border-t-2 border-accent' : ''}
              `}
            >
              {isShift2 ? 'Change-shift-2' : 'Change-shift-1'}
            </div>
          )
        })}
      </div>

      {/* Timeslot Grid */}
      <div className="p-2 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-background border-b border-border/50">
              <th className="p-1 text-[8px] text-right text-muted-foreground">
               Time
              </th>
              {[...Array(7)].map((_, dayIdx) => (
                <th key={dayIdx} className="p-1 text-[8px] text-center text-muted-foreground">
                 {weekDates[dayIdx]?.toLocaleDateString('fa-IR', { weekday: 'short' }) || ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeGrid.map((time, timeIdx) => {
              const timeMin = timeToMinutes(time)
              const isOutOfRange = timeMin < timeToMinutes('08:00') || timeMin > timeToMinutes('20:00')
              const isBlocked = blockedMinutes.has(timeMin)

              return (
                <tr key={timeIdx} className={`
                  ${isOutOfRange ? 'bg-gray-100 opacity-40' : ''}
                  border-b border-border/10
                `}>
                  <td className="p-1 text-[8px] text-right">
                   {time}
                  </td>
                  {[...Array(7)].map((_, dayIdx) => {
                    const appts = apptsAtTime(apptByTime, time, hallId)
                    const apptAtThisTime = appts.find(a => a.time === time) || undefined
                    
                    return (
                      <td
                        key={dayIdx}
                        className={`
                          p-1 rounded text-[7px] 
                          ${isOutOfRange ? 'bg-gray-100 opacity-40 select-none' : ''}
                          ${isBlocked && !isOutOfRange ? 'bg-red-100' : ''}
                          ${!isBlocked && !isOutOfRange ? 'bg-green-50 cursor-pointer' : ''}
                          cursor-pointer ${onAppointmentClick ? 'hover:underline' : ''}
                        `}
                        onClick={() => apptAtThisTime && handleAppointmentClick(apptAtThisTime)}
                      >
                       {apptAtThisTime ? (
                        <div className="text-[6px] line-clamp-1">
                         {apptAtThisTime.clientName || '--'}
                        </div>
                       ) : ''}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}