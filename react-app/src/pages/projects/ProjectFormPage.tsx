import React, { useState, useEffect, useRef, useParams } from 'react'
import { useQueryClient, useMutation } from '@tanstack/react-query'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAuth } from '@/stores/auth'
import { useStore } from '@/stores/schedule'
import { axios } from '@/services/apiClient'
import { z, useForm } from 'zod'
import { useDispatch } from 'react-redux' // placeholder if needed

import {
  LocationTabs,
  ShiftChips,
  DaysPanel,
  TimeslotGrid,
  AppointmentCard,
  AppointmentContextMenu,
  StatsBar,
  WorkHoursModal,
  HolidaysModal,
  GotoDatePopover,
} from '@/components/scheduling'
import {
  PersianDatePicker,
  SearchableSelect,
} from '@/components/ui'
import { toShamsiString, parseShamsi, formatDurationMinutes } from '@/lib/persianDate'
import {
  timeToMinutes,
  minutesToTime,
  generateTimeGrid,
  generateBlockedMinutes,
  isSlotFree,
  buildApptByTimeMap,
  checkAppointmentOverlap,
  totalWorkMinutes,
  bookedMinutesInRange,
  depositBadgeClass,
} from '@/lib/time'
import { buildApptByTimeMap as buildLegacyApptMap } from '@/lib/schedule'

interface ProjectFormState {
  familyId: string | null
  projectTypeIds: string[] // comma-separated from query string, may be multi-select
  selectedDates: string[] // array of "YYYY/MM/DD" Jalali strings
  selectedTimes: string[] // array of "HH:mm"
  selectedLocations: string[]
  selectedHalls: string[]
  teamMembers: Array<{ role: string; name: string; fee: number }>
  photoInfo: { designer: string; count: number; folder: string }
  videoInfo: { editor: string; count: number; durations: string }
  albumInfo: { designer: string; size: string; type: string; pageCounts: string }
  equipmentInfo: string // comma-separated
  smsLogs: Array<{ content: string; timestamp: string }>
  invoices: Array<{ id: string; amount: number; paid: number }>
  selectedProjectTypeId: string | null // single pre-fill from query string
}

const formSchema = z.object({
  familyId: z.string().optional(),
  projectTypeIds: z.array(z.string()).optional(),
  dates: z.array(z.string().regex(/^\d{4}\/\d{2}\/\d{2}$/)),
  times: z.array(z.string().regex(/^\d{2}:\d{2}$/)),
  locations: z.array(z.string()).optional(),
  halls: z.array(z.string()).optional(),
  team: z.array(
    z.object({ role: z.string(), name: z.string(), fee: z.number().optional() })
  ),
  photos: z.object({ designer: z.string(), count: z.number(), folder: z.string() }).optional(),
  videos: z.object({ editor: z.string(), count: z.number(), durations: z.string() }).optional(),
  album: z.object({ designer: z.string(), size: z.string(), type: z.string(), pageCounts: z.string() }).optional(),
  equipment: z.string().optional(),
})

export function ProjectFormPage() {
  const navigate = useNavigate()
  const { id: projectId } = useParams<{ id: string }>()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const { currentWeekOffset, setCurrentWeekOffset, currentWeekDates } = useStore()

  // Extract query string prefill values
  const sp = useSearchParams()
  const prefillDate = sp.get('date') || null
  const prefillTime = sp.get('time') || null
  const prefillFamilyId = sp.get('familyId') || null
  const prefillProjectTypeId = sp.get('projectTypeId') || null
  const prefillScheduleId = sp.get('scheduleId') || null

  // State initialization
  const [formState, setFormState] = useState<ProjectFormState>({
    familyId: prefillFamilyId || null,
    projectTypeIds: [],
    selectedDates: prefillDate ? [prefillDate] : [],
    selectedTimes: prefillTime ? [prefillTime] : [],
    selectedLocations: [],
    selectedHalls: [],
    teamMembers: [],
    photoInfo: { designer: '', count: 0, folder: '' },
    videoInfo: { editor: '', count: 0, durations: '' },
    albumInfo: { designer: '', size: '', type: '', pageCounts: '' },
    equipmentInfo: '',
    smsLogs: [],
    invoices: [],
  })

  // Fetch basic data on mount
  useEffect(() => {
    // Fetch locations, project types, etc. in parallel
    ;(async () => {
      try {
        const [locResp, ptypeResp] = await Promise.all([
          axios.get('/api/BasicData/Locations'),
          axios.get('/api/BasicData/ProjectTypes'),
        ])
        // Store in form state or local storage
        // setFormState(prev => ({ ...prev, locations: locResp.data }))
      } catch (e) {
        console.error('Failed to fetch basic data', e)
      }
    })()

    // If editing existing project, fetch its data
    if (projectId) {
      // TODO: fetch project detail from API
    }
  }, [projectId, queryClient])

  // Handle adding a new time card (date + time)
  const handleAddTimeCard = () => {
    // If we have a prefill date/time, consume it once
    // Legacy behavior: prefillDate/prefillTime are one-shot
    // React: useRef consumed flag
    const consumed = useRef(false)

    if (!consumed.current && formState.selectedDates.length < 30) {
      if (prefillDate && prefillTime) {
        consumed.current = true
        setFormState(prev => ({
          ...prev,
          selectedDates: [...prev.selectedDates, prefillDate],
          selectedTimes: [...prev.selectedTimes, prefillTime],
        }))
      } else {
        // Add empty slot for user to fill
        setFormState(prev => ({
          ...prev,
          selectedDates: [...prev.selectedDates, ''],
          selectedTimes: [...prev.selectedTimes, ''],
        }))
      }
    }
  }

  // Handle removing a time card
  const handleRemoveTimeCard = (index: number) => {
    setFormState(prev => ({
      ...prev,
      selectedDates: prev.selectedDates.filter((_, i) => i !== index),
      selectedTimes: prev.selectedTimes.filter((_, i) => i !== index),
    }))
  }

  // Build project times array for API payload
  const projectTimes = formState.selectedDates.map((date, i) => ({
    date, // Jalali string "YYYY/MM/DD"
    time: formState.selectedTimes[i] || '08:00',
    location: formState.selectedLocations[i] || '',
    hall: formState.selectedHalls[i] || '',
    rentalCost: 0, // calculated later
  }))

  // Build payload for save
  const buildPayload = () => {
    return {
      familyId: formState.familyId,
      projectTypeIds: formState.projectTypeIds,
      projectTimes,
      teamMembers: formState.teamMembers,
      photoInfo: formState.photoInfo,
      videoInfo: formState.videoInfo,
      albumInfo: formState.albumInfo,
      equipmentInfo: formState.equipmentInfo,
      smsLogs: formState.smsLogs,
      invoices: formState.invoices,
    }
  }

  // Save mutation
  const { mutate, isPending, error } = useMutation({
    mutationKey: ['create-project', formState],
    mutationFn: async (payload: any) => {
      // TODO: POST /api/Project/Create or /api/Project/Update
      // const resp = await axios.post('/api/Project/Create', payload)
      // return resp.data
      return { success: true, id: 'new-id' }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['projects'])
      // navigate to list or detail view
      navigate('/projects')
    },
  })

  // Handle form submit
  const onSubmit = () => {
    mutate(buildPayload())
  }

  return (
    <div className="min-h-screen bg-background rtl:background-[--_r_to_left:reset]">
      <h1 className="p-4 text-2xl font-bold text-foreground">
       {projectId ? 'ویرایش پروژه' : 'ثبت پروژه جدید'}
      </h1>

      <div className="p-6 space-y-4">
        {/* Family selector */}
        <div>
          <label className="block text-sm text-muted-foreground mb-2">
           가족 (Family)
          </label>
          <SearchableSelect
            options={[] as any[]} // TODO: fetch from API
            value={formState.familyId as any}
            onChange={(v) => setFormState(prev => ({ ...prev, familyId: v?.id || null }))}
            label='خانواده'
            placeholder='جستجو برای خانواده...'
          />
        </div>

        {/* Project type select */}
        <div>
          <label className="block text-sm text-muted-foreground mb-2">
           نوع پروژه
          </label>
          <SearchableSelect
            options={[] as any[]}
            value={formState.selectedProjectTypeId as any}
            onChange={(v) => setFormState(prev => ({ ...prev, selectedProjectTypeId: v?.id || null }))}
            label='نوع پروژه'
            placeholder='انتخاب نوع پروژه'
          />
        </div>

        {/* Time cards grid */}
        <div>
          <label className="block text-sm text-muted-foreground mb-2">
           وقت‌بندی جلسات
          </label>

          <button
            onClick={handleAddTimeCard}
            className="mb-2 px-3 py-1 bg-accent text-accent-foreground rounded hover:bg-accent/90"
            aria-add="افزودن کارت زمان"
          >
            + افزودن کارت زمان
          </button>

          {formState.selectedDates.map((date, i) => (
            <div
              key={i}
              className="border rounded p-3 mb-2 rtl:text-right"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm">
                 {date || 'تاریخ'} {formState.selectedTimes[i] || 'زمان'}
                </span>
                <button
                  onClick={() => handleRemoveTimeCard(i)}
                  className="text-red-600 hover:underline"
                  aria-remove="حذف کارت زمان"
                >
                  ✕
                </button>
              </div>

              <div className="flex gap-2">
                <SearchableSelect
                  options={[] as any[]}
                  placeholder='محله'
                  />
                <SearchableSelect
                  options={[] as any[]}
                  placeholder='حول'
                  />
              </div>
            </div>
          ))}

          {formState.selectedDates.length === 0 && (
            <p className="text-xs text-muted-foreground mt-1">
             هیچ جلسه‌ای اضافه نشده. روی '+ افزودن کارت زمان' کلیک کنید.
            </p>
          )}
        </div>

        {/* Financials summary */}
        <div>
          <button
            onClick={() => window.location.href = '/invoices/new'}
            className="text-primary hover:underline"
          >
            ساخت فاکتورها
          </button>
          <span className="text-sm text-muted-foreground">
            کل زمان: {formatDurationMinutes(totalWorkMinutes(projectTimes))}
           </span>
        </div>

        {/* Save button */}
        <button
          onClick={onSubmit}
          disabled={isPending}
          className={`px-6 py-2 rounded ${isPending ? 'opacity-50 cursor-not-allowed' : 'bg-accent text-accent-foreground'}`}
        >
         {isPending ? 'در حال ذخیره...' : 'ذخیره پروژه'}
        </button>

        {error && <p className="mt-2 text-red-600">{error.message}</p>}
      </div>
    </div>
  )
}