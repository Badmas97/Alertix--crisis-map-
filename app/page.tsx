"use client"

import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import Header from "@/components/header"
import MapComponent from "@/components/map"
import ReportModal from "@/components/report-modal"
import StatsPanel from "@/components/stats-panel"
import NotificationCenter from "@/components/notification-center"

export default function Home() {
  const [showReportModal, setShowReportModal] = useState(false)
  const [reports, setReports] = useState([])
  const [filteredReports, setFilteredReports] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [searchLocation, setSearchLocation] = useState<{ lat: number; lng: number; name: string } | null>(null)
  const [filters, setFilters] = useState<{ categories: number[] }>({ categories: [] })
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const lastFetchRef = useRef<number>(0)

  useEffect(() => {
    fetchCategories()
    fetchReports()
    getUserLocation()
    requestNotificationPermission()

    const startPolling = () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
      }

      pollIntervalRef.current = setInterval(() => {
        const now = Date.now()
        if (now - lastFetchRef.current > 20000) {
          console.log("[v0] Polling for real-time updates...")
          fetchReports()
        }
      }, 20000)
    }

    startPolling()

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
      }
    }
  }, [])

  useEffect(() => {
    let filtered = reports.filter((r) => r.status === "active")

    // Apply category filter
    if (filters.categories.length > 0) {
      filtered = filtered.filter((r) => filters.categories.includes(r.category_id))
    }

    setFilteredReports(filtered)
    console.log("[v0] Filters applied:", { categories: filters.categories, total: filtered.length })
  }, [reports, filters])

  const getUserLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
          console.log("[v0] User location obtained:", position.coords)
        },
        (error) => {
          console.log("[v0] Geolocation permission denied:", error.message)
        },
      )
    }
  }

  const requestNotificationPermission = async () => {
    if ("Notification" in window && Notification.permission === "default") {
      const permission = await Notification.requestPermission()
      console.log("[v0] Notification permission:", permission)
    }
  }

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories")
      const data = await res.json()
      setCategories(data)
      console.log("[v0] Categories loaded:", data.length)
    } catch (error) {
      console.error("[v0] Failed to fetch categories:", error)
    }
  }

  const fetchReports = async () => {
    try {
      lastFetchRef.current = Date.now()
      const res = await fetch("/api/reports")
      const data = await res.json()
      setReports(data)
      setLoading(false)
      console.log("[v0] Reports updated:", data.length)
    } catch (error) {
      console.error("[v0] Failed to fetch reports:", error)
      setLoading(false)
    }
  }

  const handleReportSubmit = async (reportData: any) => {
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reportData),
      })
      if (res.ok) {
        const newReport = await res.json()
        console.log("[v0] Report submitted:", newReport)
        setShowReportModal(false)

        await fetchReports()

        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("Crisis Report Submitted", {
            body: `Your report: ${reportData.title} has been submitted and will be reviewed by the community.`,
            icon: "🚨",
          })
        }
      }
    } catch (error) {
      console.error("[v0] Failed to submit report:", error)
    }
  }

  return (
    <main className="w-full h-screen flex flex-col bg-background">
      <Header
        onReportClick={() => setShowReportModal(true)}
        onLocationSearch={(location) => {
          setSearchLocation(location)
          console.log("[v0] Location search:", location.name)
        }}
        onFilterChange={(newFilters) => setFilters(newFilters)}
        categories={categories}
      />

      <div className="flex-1 flex gap-4 p-4 overflow-hidden">
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          {loading ? (
            <Card className="flex-1 flex items-center justify-center">
              <p className="text-muted-foreground">Loading map data...</p>
            </Card>
          ) : (
            <MapComponent
              reports={filteredReports}
              categories={categories}
              userLocation={searchLocation || userLocation}
            />
          )}
        </div>

        <div className="w-80 flex flex-col gap-4 overflow-y-auto">
          <StatsPanel reports={filteredReports} />
          <NotificationCenter reports={filteredReports} userLocation={userLocation} />
        </div>
      </div>

      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        onSubmit={handleReportSubmit}
        categories={categories}
        userLocation={searchLocation || userLocation}
      />
    </main>
  )
}
