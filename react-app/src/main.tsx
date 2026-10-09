import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useLocation, useNavigate, createBrowserRouter, RouterProvider } from 'react-router-dom'
import 'react-hook-form/denodefy'
import '@tanstack/react-query/css-themes'
import './main.css'

import App from '@/app'
import { authStore } from '@/stores/auth'
import { scheduleStore } from '@/stores/schedule'

// Initialize React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
})

// Initialize stores
authStore.initialize()
scheduleStore.initialize()

// Create router
const router = createBrowserRouter({
  children: [
    {
      path: '/',
      element: <App />,
    },
    {
      path: '/login',
      element: () => import('@/components/auth/LoginPage').then(mod => mod.LoginPage),
    },
    {
      path: '/dashboard',
      element: () => import('@/pages/scheduling/ScheduleBoardPage').then(mod => mod.ScheduleBoardPage),
    },
    {
      path: '/projects',
      element: () => import('@/pages/projects/ProjectListPage').then(mod => mod.ProjectListPage),
    },
    {
      path: '/projects/:id',
      element: () => import('@/pages/projects/ProjectFormPage').then(mod => mod.ProjectFormPage),
    },
    {
      path: '/families',
      element: () => import('@/pages/families/FamilyListPage').then(mod => mod.FamilyListPage),
    },
    {
      path: '/settings/basic-data',
      element: () => import('@/pages/settings/BasicDataPage').then(mod => mod.BasicDataPage),
    },
  ],
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </React.StrictMode>
)