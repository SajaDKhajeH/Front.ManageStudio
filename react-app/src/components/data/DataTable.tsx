import React, { useState, useEffect } from 'react'

interface ColumnDef<T> {
  header: string
  accessor: keyof T
}

interface FilterDefinition {
  field: string
  label: string
  type?: 'select' | 'text'
  options?: string[]
}

interface ActionDefinition<T> {
  label: string
  onClick: (row: T) => void
}

interface DataTableProps<T> {
  data: T[]
  columns: ColumnDef<T>[]
  filters?: FilterDefinition[]
  actions?: ActionDefinition<T>[]
}

export function DataTable<T>({ data, columns, filters, actions }: DataTableProps<T>) {
  // State for sorting
  const [sortBy, setSortBy] = useState<{ column: keyof T; desc: boolean } | null>(null)
  // State for filtering
  const [filterValues, setFilterValues] = useState<Record<string, string>>({})

  // Sort handler
  const handleSort = (column: keyof T) => {
    if (sortBy?.column === column) {
      setSortBy(prev => ({ column, desc: !prev?.desc }))
    } else {
      setSortBy({ column, desc: false })
    }
  }

  // Filter handler
  const handleFilter = (field: string, value: string) => {
    setFilterValues(prev => ({ ...prev, [field]: value }))
  }

  // Apply sorting to data
  const sortedData = [...data].sort((a, b) => {
    if (!sortBy) return 0
    const aVal = a[sortBy.column]
    const bVal = b[sortBy.column]
    if (sortBy.desc) {
      return aVal < bVal ? 1 : aVal > bVal ? -1 : 0
    } else {
      return aVal < bVal ? -1 : aVal > bVal ? 1 : 0
    }
  })

  // Apply filtering to data
  const filteredData = filteredData || data
  const filteredSortedData = sortBy
    ? sortedData.filter(row => {
        return columns.every(col => {
          const field = col.accessor
          const value = row[field]
          const filterVal = filterValues[field] || ''
          if (!filterVal) return true
          const valueStr = String(value).toLowerCase()
          return valueStr.includes(filterVal.toLowerCase())
        })
      })
    : data

  // Render header with sorting UI
  const renderHeader = columns.map(column => {
    const isSorted = sortBy?.column === column.accessor
    const sortDirection = sortBy?.desc ? '▼' : '▲'
    return (
      <th
        key={column.accessor}
        className="p-3 text-left text-sm font-medium text-foreground"
        onClick={() => handleSort(column.accessor)}
      >
        {column.header}
        <span className="sort-icon ml-1 text-xs">
          {isSorted ? sortDirection : ''}
        </span>
      </th>
    )
  })

  // Render rows
  const renderedRows = filteredSortedData.map(row => {
    const cells = columns.map(column => {
      const value = row[column.accessor]
      return (
        <td key={column.accessor} className="p-3 text-sm text-foreground">
          {value !== undefined && value !== null ? value : '-'}
        </td>
      )
    })
    return (
      <tr key={row.id || row.id} className="border-b border-border/50 hover:bg-muted/50">
        {cells}
        {actions && actions.length > 0 ? (
          <td className="p-3">
            {actions.map(action => (
              <button
                key={action.label}
                onClick={() => action.onClick(row)}
                className="text-primary hover:underline underline-offset-2"
              >
                {action.label}
              </button>
            ))}
          </td>
        ) : null}
      </tr>
    )
  })

  return (
    <div className="rounded-lg border-border/50 overflow-hidden">
      <table className="w-full">
        <thead>
          {renderHeader}
        </thead>
        <tbody>{renderedRows}</tbody>
      </table>
    </div>
  )
}