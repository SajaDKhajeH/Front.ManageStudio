import React, { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useStore } from '@/stores/schedule'
import { axios } from '@/services/apiClient'
import { DataTable } from '@/components/data/DataTable'
import { useAuth } from '@/stores/auth'
import { toShamsiString } from '@/lib/persianDate'

export function FamilyListPage() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  // Fetch families with basic info
  const { data: families, isLoading } = useQuery(
    ['families', 'list'],
    () => axios.get('/api/Family/GetAll'), // TODO: verify endpoint
    { staleTime: 60000 }
  )

  useEffect(() => {
    // Store in schedule store if needed
  }, [families])

  if (isLoading) return <div>در حال بارگذاری خانواده‌ها...</div>

  const tableData = (families as any[])?.map((f: any) => ({
    id: f.id,
    title: f.name || 'بدون نام',
    code: f.code || '-',
    totalDebt: f.totalDebt || 0,
    memberCount: f.memberCount || 0,
    lastActivity: f.lastActivity ? toShamsiString(f.lastActivity) : '--',
  })) || []

  return (
    <div className="min-h-screen bg-background rtl:background-[--_r_to_left:reset]">
      <h1 className="p-4 text-2xl font-bold text-foreground">
       لیست خانواده‌ها
      </h1>

      {tableData.length === 0 ? (
        <div className="p-6 text-center text-muted-foreground">
          هیچ_family ثبت نشده
</div>
        ) : (
        <DataTable
          data={tableData}
          columns={[
            { header: 'نام خانواده', accessor: 'title' },
            { header: 'کد', accessor: 'code' },
            { header: 'بدهی کل', accessor: 'totalDebt' },
            { header: 'تعداد اعضای', accessor: 'memberCount' },
            { header: 'آخرین فعالیت', accessor: 'lastActivity' },
          ]}
          actions={[
            { label: 'ویرایش', onClick: (row: any) => alert(`ویرایش: ${row.title}`) },
            { label: 'مشانه', onClick: (row: any) => alert(`مشانه: ${row.title}`) },
          ]}
        >
        </DataTable>
      )}
    </div>
  )
}