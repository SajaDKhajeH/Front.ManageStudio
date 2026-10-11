import React, { useEffect, useState } from 'react'
import { useStore } from '@/stores/schedule'

export interface FollowupsBellProps {
  count?: number
}

export function FollowupsBell({ count }: FollowupsBellProps = {}) {
  const [badgeCount, setBadgeCount] = useState(count ?? 0)

  useEffect(() => {
    // Poll for follow-ups count
    const interval = setInterval(async () => {
      try {
        // TODO: Replace with actual API call
        // const resp = await fetch('/api/track/my-followups/count')
        // const data = await resp.json()
        // setBadgeCount(data.count ?? 0)
        // For now use prop count
      } catch (e) {
        console.error('Failed to fetch follow-ups count', e)
      }
    }, 30000) // every 30 seconds

    return () => clearInterval(interval)
  }, [count])

  return (
    <button
      className="relative p-2 rounded hover:bg-muted/50"
      aria-label="متابع‌های من"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
      <span
        className="absolute -top-1 -right-1 rounded-full bg-red-500 text-xs text-white min-w-5 min-h-5 flex items-center justify-center"
      >
        {badgeCount > 0 ? badgeCount : null}
      </span>
    </button>
  )
}