import React from 'react'

interface TeamMember {
  id: string
  role: string
  name: string
  fee: number
}

interface TeamMemberBadgeProps {
  member: TeamMember
  index: number
  onRemove: () => void
  onFeeChange: (newFee: number) => void
  isSectionDisabled: boolean
}

export function TeamMemberBadge({
  member,
  index,
  onRemove,
  onFeeChange,
  isSectionDisabled,
}: TeamMemberBadgeProps) {
  return (
    <div
      key={member.id}
      className={`
        border rounded p-2 mb-1 rtl:text-right bg-[--_r_surface:var(--background)]
        ${isSectionDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-muted/30'}
        transition-colors duration-200
      `}
    >
      <div className="flex items-center gap-2">
        <span
          className={`
            px-1.5 py-0.5 rounded text-[8px] font-medium
            bg-blue-100 text-blue-800
          `}
        >
         {member.role}
        </span>

        <input
          type="text"
          value={member.name}
          className="flex-1 px-2 py-1 rounded border border-border/30 text-[9px] focus:outline-none focus:ring-2 focus:ring-accent"
          disabled={isSectionDisabled}
        />

        <input
          type="number"
          value={member.fee}
          onChange={(e) => onFeeChange(parseInt(e.target.value) || 0)}
          className="w-20 px-1 py-1 rounded border border-border/30 text-[9px] focus:outline-none focus:ring-2 focus:ring-accent"
          step="1000"
          min="0"
          dir="ltr"
        />
         تومان
      </div>

      <button
        onClick={onRemove}
        className="ml-2 text-red-500 text-[9px] hover:underline"
        aria-remove="حذف teamMember"
        disabled={isSectionDisabled}
      >
        ✕
      </button>
    </div>
  )
}