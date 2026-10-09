import React from 'react'
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/stores/auth'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { FollowupsBell } from '@/components/layout/FollowupsBell'
import { useEffect } from 'react'

export function App() {
  const { user, role, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
    }
  }, [isAuthenticated, navigate])

  return (
    <div className="min-h-screen bg-background rtl:background-[--_r_to_left:reset]">
      <Header />
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 p-6 rtl:pl-6">
          <Outlet />
        </main>
      </div>
      <Footer />
      <FollowupsBell />
    </div>
  )
}