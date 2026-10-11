import React from 'react'

interface ShiftChipProps {
  shiftNumber: 1 | 2
  startTime: string // HH:mm
  endTime: string // HH:mm
  staffNames: string[]
}

export function ShiftChip({ shiftNumber, startTime, endTime, staffNames }: ShiftChipProps) {
  const isSecondShift = shiftNumber === 2

  return (
    <div className={`
      inline-flex items-center gap-2 rounded-full bg-sidebar/50 px-3 py-1 text-xs 
      ${isSecondShift ? 'border-t-2 border-accent' : ''}
    `}>
      <span className="font-medium">
       _shift {shiftNumber}
      </span>
      <span className="text-muted-foreground text-xs">
        {startTime} - {endTime}
      </span>
      {staffNames.map((name, i) => (
        <span key={i} className="ml-1 text-[2px] opacity-50">
          {name.split('')[0]}
        </span>
      ))}
    </div>
  )
}