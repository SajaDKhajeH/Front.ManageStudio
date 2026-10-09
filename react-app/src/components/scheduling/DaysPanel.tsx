import React from 'react'

export function DaysPanel({ dates }: { dates: Date[] }) {
  return (
    <div className="grid grid-cols-7 border-b border-border/50">
      {dates.map((date) => (
        <div
          key={date.toISOString()}
          className={`
            border-r border-border/50 p-2 text-center text-xs ${date.toString() === new Date().toString() ? 'font-bold' : ''}
          `}
        >
          {date.toLocaleDateString('fa-IR', { weekday: 'short' })}
        </div>
      ))}
    </div>
  )
}