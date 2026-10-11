import React, { useState, useEffect } from 'react'

interface PersianDatePickerProps {
  value: Date | string | null
  onChange: (date: Date | string | null) => void
  label?: string
  disabled?: boolean
}

export function PersianDatePicker({ value, onChange, label, disabled }: PersianDatePickerProps) {
  const [displayDate, setDisplayDate] = useState<string>('')

  useEffect(() => {
    if (value) {
      const date = typeof value === 'string' ? new Date(value) : value
      if (date && !isNaN(date.getTime())) {
        setDisplayDate(date.toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '/'))
      }
    }
  }, [value])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    if (!inputValue) {
      onChange(null)
      setDisplayDate('')
      return
    }
    const date = new Date(inputValue)
    if (!isNaN(date.getTime())) {
      onChange(date)
      setDisplayDate(date.toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '/'))
    }
  }

  return (
    <div className={`
      w-full rounded-border border-border/50 bg-background 
      ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
    `}>
      <label className="block text-sm text-muted-foreground mb-1">
       {label || 'تاریخ'}
      </label>

      <input
        type="text"
        value={displayDate}
        onChange={handleChange}
        readOnly={true}
        className={`
          w-full px-3 py-2 rounded border 
          ${disabled ? 'bg-muted/30' : ''}
          focus:ring-2 focus:ring-accent focus:ring-opacity-40
        `}
        placeholder={disabled ? '' : 'تاریخ انتخاب نشده'}
        dir="ltr"
        aria-label={label || 'تاریخ'}
      />

      <svg
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="10" />
        <line x1="8" y1="2" x2="8" y2="10" />
      </svg>
    </div>
  )
}