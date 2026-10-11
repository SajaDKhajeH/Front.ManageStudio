import React, { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useStore } from '@/stores/schedule'
import { useQueryClient } from '@tanstack/react-query'
import {
  LocationTabs,
  DaysPanel,
  TimeslotGrid,
  StatsBar,
  WorkHoursModal,
  HolidaysModal,
  GotoDatePopover,
} from '@/components/scheduling'
import { axios } from '@/services/apiClient'

export function ScheduleBoardPage() {
  const queryClient = useQueryClient()
  const { currentWeekOffset, setCurrentWeekOffset, locationsData, setLocationsData } = useStore()
  
  // Get currentWeekDates from store
  const weekDates = useStore(state => state.currentWeekDates) || []

  // Fetch locations data
  const { data: locations, isLoading } = useQuery(['basic', 'locations'], () =>
    axios.get('/api/BasicData/Locations')
  )

  // Fetch week dates based on offset
  useEffect(() => {
    if (weekDates.length === 0) {
      const dates = getWeekDatesFromOffset(currentWeekOffset)
      // In a real app, we would update the store here
    }
  }, [currentWeekOffset])

  // Fetch day schedules
  useEffect(() => {
    if (weekDates.length === 0) return
    const promises = weekDates.map(date =>
      axios.get(`/api/Schedule/SchedulesOfProject?date=${date.toISOString()}`)
    )
    Promise.all(promises).then((resps) => {
      const schedules = resps.flatMap(r => r.data)
      const daySchedules = new Map<string, any>()
      weekDates.forEach((date, i) => {
        daySchedules.set(date.toISOString(), schedules[i] || [])
      })
      queryClient.setQueryData(['day-schedules'], daySchedules)
    })
  }, [weekDates])

  return (
    <div className="min-h-screen bg-background rtl:background-[--_r_to_left:reset]">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left: Schedule Board */}
        <div className="lg:col-span-2 space-y-6">
          <LocationTabs locations={locationsData} />
          <DaysPanel dates={weekDates} />
          <TimeslotGrid
            dates={weekDates}
            hallData={locationsData}
            onAppointmentClick={undefined}
          />
          <StatsBar />
          <WorkHoursModal />
          <HolidaysModal />
          <GotoDatePopover />
        </div>

        {/* Right: Filters & Stats */}
        <div className="space-y-6">
          {/* HallTabs and filters */}
        </div>
      </div>
    </div>
  )
}

function getWeekDatesFromOffset(offset: number): Date[] {
  const now = new Date()
  const day = now.getDay() || 7 // Monday = 1, Sunday = 7
  const diff = now.getDate() - day + (offset * 7)
  const start = new Date(now.setDate(diff))
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  
  const dates = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    dates.push(d)
  }
  return dates
}