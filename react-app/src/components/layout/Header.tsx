import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '@/stores/schedule'

export function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const { currentWeekOffset, currentWeekDates } = useStore()

  return (
    <header className="flex items-center justify-between h-16 border-b border-border/50 bg-background p-4">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold text-foreground">
          {location.pathname === '/dashboard'
            ? 'صفحه مرکزی'
            : location.pathname.replace('/', '').replace('/', '').replace(/-/g, ' ')}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/dashboard')}
          className="p-2 rounded hover:bg-muted/50"
          aria-label="خانه"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M3 12l2-2l7 7l7-7l2 2l-7 7l-7-7z" />
          </svg>
        </button>

        <button
          className="relative hidden sm:block p-2 rounded hover:bg-muted/50"
          aria-label="باز کردن منوی کاربری"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M8 14l4-4l4 4" />
          </svg>
        </button>

        <FollowupsBell count={5} />
      </div>
    </header>
  )
}