import React from 'react'

export interface CollapsibleSectionProps {
  id: string // unique identifier for the section
  title: string
  isDisabled: boolean // whether the whole section is disabled
  isExpanded: boolean // current state
  onToggle: () => void // toggle handler
  children: React.ReactNode // section content
}

export function RenderCollapsibleSection({
  title,
  isEnabled,
  onToggle,
  children,
}: {
  title: string
  isEnabled: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <div className="rounded-e bg-[--_r_surface:var(--background)]">
      <div
        onClick={onToggle}
        className={`
          cursor-pointer select-none p-2 rounded-t border-b border-border/30 
          ${isEnabled ? 'hover:bg-accent/5' : 'opacity-50 cursor-not-allowed'}
          text-[10px] font-medium text-foreground rtl:text-right
        `}
      >
        <span className="flex items-center gap-1">
         {title}
         {isEnabled ? ' ▼' : ''}
        </span>
      </div>

      {/* Content shown when enabled */}
      {isEnabled && <div className="p-2 rtl:text-right">{children}</div>}
    </div>
  )
}

export function CollapsibleSection({
  id,
  title,
  isDisabled,
  isExpanded,
  onToggle,
  children,
}: CollapsibleSectionProps) {
  // State-controlled expansion
  const [expanded, setExpanded] = React.useState(isExpanded)

  // Sync with external state when needed
  React.useEffect(() => {
    setExpanded(isExpanded)
  }, [isExpanded])

  return (
    <div className="rounded-e bg-[--_r_surface:var(--background)]">
      <div
        onClick={onToggle}
        className={`
          cursor-pointer select-none p-2 rounded-t border-b border-border/30 
          ${expanded ? 'border-b-2 border-accent' : ''}
          ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-accent/5'}
          text-[10px] font-medium text-foreground rtl:text-right
          transition-all duration-200
        `}
      >
        <span className="flex items-center gap-1">
         {title}
         {expanded ? ' ▲' : ' ▼'}
        </span>
      </div>

      {/* Content shown/hidden based on expansion state */}
      {expanded && <div className="p-2 rtl:text-right">{children}</div>}
    </div>
  )
}