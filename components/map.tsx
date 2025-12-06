"use client"

import { useEffect, useRef, useState } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

interface MapProps {
  reports: any[]
  categories: any[]
  userLocation: { lat: number; lng: number } | null
}

export default function MapComponent({ reports, categories, userLocation }: MapProps) {
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<Map<number, L.Marker>>(new Map())
  const clusterGroupRef = useRef<any>(null)
  const [zoomLevel, setZoomLevel] = useState(13)

  const getCategoryById = (categoryId: number) => {
    return categories.find((c) => c.id === categoryId)
  }

  const getClusterColor = (count: number) => {
    if (count > 20) return "#DC2626"
    if (count > 10) return "#EA580C"
    if (count > 5) return "#F59E0B"
    return "#3B82F6"
  }

  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = L.map("map", {
        center: userLocation || [51.505, -0.09],
        zoom: 13,
        zoomControl: true,
      })

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(mapRef.current)

      if (userLocation) {
        L.circleMarker([userLocation.lat, userLocation.lng], {
          radius: 8,
          fillColor: "#3b82f6",
          color: "#1e40af",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8,
        })
          .bindPopup("Your Location")
          .addTo(mapRef.current)
      }

      mapRef.current.on("zoomend", () => {
        setZoomLevel(mapRef.current?.getZoom() || 13)
      })
    }
  }, [userLocation])

  useEffect(() => {
    if (!mapRef.current) return

    markersRef.current.forEach((marker) => {
      mapRef.current?.removeLayer(marker)
    })
    markersRef.current.clear()

    const categoryGroups = new Map<number, any[]>()
    reports.forEach((report) => {
      if (report.status !== "active") return
      if (!categoryGroups.has(report.category_id)) {
        categoryGroups.set(report.category_id, [])
      }
      categoryGroups.get(report.category_id)?.push(report)
    })

    if (zoomLevel > 12) {
      reports.forEach((report) => {
        if (report.status !== "active") return

        const category = getCategoryById(report.category_id)
        if (!category) return

        const marker = L.marker([report.latitude, report.longitude], {
          icon: L.divIcon({
            html: `<div class="crisis-marker hover:scale-125 transition-transform">${category.icon}</div>`,
            iconSize: [32, 32],
            className: "custom-marker",
          }),
        })
          .bindPopup(`
            <div class="p-3 max-w-xs">
              <h3 class="font-bold text-sm mb-2">${report.title}</h3>
              <p class="text-xs text-gray-600 mb-2">${report.description}</p>
              <div class="flex gap-2 mb-2">
                <span class="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">👍 ${report.upvotes}</span>
                <span class="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">👎 ${report.downvotes}</span>
              </div>
              <p class="text-xs text-gray-500">Confidence: ${(report.confidence_score * 100).toFixed(0)}%</p>
              <p class="text-xs text-gray-500 mt-2">Trust Score: ${((report.upvotes / (report.upvotes + report.downvotes + 1)) * 100).toFixed(0)}%</p>
            </div>
          `)
          .addTo(mapRef.current)

        markersRef.current.set(report.id, marker)
      })
    } else {
      categoryGroups.forEach((groupReports, categoryId) => {
        if (groupReports.length === 0) return

        const category = getCategoryById(categoryId)
        if (!category) return

        const avgLat = groupReports.reduce((sum, r) => sum + r.latitude, 0) / groupReports.length
        const avgLng = groupReports.reduce((sum, r) => sum + r.longitude, 0) / groupReports.length

        const clusterMarker = L.marker([avgLat, avgLng], {
          icon: L.divIcon({
            html: `<div class="cluster-marker" style="background-color: ${getClusterColor(groupReports.length)}">${groupReports.length}</div>`,
            iconSize: [40, 40],
            className: "cluster-icon",
          }),
        })
          .bindPopup(`
            <div class="p-2">
              <h3 class="font-bold">${groupReports.length} ${category.name} incidents</h3>
              <p class="text-xs text-gray-600">Zoom in to see details</p>
            </div>
          `)
          .addTo(mapRef.current)

        markersRef.current.set(categoryId * -1, clusterMarker)
      })
    }
  }, [reports, categories, zoomLevel])

  return <div id="map" className="w-full h-full bg-muted rounded-lg shadow-lg" style={{ minHeight: "600px" }} />
}
