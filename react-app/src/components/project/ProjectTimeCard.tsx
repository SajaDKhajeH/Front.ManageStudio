import React from 'react'
import { useStore } from '@/stores/schedule'

interface ProjectTimeCardProps {
  index: number
  date: string
  time: string
  location: string
  hall: string
  rentalCost: number
  onRemove: () => void
  onLocationChange: (newLocation: string) => void
  onHallChange: (newHall: string) => void
  onCostChange: (newCost: number) => void
}

export function ProjectTimeCard({
  index,
  date,
  time,
  location,
  hall,
  rentalCost,
  onRemove,
  onLocationChange,
  onHallChange,
  onCostChange,
}: ProjectTimeCardProps) {
  const [showDetails, setShowDetails] = React.useState(false)

  return (
    <div
      key={index}
      className={`
        border rounded p-3 mb-2 rtl:text-right bg-[--_r_surface:var(--background)]
        ${showDetails ? 'hover:bg-accent/10' : ''}
      `}
    >
      <div className="flex items-baseline justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">
           جلسه {index + 1}
          </span>
          <button
            onClick={() => setShowDetails(prev => !prev)}
            className="p-1 rounded hover:bg-muted/20 cursor-pointer text-[10px]"
            aria-details="نمایش جزئیات"
          >
            ▼
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground">
           {date}
          </span>
          <span className="text-[10px] text-muted-foreground">
           {time}
          </span>
        </div>
      </div>

      {showDetails && (
        <div className="mt-2 pt-2 border-t border-border/10">
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-[10px] text-muted-foreground mb-1">
               محله
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => onLocationChange(e.target.value)}
                className="w-full px-2 py-1 rounded border border-border/30 text-[10px]"
                dir="ltr"
              />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] text-muted-foreground mb-1">
               Rond
              </label>
              <input
                type="text"
                value={hall}
                onChange={(e) => onHallChange(e.target.value)}
                className="w-full px-2 py-1 rounded border border-border/30 text-[10px]"
                dir="ltr"
              />
            </div>
          </div>

          <div className="flex gap-2 mt-2">
            <div className="flex-1">
              <label className="block text-[10px] text-muted-foreground mb-1">
               Cost
              </label>
              <input
                type="number"
                value={rentalCost}
                onChange={(e) => onCostChange(parseInt(e.target.value) || 0)}
                className="w-full px-2 py-1 rounded border border-border/30 text-[10px]"
                step="100000"
                min="0"
                dir="ltr"
              />
            </div>
            <button
              onClick={onRemove}
              className="px-2 py-1 text-red-600 text-[10px] rounded hover:bg-red-100"
              aria-remove="حذف جلسه"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setShowDetails(!showDetails)}
        className="mt-1 text-xs text-accent hover:underline underline-offset-2"
        aria-toggle="نمایش/کاهش جزئیات"
      >
        {showDetails ? 'پنهان کردن جزئیات' : 'مشاهده جزئیات'}
      </button>
    </div>
  )
}