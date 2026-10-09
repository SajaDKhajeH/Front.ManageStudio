import React from 'react'

export function LocationTabs({ locations }: { locations: any[] }) {
  return (
    <div className="space-y-2">
      {locations.map((loc) => (
        <div
          key={loc.id}
          className="inline-block rounded-full border-2 border-transparent bg-muted/30 px-3 py-1 text-sm hover:border-accent hover:bg-accent/20"
        >
          {loc.name}
        </div>
      ))}
    </div>
  )
}