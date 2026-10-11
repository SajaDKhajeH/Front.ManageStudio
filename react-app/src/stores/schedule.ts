import create from 'zustand'

export interface ScheduleState {
  currentWeekOffset: number
  setCurrentWeekOffset: (offset: number) => void
  currentWeekDates: Date[]
  setCurrentWeekDates: (dates: Date[]) => void
  daySchedules: Map<string, any>
  setDaySchedules: (schedules: Map<string, any>) => void
  hallData: any[]
  setHallData: (data: any[]) => void
  locationsData: any[]
  setLocationsData: (data: any[]) => void
}

export const useScheduleStore = create<ScheduleState>((set) => ({
  currentWeekOffset: 0,
  setCurrentWeekOffset: (offset: number) => set({ currentWeekOffset: offset }),
  currentWeekDates: [],
  setCurrentWeekDates: (dates: Date[]) => set({ currentWeekDates: dates }),
  daySchedules: new Map(),
  setDaySchedules: (schedules: Map<string, any>) => set({ daySchedules: schedules }),
  hallData: [],
  setHallData: (data: any[]) => set({ hallData: data }),
  locationsData: [],
  setLocationsData: (data: any[]) => set({ locationsData: data }),
}))

export { useScheduleStore as useStore }
export default useScheduleStore