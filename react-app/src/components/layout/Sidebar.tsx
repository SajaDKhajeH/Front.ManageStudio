import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '@/stores/schedule'
import { menus } from '@/types/menus'

export function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { currentWeekOffset, setCurrentWeekOffset } = useStore()

  const activePath = location.pathname

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 rtl:r-0 rtl:pl-6 bg-sidebar border-r border-border/50 shadow-lg rtl:transform rtl:rotate-y-180 rtl:rtl-transform">
      <div className="h-16 rtl:transform rtl:rotate-y-180 rtl:rtl-transform">
        <div className="flex items-center justify-between px-4 rtl:transform rtl:rotate-y-180 rtl:rtl-transform">
          <Link to="/" className="text-lg font-bold text-sidebar-foreground">
           studio
          </Link>
          <button
            onClick={() => setCurrentWeekOffset(cw => cw - 1)}
            className="p-2 rounded hover:bg-accent/20"
            aria-label="Previous week"
          >
            ←
          </button>
          <span className="font-medium">
            {new Date().addWeekOffset(currentWeekOffset).toLocaleDateString('fa-IR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          <button
            onClick={() => setCurrentWeekOffset(cw => cw + 1)}
            className="p-2 rounded hover:bg-accent/20"
            aria-label="Next week"
          >
            →
          </button>
        </div>
      </div>

      <nav className="mt-12 space-y-1">
        {menus.map((menu) => (
          <div key={menu.path} className={`
            group flex w-full cursor-pointer select-none rounded-md px-3 py-2 text-sm font-medium ${activePath === menu.path
              ? 'bg-accent text-accent-foreground'
              : 'text-sidebar-foreground hover:bg-accent/20 group-hover:text-accent'}
          `}>
            <span className="flex items-center gap-2">
              {menu.icon}
              <span>{menu.label}</span>
            </span>
          </div>
        ))}
      </nav>
    </aside>
  )
}