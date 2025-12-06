// Import necessary modules
const io = require("socket.io-client")
const showNotification = require("./notification.js").showNotification
const loadReports = require("./reports.js").loadReports
let currentLocation = null

const socket = io()

socket.on("connect", () => {
  console.log("[Alertrix] Connected to server")
})

socket.on("new_report", (data) => {
  console.log("[Alertrix] New report received:", data)

  // Show notification
  showNotification({
    type: "new_report",
    message: `New ${data.category} report: ${data.title}`,
    report: data,
  })

  // Refresh reports
  loadReports()
})

socket.on("report_updated", (data) => {
  console.log("[Alertrix] Report updated:", data)
  loadReports()
})

socket.on("status", (data) => {
  console.log("[Alertrix] Status:", data)
})

socket.on("disconnect", () => {
  console.log("[Alertrix] Disconnected from server")
})

// Emit geolocation for location-based features
function joinLocationRoom() {
  if (navigator.geolocation && currentLocation) {
    socket.emit("join_location", {
      location: `${currentLocation.lat.toFixed(1)},${currentLocation.lng.toFixed(1)}`,
    })
  }
}

// Function to update current location
function updateCurrentLocation(location) {
  currentLocation = location
}
