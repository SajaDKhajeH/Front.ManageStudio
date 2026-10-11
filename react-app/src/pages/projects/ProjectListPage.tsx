import React, { useEffect, useQuery } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useStore } from '@/stores/schedule'
import { axios } from '@/services/apiClient'
import { DataTable } from '@/components/data/DataTable'
import { useAuth } from '@/stores/auth'
import { toShamsiString } from '@/lib/persianDate'

export function ProjectListPage() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  // Fetch all projects with detail (enhanced query from backend)
  const { data: projects, isLoading, isError } = useQuery(
    ['projects', 'with-detail'],
    () => axios.get('/api/Project/GetAllProjectsWithDetail'),
    {
      staleTime: 30000,
      refetchOnWindowFocus: false,
    }
  )

  // Store in schedule store for potential cross-component use
  useEffect(() => {
    if (projects) {
      // Could store in a global state or just use directly
    }
  }, [projects])

  if (isLoading) return <div>در حال بارگذاری...</div>
  if (isError) return <div>خطا در بارگذاریprojects</div>

  // Transform backend data to table format
  // Backend returns: code, familyName, date, debt, steps, designer, editor, albumDesigner, paymentCount, invoiceCount
  const tableData = (projects as any[])?.map((p: any) => ({
    id: p.id,
    title: `خانواده: ${p.familyName || 'بدون خانواده'}`,
    code: p.code || '-',
    date: p.date ? toShamsiString(new Date(p.date)) : '--',
    debt: p.debt || 0,
    steps: p.steps || '۰',
    designer: p.designer || '--',
    editor: p.editor || '--',
    albumDesigner: p.albumDesigner || '--',
    paymentCount: p.paymentCount || 0,
    invoiceCount: p.invoiceCount || 0,
  })) || []

  const emptyState = (
    <div className="p-6 text-center text-muted-foreground">
      هیچ proyectoFinding
</div>
  )

  const loadedState = (
    <DataTable
      data={tableData}
      columns={[
        { header: 'عنوان', accessor: 'title' },
        { header: 'کد Projekt', accessor: 'code' },
        { header: 'تاریخ', accessor: 'date' },
        { header: 'بدهی (تومان)', accessor: 'debt' },
        { header: 'قدم‌ها', accessor: 'steps' },
        { header: 'طراح', accessor: 'designer' },
        { header: 'محرر', accessor: 'editor' },
        { header: 'طراح آلبوم', accessor: 'albumDesigner' },
        { header: 'الصادات', accessor: 'paymentCount' },
        { header: 'فاکتورها', accessor: 'invoiceCount' },
      ]}
      actions={[
        { label: 'مشاهده', onClick: (id: string) => window.location.href = `/projects/${id}` },
        { label: 'برنامه‌ریزی', onClick: (id: string) => window.location.href = `/projects/${id}/edit` },
      ]}
    >
    </DataTable>
  )

  return (
    <div className="min-h-screen bg-background rtl:background-[--_r_to_left:reset]">
      <h1 className="p-4 text-2xl font-bold text-foreground">
       لیست پروژه‌ها
      </h1>

      {tableData.length === 0 ? loadedState : emptyState}
    </div>
  )
}