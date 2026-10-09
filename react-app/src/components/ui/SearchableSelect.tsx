import React, { useState } from 'react'
import SearchableSelect from 'react-select'
import 'react-select/dist/react-select.css'

interface SearchableSelectProps<T> {
  options: T[]
  value: T | null
  onChange: (option: T | null) => void
  label: string
  placeholder?: string
  disabled?: boolean
  classNamePrefix?: string
  rtl?: boolean
}

export function SearchableSelect<T>({
  options,
  value,
  onChange,
  label,
  placeholder = 'انتخاب کنید',
  disabled = false,
  classNamePrefix = 'react-select',
  rtl = false,
}: SearchableSelectProps<T>) {
  return (
    <div className={`
      w-full rounded-border border-border/50 bg-background ${rtl ? 'rtl' : ''}
      ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
    `}>
      <label className="block text-sm text-muted-foreground mb-1">
       {label}
      </label>
      <SearchableSelect
        options={options}
        value={value as any}
        onChange={(selected) => onChange(selected as T | null)}
        isDisabled={disabled}
        classNamePrefix={classNamePrefix}
        menuPlacement="bottom-start"
        rtl={rtl}
        placeholder={placeholder}
        styles={{
          control: (provided) => ({
            ...provided,
            borderRadius: '4px',
            border: '1px solid var(--border)',
          }),
          option: (provided, state) => ({
            ...provided,
            color: state.isDisabled ? 'var(--muted-foreground)' : 'var(--foreground)',
            backgroundColor: state.isHover ? 'var(--accent)' : 'var(--background)',
          }),
          placeholder: (provided) => ({
            ...provided,
            color: 'var(--muted-foreground)',
          }),
        }}
      />
    </div>
  )
}