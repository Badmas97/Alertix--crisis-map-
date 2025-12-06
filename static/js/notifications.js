const notifications = []
let currentUserLocation = null

function showNotification(notification) {
  notifications.push(notification)

  // Update badge
  const badge = document.getElementById("notificationBadge")
  const count = notifications.filter((n) => !n.read).length
  if (count > 0) {
    badge.textContent = count
    badge.classList.remove("d-none")
  }

  // Show in notification list
  const list = document.getElementById("notificationsList")
  const item = document.createElement("div")
  item.className = "alert alert-info"
  const distanceText = notification.distance_km ? ` (${notification.distance_km.toFixed(1)} km away)` : ""
  item.innerHTML = `
        <strong>${notification.type.toUpperCase()}:</strong> ${notification.message}${distanceText}
        <br><small>${new Date(notification.created_at).toLocaleTimeString()}</small>
    `
  list.insertBefore(item, list.firstChild)

  // Request permission for web notification
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Alertrix Alert", {
      body: notification.message + distanceText,
      icon: "/static/images/icon.png",
      tag: `notification-${notification.id}`,
    })
  }
}

function checkGeofence(reportId, reportLat, reportLng) {
  if (!currentUserLocation) return

  const requestData = {
    report_id: reportId,
    latitude: currentUserLocation.lat,
    longitude: currentUserLocation.lng,
    radius: 5.0, // km
  }

  fetch("/api/notifications/check-geofence", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestData),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.within_geofence) {
        console.log("[Alertrix] User within geofence, notification created")
      }
    })
    .catch((err) => console.error("[Alertrix] Geofence error:", err))
}

// Request notification permission
if ("Notification" in window && Notification.permission === "default") {
  Notification.requestPermission()
}

// Get user location for geofencing
if ("geolocation" in navigator) {
  navigator.geolocation.watchPosition((position) => {
    currentUserLocation = {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
    }
  })
}
