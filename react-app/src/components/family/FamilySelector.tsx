import React, { useState, useEffect } from 'react'
import { useStore } from '@/stores/schedule'
import { axios } from '@/services/apiClient'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

interface Family {
  id: string
  name: string
  code: string
  phone: string
  tags: string[]
  totalDebt: number
  remainingPayments: number
}

interface FamilySelectorProps {
  value?: string | null
  onSelect: (family: Family | null) => void
  placeholder?: string
  searchText?: string
  disabled?: boolean
}

/**
 * Family selector component ported from assets/js/components/family-selector.js
 * Legacy features:
 * - Autocomplete search
 * - Tag display
 * - Financial summary (debt, payments)
 * - Quick create from hospital
 */
export function FamilySelector({
  value,
  onSelect,
  placeholder = 'انتخاب خانواده',
  searchText = '',
  disabled = false,
}: FamilySelectorProps) {
  // State for controlled/uncontrolled
  const [selectedFamily, setSelectedFamily] = useState<Family | null>(value ? { id: value, name: '', code: '', phone: '', tags: [], totalDebt: 0, remainingPayments: 0 } : null)
  const [searchQuery, setSearchQuery] = useState(searchText)
  const [families, setFamilies] = useState<Family[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch families from backend
  useEffect(() => {
    const loadFamilies = async () => {
      setLoading(true)
      try {
        const resp = await axios.get('/api/Family/GetAll', {
          params: { search: searchText || undefined }
        })
        setFamilies(resp.data || [])
        setError(null)
      } catch (e: any) {
        setError(e.response?.data?.message || 'Failed to load families')
        console.error('Family selector error', e)
      } finally {
        setLoading(false)
      }
    }

    loadFamilies()
  }, [searchText])

  // Handle family selection
  const handleSelect = (family: Family) => {
    setSelectedFamily(family)
    setSearchQuery(family.name)
    onSelect(family)
  }

  // Remove selection
  const handleClear = () => {
    setSelectedFamily(null)
    setSearchQuery('')
    onSelect(null)
  }

  // Render family item
  const renderFamilyItem = (family: Family) => (
    <div
      key={family.id}
      className={`
        flex items-center gap-2 px-2 py-1 rounded border border-blue-100/20 
        text-[9px] hover:bg-blue-100/10 cursor-pointer transition-colors
      `}
      onClick={() => handleSelect(family)}
    >
      <span className="font-medium">
       {family.name}
      </span>
      <span className="text-[8px] text-blue-500 ml-1">
       #{family.code}
      </span>
      <span className="text-[8px] text-gray-400 ml-2">
        ({family.totalDebt} outstanding)
      </span>
    </div>
  )

  // Render no results
  const noResults = (
    <div className="p-2 text-[9px] text-gray-400">
      kein-family-result
    </div>
  )

  return (
    <div className={`
      w-full rounded-border border-border/50 bg-background 
      ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
    `}>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && selectedFamily) {
              handleClear()
            }
          }}
          className="flex-1 px-2 py-2 rounded border w-48"
          placeholder={placeholder}
          dir="ltr"
          disabled={disabled}
          aria-label="جستجوی خانواده"
        />

        <button
          onClick={handleClear}
          className="p-1 rounded hover:bg-muted/20"
          disabled={!selectedFamily}
          aria-label="پاک کردن انتخاب"
        >
          ✕
        </button>
      </div>

      {loading && (
        <div className="p-2 text-[9px] text-gray-300">
          loading-families
        </div>
      )}

      {!loading && families.length > 0 && !error && (
        <div className="mt-2 max-h-40 overflow-y-auto">
          {families.map((fam) => renderFamilyItem(fam))}
        </div>
      )}

      {!loading && families.length === 0 && error && (
        <div className="p-2 text-red-400 text-[9px]">
         {error}
        </div>
      )}
    </div>
  )
}

/**
 * Quick create family from hospital modal
 * Ported from: AddFamilyFromHospital.aspx logic
 */
interface QuickFamilyCreateProps {
  onClose: () => void
  onCreate: (family: Omit<Family, 'id'>) => void
}

export function QuickFamilyCreate({ onClose, onCreate }: QuickFamilyCreateProps) {
  const [name, setName] = React.useState('')
  const [code, setCode] = React.useState('')
  const [phone, setPhone] = React.useState('')
  const [tags, setTags] = React.useState<string[]>([])
  const [loading, setLoading] = React.useState(false)

  const onSubmit = async () => {
    setLoading(true)
    try {
      const resp = await axios.post('/api/Family/Create', {
        name,
        code,
        phone,
        tags,
      })
      onCreate(resp.data)
      onClose()
    } catch (e: any) {
      console.error('Failed to create family', e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[9px] text-muted-foreground mb-1">
         نام 家族
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-2 py-1 rounded border border-border/30"
          placeholder="نام خانواده"
        />
      </div>

      <div>
        <label className="block text-[9px] text-muted-foreground mb-1">
         کد_family
        </label>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full px-2 py-1 rounded border border-border/30"
          placeholder="کد اختصاصی"
        />
      </div>

      <div>
        <label className="block text-[9px] text-muted-foreground mb-1">
         تلفن
        </label>
        <input
          type="text"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full px-2 py-1 rounded border border-border/30"
          placeholder="شماره تماس"
        />
      </div>

      <div>
        <label className="block text-[9px] text-muted-foreground mb-1">
         Tags (tags)
        </label>
        <input
          type="text"
          value={tags.join(', ')}
          onChange={(e) => setTags(e.target.value.split(',').map(t => t.trim()).filter(t => t))}
          className="w-full px-2 py-1 rounded border border-border/30"
          placeholder="tag1, tag2, tag3"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={onSubmit}
          className={`
            px-3 py-1 rounded text-sm 
            ${loading ? 'opacity-50 cursor-not-allowed' : 'bg-accent text-accent-foreground'}
          `}
          disabled={loading || !name.trim() || !code.trim()}
        >
         {loading ? 'در حال ساخت...' : 'ساخت_family'}
        </button>
        <button onClick={onClose} className="text-gray-400">
         close
        </button>
      </div>
    </div>
  )
}