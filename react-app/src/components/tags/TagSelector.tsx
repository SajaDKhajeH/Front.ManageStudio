import React from 'react'

interface Tag {
  id: string
  name: string
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
}

/**
 * Tag selector component ported from assets/js/components/tag-selector.js
 * Legacy features:
 * - Multi-select tags
 * - Tag display with remove buttons
 * - Add new tag input
 * - Tag filtering for projects/families
 */
interface TagSelectorProps {
  value?: string[] // selected tag names or IDs
  onSelect: (tag: Tag) => void
  onRemove: (tagId: string) => void
  placeholder?: string
  disabled?: boolean
  maxTags?: number
}

/**
 * Renders a single tag chip.
 */
function TagChip({ tag }: { tag: Tag }) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-blue-100 text-blue-800',
    secondary: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
  }

  const colorClass = colorClasses[tag.color] || 'bg-gray-100 text-gray-800'

  return (
    <div
      key={tag.id}
      className={`
        inline-flex items-center gap-1 px-2 py-1 rounded text-[8px] 
        ${colorClass}
        hover:opacity-80 transition-opacity
      `}
    >
      <span>{tag.name}</span>
      <button
        onClick={() => tag.remove?.()}
        className="ml-1 text-red-400 text-[7px] hover:underline"
        aria-remove="حذف тег"
      >
        ✕
      </button>
    </div>
  )
}

/**
 * Tag selector input with multi-select capability.
 * Mirrors the legacy tag-selector.js behavior.
 */
export function TagSelector({
  value,
  onSelect,
  onRemove,
  placeholder = 'انتخاب тег',
  disabled = false,
  maxTags = 10,
}: TagSelectorProps) {
  const [inputValue, setInputValue] = React.useState('')
  const [tags, setTagsState] = React.useState<string[]>(value || [])

  // Add tag on Enter or button click
  const handleAddTag = () => {
    const trimmed = inputValue.trim()
    if (!trimmed || tags.includes(trimmed) || tags.length >= maxTags) {
      return
    }
    const newTag: Tag = { id: Date.now().toString(), name: trimmed }
    setTagsState(prev => [...prev, trimmed])
    setInputValue('')
    onSelect(newTag)
  }

  const handleRemove = (tagName: string) => {
    setTagsState(prev => prev.filter(t => t !== tagName))
    onRemove(tagName)
  }

  return (
    <div className={`
      w-full rounded-border border-border/50 bg-background 
      ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
    `}>
      <div className="flex items-center gap-2">
        {/* Tag input */}
        <div className="flex-1">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
            className="w-full px-2 py-1 rounded border border-border/30 text-[9px] focus:outline-none focus:ring-2 focus:ring-accent"
            placeholder={placeholder}
            disabled={disabled}
            dir="ltr"
            aria-label="افزودن теگ"
          />
        </div>

        {/* Add button */}
        <button
          onClick={handleAddTag}
          className="px-2 py-1 rounded bg-accent text-accent-foreground text-[8px]"
          disabled={disabled || !inputValue.trim() || tags.length >= maxTags}
        >
         +
        </button>
      </div>

      {/* Display selected tags */}
      <div className="mt-1 max-h-20 overflow-y-auto">
        {tags.map((tagName, i) => (
          <TagChip
            key={i}
            tag={{ id: `tag-${i}`, name: tagName, color: 'primary' }}
            onRemove={() => handleRemove(tagName)}
          />
        ))}
        {tags.length === 0 && (
          <span className="text-[8px] text-gray-400">
            no-tags-selected
          </span>
        )}
      </div>
    </div>
  )
}

/**
 * Quick tag creation modal
 * Ported from legacy tag management UI
 */
interface TagManagementProps {
  existingTags: Tag[]
  onTagChange: (tags: Tag[]) => void
  onClose: () => void
}

export function TagManagement({ existingTags, onTagChange, onClose }: TagManagementProps) {
  const [newTag, setNewTag] = React.useState('')

  const addTag = () => {
    const trimmed = newTag.trim()
    if (!trimmed) return
    // Check for duplicate
    const exists = existingTags.some(t => t.name === trimmed)
    if (!exists) {
      const newTagObj: Tag = { id: Date.now().toString(), name: trimmed }
      onTagChange([...existingTags, newTagObj])
    }
    setNewTag('')
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[9px] text-muted-foreground mb-1">
         new-teg
        </label>
        <input
          type="text"
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          className="w-full px-2 py-1 rounded border border-border/30"
          placeholder="نام-teg"
        />
      </div>

      <button
        onClick={addTag}
        className="w-full px-3 py-1 rounded bg-accent text-accent-foreground text-[9px]"
        disabled={!newTag.trim()}
      >
       add-teg
      </button>

      <div>
        <label className="block text-[9px] text-muted-foreground mb-1">
         existing-teg
        </label>
        <div className="max-h-40 overflow-y-auto">
          {existingTags.map((tag, i) => (
            <TagChip
              key={tag.id}
              tag={{ id: tag.id, name: tag.name, color: 'secondary' }}
              onRemove={() => onTagChange(existingTags.filter(t => t.id !== tag.id))}
            />
          ))}
        </div>
      </div>

      <button onClick={onClose} className="mt-2 text-gray-400">
        close
      </button>
    </div>
  )
}