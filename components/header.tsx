"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, AlertCircle, MapPin } from "lucide-react"
import { useState } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface HeaderProps {
  onReportClick: () => void
  onLocationSearch?: (location: { lat: number; lng: number; name: string }) => void
  onFilterChange?: (filters: any) => void
  categories?: any[]
}

export default function Header({ onReportClick, onLocationSearch, onFilterChange, categories = [] }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<number[]>([])
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [showResults, setShowResults] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    console.log("[v0] Searching for:", searchQuery)

    // Simulate geocoding with Nominatim API
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=5`,
      )
      const results = await response.json()
      setSearchResults(results)
      setShowResults(true)
      console.log("[v0] Search results:", results.length)
    } catch (error) {
      console.error("[v0] Search failed:", error)
    }
  }

  const handleLocationSelect = (result: any) => {
    const location = {
      lat: Number.parseFloat(result.lat),
      lng: Number.parseFloat(result.lon),
      name: result.display_name,
    }
    onLocationSearch?.(location)
    setSearchQuery(result.display_name)
    setShowResults(false)
    console.log("[v0] Location selected:", location.name)
  }

  const toggleCategory = (categoryId: number) => {
    const updated = selectedCategories.includes(categoryId)
      ? selectedCategories.filter((id) => id !== categoryId)
      : [...selectedCategories, categoryId]
    setSelectedCategories(updated)
    onFilterChange?.({ categories: updated })
    console.log("[v0] Category filter updated:", updated)
  }

  return (
    <header className="bg-card border-b border-border shadow-sm sticky top-0 z-10">
      <div className="flex items-center justify-between p-4 max-w-full gap-4">
        <div className="flex items-center gap-3">
          <div className="text-3xl font-bold text-primary">
            <span className="text-destructive">Alert</span>
            <span>rix</span>
          </div>
          <p className="text-sm text-muted-foreground hidden md:block">Community Crisis Reporting</p>
        </div>

        <form onSubmit={handleSearch} className="flex-1 max-w-sm">
          <div className="relative">
            <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search locations, addresses..."
              className="pl-10 pr-4 py-2 bg-background text-foreground"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setShowResults(e.target.value.length > 0)
              }}
            />

            {showResults && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-card border border-border rounded-lg mt-1 shadow-lg z-20">
                {searchResults.map((result, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleLocationSelect(result)}
                    className="w-full text-left px-4 py-2 hover:bg-muted border-b border-border last:border-b-0 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{result.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {result.display_name.split(",").slice(1, 3).join(",")}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </form>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="gap-2 bg-transparent">
              <Search className="h-4 w-4" />
              Filter
              {selectedCategories.length > 0 && (
                <span className="ml-1 text-xs bg-accent text-accent-foreground px-2 py-1 rounded">
                  {selectedCategories.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-56">
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold text-sm mb-2 text-foreground">Crisis Types</h3>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat.id)}
                        onChange={() => toggleCategory(cat.id)}
                        className="rounded border-border"
                      />
                      <span className="text-sm">{cat.icon}</span>
                      <span className="text-sm text-foreground">{cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <Button onClick={onReportClick} className="bg-destructive hover:bg-destructive/90 text-white gap-2">
          <AlertCircle className="h-4 w-4" />
          Report Crisis
        </Button>
      </div>
    </header>
  )
}
