// Import Leaflet and Bootstrap
const L = window.L
const bootstrap = window.bootstrap

const API_BASE = "/api"
let map = null
let markers = []
let currentLocation = null
let selectedReport = null
let markerCluster = null
// Temporary marker for selecting location
let selectionMarker = null

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  console.log("[Alertrix] Initializing application...")

  initializeMap()
  loadCategories()
  loadReports()
  setupEventListeners()
  registerServiceWorker()

  // Refresh reports every 20 seconds
  setInterval(loadReports, 20000)
})

// Initialize Leaflet map
function initializeMap() {
  map = L.map("map").setView([40, -95], 4)

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
    maxZoom: 19,
  }).addTo(map)

  // Add marker cluster group
  markerCluster = L.markerClusterGroup()
  map.addLayer(markerCluster)

  // Geolocation
  document.getElementById("geolocateBtn").addEventListener("click", () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        currentLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }
        map.setView([currentLocation.lat, currentLocation.lng], 12)

        // Add current location marker
        L.circleMarker([currentLocation.lat, currentLocation.lng], {
          radius: 8,
          fillColor: "#0066ff",
          color: "#0033cc",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8,
        })
          .addTo(map)
          .bindPopup("Your Location")

        // Auto-fill search radius
        document.getElementById("radiusInput").value = 5
      })
    }
  })
}

// Load categories and display on map
function loadCategories() {
  fetch(`${API_BASE}/categories`)
    .then((res) => res.json())
    .then((categories) => {
      // Render legend with all categories
      renderLegend(categories)

      const categorySelects = document.querySelectorAll("#reportCategory, #categoryFilter")

      categorySelects.forEach((select) => {
        categories.forEach((cat) => {
          if (select.id === "reportCategory") {
            const option = document.createElement("option")
            option.value = cat.id
            option.textContent = `${cat.emoji_icon} ${cat.name.charAt(0).toUpperCase() + cat.name.slice(1)}`
            select.appendChild(option)
          } else if (select.id === "categoryFilter") {
            const option = document.createElement("option")
            option.value = cat.name
            option.textContent = `${cat.emoji_icon} ${cat.name.charAt(0).toUpperCase() + cat.name.slice(1)}`
            select.appendChild(option)
          }
        })
      })
    })
    .catch((err) => console.error("[Alertrix] Error loading categories:", err))
}

// Load reports and display on map
function loadReports() {
  fetch(`${API_BASE}/reports`)
    .then((res) => res.json())
    .then((reports) => {
      // Clear existing markers
      markerCluster.clearLayers()
      markers = []

      // Update statistics
      const active = reports.filter((r) => r.status === "active").length
      const verified = reports.filter((r) => r.upvotes > 5).length
      const flagged = reports.filter((r) => r.is_flagged).length

      document.getElementById("activeReports").textContent = active
      document.getElementById("confirmedReports").textContent = verified
      document.getElementById("flaggedReports").textContent = flagged

      // Get categories for emoji mapping
      fetch(`${API_BASE}/categories`)
        .then((res) => res.json())
        .then((categories) => {
          const categoryMap = {}
          categories.forEach((cat) => {
            categoryMap[cat.name] = cat.emoji_icon
          })

          // Add markers with emojis
          reports.forEach((report) => {
            report.category_emoji = categoryMap[report.category]
            const marker = createMarker(report)
            markerCluster.addLayer(marker)
            markers.push(marker)
          })

          // Update reports list
          updateReportsList(reports)
        })
    })
    .catch((err) => console.error("[Alertrix] Error loading reports:", err))
}

function createMarker(report) {
  const iconColor = report.is_flagged ? "#ffc107" : report.upvotes > 5 ? "#28a745" : "#dc3545"

  // Get emoji icon from category (default to warning if not found)
  const categoryEmoji = report.category_emoji || "⚠️"

  const iconHtml = `
      <div class="crisis-marker" style="background-color: ${iconColor}">
          <span style="font-size: 20px;">${categoryEmoji}</span>
      </div>
  `

  const marker = L.marker([report.latitude, report.longitude], {
    icon: L.divIcon({
      html: iconHtml,
      iconSize: [40, 40],
      className: "crisis-marker-icon",
    }),
  })

  const popup = `
      <div class="map-popup">
          <div class="map-popup-title">${report.title}</div>
          <div class="map-popup-meta">
              <strong>${report.category}</strong><br>
              ${new Date(report.created_at).toLocaleString()}
          </div>
          <div class="map-popup-meta">${report.description.substring(0, 100)}...</div>
          <div class="map-popup-votes">
              <span class="vote-badge vote-up">👍 ${report.upvotes}</span>
              <span class="vote-badge vote-down">👎 ${report.downvotes}</span>
          </div>
          ${
            report.ai_classification
              ? `
              <div class="map-popup-meta" style="margin-top: 8px;">
                  <strong>AI:</strong> ${report.ai_classification} (${(report.confidence * 100).toFixed(0)}%)
              </div>
          `
              : ""
          }
          <button class="btn btn-sm btn-danger mt-2" onclick="viewReportDetails(${report.id})">
              View Details
          </button>
      </div>
  `

  marker.bindPopup(popup)
  marker.on("click", () => {
    selectedReport = report
  })

  return marker
}

// Update reports list in sidebar
function updateReportsList(reports) {
  const list = document.getElementById("reportsList")
  list.innerHTML = ""

  reports.slice(0, 10).forEach((report) => {
    const item = document.createElement("div")
    item.className = "report-item"
    item.onclick = () => viewReportDetails(report.id)

    const confidenceClass = report.confidence > 0.7 ? "confidence-high" : "confidence-low"
    const flaggedBadge = report.is_flagged ? '<span class="badge bg-warning">Flagged</span>' : ""

    item.innerHTML = `
            <div class="report-item-title">${report.title}</div>
            <span class="report-item-category">${report.category}</span>
            ${flaggedBadge}
            <div class="report-item-meta">${new Date(report.created_at).toLocaleTimeString()}</div>
            <div class="d-flex gap-2">
                <span class="badge bg-success">👍 ${report.upvotes}</span>
                <span class="badge bg-danger">👎 ${report.downvotes}</span>
            </div>
            ${
              report.ai_classification
                ? `
                <div class="report-confidence ${confidenceClass}">
                    AI: ${report.ai_classification} - ${(report.confidence * 100).toFixed(0)}%
                </div>
            `
                : ""
            }
        `
    list.appendChild(item)
  })
}

// Setup event listeners
function setupEventListeners() {
  // Report button - Open Modal
  document.getElementById("reportBtn").addEventListener("click", () => {
    const modal = new bootstrap.Modal(document.getElementById("reportModal"))
    modal.show()
  })

  // Submit report
  document.getElementById("submitReportBtn").addEventListener("click", submitReport)

  // Search
  document.getElementById("searchInput").addEventListener("input", debounce(searchReports, 500))
  document.getElementById("categoryFilter").addEventListener("change", filterReports)
  document.getElementById("radiusInput").addEventListener("change", filterReports)

  // Notifications
  document.getElementById("notificationBtn").addEventListener("click", () => {
    const offcanvas = new bootstrap.Offcanvas(document.getElementById("notificationOffcanvas"))
    offcanvas.show()
  })

  // --- NEW FEATURE: SELECT LOCATION ON MAP ---
  document.getElementById("pickLocationBtn").addEventListener("click", () => {
    // 1. Get the modal instance
    const modalEl = document.getElementById("reportModal");
    const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
    
    // 2. Hide the modal so we can see the map
    modal.hide();

    // 3. Change cursor to crosshair to indicate selection mode
    document.getElementById("map").style.cursor = "crosshair";

    // 4. Listen for the next ONE click on the map
    map.once("click", (e) => {
        // Remove old selection marker if it exists
        if (selectionMarker) {
            map.removeLayer(selectionMarker);
        }

        // Fill inputs
        document.getElementById("reportLatitude").value = e.latlng.lat.toFixed(4);
        document.getElementById("reportLongitude").value = e.latlng.lng.toFixed(4);

        // Add visual marker to show where they clicked
        selectionMarker = L.marker([e.latlng.lat, e.latlng.lng]).addTo(map);

        // Reset cursor
        document.getElementById("map").style.cursor = "";

        // Re-open the modal
        modal.show();
    });
  });
}

function submitReport() {
  const title = document.getElementById("reportTitle").value
  const description = document.getElementById("reportDescription").value
  const categoryId = document.getElementById("reportCategory").value
  const latitude = document.getElementById("reportLatitude").value
  const longitude = document.getElementById("reportLongitude").value

  if (!title || !description || !categoryId || !latitude || !longitude) {
    alert("Please fill all required fields")
    return
  }

  const reportData = {
    title,
    description,
    category_id: Number.parseInt(categoryId),
    latitude: Number.parseFloat(latitude),
    longitude: Number.parseFloat(longitude),
    image_url: null,
  }

  fetch(`${API_BASE}/reports`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reportData),
  })
    .then((res) => res.json())
    .then((data) => {
      console.log("[Alertrix] Report submitted:", data)
      alert("Report submitted successfully!")

      // Remove the selection marker if it exists
      if (selectionMarker) {
          map.removeLayer(selectionMarker);
          selectionMarker = null;
      }

      // Reset form and close modal
      document.getElementById("reportForm").reset()
      bootstrap.Modal.getInstance(document.getElementById("reportModal")).hide()

      // Refresh reports
      loadReports()
    })
    .catch((err) => {
      console.error("[Alertrix] Error submitting report:", err)
      alert("Error submitting report")
    })
}

// Search reports
function searchReports() {
  const query = document.getElementById("searchInput").value
  if (!query) {
    loadReports()
    return
  }

  fetch(`${API_BASE}/search?q=${encodeURIComponent(query)}`)
    .then((res) => res.json())
    .then((reports) => {
      updateReportsList(reports)
    })
    .catch((err) => console.error("[Alertrix] Search error:", err))
}

// Filter reports
function filterReports() {
  const category = document.getElementById("categoryFilter").value
  const params = []

  if (category) params.push(`category=${category}`)

  if (currentLocation) {
    params.push(`lat=${currentLocation.lat}`)
    params.push(`lng=${currentLocation.lng}`)
    params.push(`radius=${document.getElementById("radiusInput").value}`)
  }

  const query = params.join("&")
  fetch(`${API_BASE}/search?${query}`)
    .then((res) => res.json())
    .then((reports) => {
      updateReportsList(reports)
    })
    .catch((err) => console.error("[Alertrix] Filter error:", err))
}

// View report details
function viewReportDetails(reportId) {
  fetch(`${API_BASE}/reports/${reportId}`)
    .then((res) => res.json())
    .then((report) => {
      selectedReport = report

      document.getElementById("reportDetailsTitle").textContent = report.title
      const content = `
                <div class="mb-3">
                    <strong>Category:</strong> ${report.category}<br>
                    <strong>Location:</strong> ${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}<br>
                    <strong>Reported:</strong> ${new Date(report.created_at).toLocaleString()}
                </div>
                <p>${report.description}</p>
                ${report.image_url ? `<img src="${report.image_url}" class="img-fluid mb-3" alt="Report image">` : ""}
                <div class="alert alert-info">
                    <strong>Votes:</strong> 👍 ${report.upvotes} | 👎 ${report.downvotes}
                </div>
                ${
                  report.ai_classification
                    ? `
                    <div class="alert alert-warning">
                        <strong>AI Classification:</strong> ${report.ai_classification}<br>
                        <strong>Confidence:</strong> ${(report.confidence * 100).toFixed(0)}%
                        ${report.is_flagged ? '<br><span class="badge bg-warning">Flagged for review</span>' : ""}
                    </div>
                `
                    : ""
                }
            `

      document.getElementById("reportDetailsContent").innerHTML = content

      // Setup vote buttons
      document.getElementById("upvoteBtn").onclick = () => voteReport(reportId, "upvote")
      document.getElementById("downvoteBtn").onclick = () => voteReport(reportId, "downvote")

      const modal = new bootstrap.Modal(document.getElementById("reportDetailsModal"))
      modal.show()
    })
    .catch((err) => console.error("[Alertrix] Error fetching report details:", err))
}

// Vote on report
function voteReport(reportId, voteType) {
  fetch(`${API_BASE}/votes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ report_id: reportId, vote_type: voteType }),
  })
    .then((res) => res.json())
    .then((data) => {
      console.log("[Alertrix] Vote recorded:", data)
      loadReports()
      alert(`Vote recorded! Status: ${data.status}`)
    })
    .catch((err) => console.error("[Alertrix] Vote error:", err))
}

// Register service worker
function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register("/static/js/service-worker.js")
      .then((reg) => console.log("[Alertrix] Service worker registered"))
      .catch((err) => console.error("[Alertrix] Service worker registration failed:", err))
  }
}

// Utility: debounce function
function debounce(fn, delay) {
  let timeoutId
  return (...args) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

function renderLegend(categories) {
  const legendContainer = document.getElementById("legendContainer")
  legendContainer.innerHTML = ""

  categories.forEach((cat) => {
    const legendItem = document.createElement("div")
    legendItem.className = "legend-item"
    legendItem.innerHTML = `
        <span class="legend-emoji">${cat.emoji_icon || "⚠️"}</span>
        <span class="legend-label">${cat.name.charAt(0).toUpperCase() + cat.name.slice(1)}</span>
    `
    legendContainer.appendChild(legendItem)
  })
}