// Initialize map (Pune)
var map = L.map('map').setView([18.5204, 73.8567], 13);

// Tile layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
}).addTo(map);

// Sidebar toggle
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");

menuBtn.addEventListener("click", () => {
    sidebar.classList.toggle("active");
});

// Marker cluster group
var markers = L.markerClusterGroup();

// Sample data (you can replace with API later)
var hospitals = [
    { name: "Hospital 1", coords: [18.52, 73.85] },
    { name: "Hospital 2", coords: [18.53, 73.87] }
];

var parks = [
    { name: "Park 1", coords: [18.51, 73.84] },
    { name: "Park 2", coords: [18.54, 73.86] }
];

// Layer groups
var hospitalLayer = L.layerGroup();
var parkLayer = L.layerGroup();

// Add hospital markers
hospitals.forEach(h => {
    L.marker(h.coords).bindPopup("🏥 " + h.name).addTo(hospitalLayer);
});

// Add park markers
parks.forEach(p => {
    L.marker(p.coords).bindPopup("🌳 " + p.name).addTo(parkLayer);
});

// Add to cluster
markers.addLayer(hospitalLayer);
markers.addLayer(parkLayer);
map.addLayer(markers);

// Toggle filters
document.getElementById("hospitalToggle").addEventListener("change", function () {
    if (this.checked) {
        map.addLayer(hospitalLayer);
    } else {
        map.removeLayer(hospitalLayer);
    }
});

document.getElementById("ParkToggle").addEventListener("change", function () {
    if (this.checked) {
        map.addLayer(parkLayer);
    } else {
        map.removeLayer(parkLayer);
    }
});

// Search (basic using Nominatim API)
document.getElementById("searchBox").addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        let query = this.value;

        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}`)
            .then(res => res.json())
            .then(data => {
                if (data.length > 0) {
                    let lat = data[0].lat;
                    let lon = data[0].lon;

                    map.setView([lat, lon], 14);
                    L.marker([lat, lon])
                        .addTo(map)
                        .bindPopup("📍 " + query)
                        .openPopup();
                } else {
                    alert("Location not found");
                }
            });
    }
});

// Draw tools
var drawnItems = new L.FeatureGroup();
map.addLayer(drawnItems);

var drawControl = new L.Control.Draw({
    edit: {
        featureGroup: drawnItems
    }
});
map.addControl(drawControl);

map.on(L.Draw.Event.CREATED, function (event) {
    var layer = event.layer;
    drawnItems.addLayer(layer);
});

// Distance measurement (simple)
let measuring = false;
let points = [];

document.getElementById("distanceBtn").addEventListener("click", () => {
    measuring = !measuring;
    points = [];
    alert("Click two points on map to measure distance");
});

map.on("click", function (e) {
    if (!measuring) return;

    points.push(e.latlng);

    if (points.length === 2) {
        let distance = map.distance(points[0], points[1]) / 1000; // km

        L.polyline(points, { color: 'red' }).addTo(map);

        L.popup()
            .setLatLng(points[1])
            .setContent("Distance: " + distance.toFixed(2) + " km")
            .openOn(map);

        measuring = false;
    }
});

// Draw button (activate draw mode)
document.getElementById("drawBtn").addEventListener("click", () => {
    alert("Use drawing tools on map (top-left)");
});