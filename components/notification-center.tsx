"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Bell, AlertTriangle, MapPin } from "lucide-react"

interface NotificationCenterProps {
  reports: any[]
  userLocation: { lat: number; lng: number } | null
}

export default function NotificationCenter({ reports, userLocation }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<any[]>([])
  const [notifiedReports, setNotifiedReports] = useState<Set<number>>(new Set())
  const NOTIFICATION_RADIUS_KM = 5

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  const getNotificationsFromReports = () => {
    if (!userLocation) return []

    const newNotifications = reports
      .filter((report) => report.status === "active")
      .filter((report) => {
        const distance = calculateDistance(userLocation.lat, userLocation.lng, report.latitude, report.longitude)
        return distance <= NOTIFICATION_RADIUS_KM
      })
      .map((report) => ({
        id: report.id,
        type: "crisis_alert",
        title: `${report.icon} ${report.category_name} nearby!`,
        message: report.title,
        distance: calculateDistance(userLocation.lat, userLocation.lng, report.latitude, report.longitude).toFixed(1),
        created_at: report.created_at,
      }))

    // Send browser notifications for new nearby crises
    newNotifications.forEach((notif) => {
      if (!notifiedReports.has(notif.id)) {
        sendBrowserNotification(notif)
        setNotifiedReports((prev) => new Set(prev).add(notif.id))
      }
    })

    return newNotifications.slice(0, 8)
  }

  const sendBrowserNotification = (notif: any) => {
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        new Notification(notif.title, {
          body: `${notif.message} - ${notif.distance}km away`,
          icon: "🚨",
          badge: "🚨",
          tag: `crisis-${notif.id}`,
          requireInteraction: true,
        })
        console.log("[v0] Browser notification sent:", notif.title)
      } catch (error) {
        console.error("[v0] Failed to send notification:", error)
      }
    }
  }

  const notifications_list = getNotificationsFromReports()

  return (
    <Card className="p-4 border border-border h-fit sticky top-4">
      <div className="flex items-center gap-2 mb-4">
        <Bell className="h-5 w-5 text-destructive" />
        <h3 className="font-semibold text-foreground">Nearby Alerts</h3>
        {notifications_list.length > 0 && (
          <span className="ml-auto text-xs bg-destructive text-white px-2 py-1 rounded-full font-bold">
            {notifications_list.length}
          </span>
        )}
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {notifications_list.length === 0 ? (
          <div className="text-center py-6">
            <MapPin className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="text-sm text-muted-foreground">
              {userLocation ? "No crises nearby" : "Enable location to see alerts"}
            </p>
          </div>
        ) : (
          notifications_list.map((notif) => (
            <div
              key={notif.id}
              className="text-xs p-3 bg-muted rounded-lg border-l-4 border-destructive animate-in fade-in duration-300"
            >
              <div className="flex gap-2">
                <AlertTriangle className="h-4 w-4 text-destructive flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground truncate">{notif.title}</p>
                  <p className="text-muted-foreground truncate">{notif.message}</p>
                  <p className="text-destructive font-semibold mt-1">{notif.distance} km away</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {userLocation && (
        <p className="text-xs text-muted-foreground mt-3 text-center">Monitoring {NOTIFICATION_RADIUS_KM}km radius</p>
      )}
    </Card>
  )
}
