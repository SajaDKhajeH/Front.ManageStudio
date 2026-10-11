export interface MenuItem {
  path: string
  label: string
  icon: string
}

export const menuItems: MenuItem[] = [
  {
    path: '/dashboard',
    label: 'لوحه مرکزی',
    icon: 'M3 12l2-2l7 7l7-7l2 2l-7 7l-7-7z'
  },
  {
    path: '/projects',
    label: 'پروژه‌ها',
    icon: 'M3 3v2l2 4v10l2-4l-2-4H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3'
  },
  {
    path: '/families',
    label: 'خانواده‌ها',
    icon: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-1.73-1l-2.29 2.59a2 2 0 0 0 .45 2.31l7 4a2 2 0 0 0 1.73-1h2a2 2 0 0 0 1.73-1l2.29-2.59a2 2 0 0 0-.45-2.31l-7-4a2 2 0 0 0-1.73 1zM3 7l9 11l9-11'
  },
]