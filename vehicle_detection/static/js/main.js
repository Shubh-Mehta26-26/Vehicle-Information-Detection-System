// ── VIDS – main.js Upgraded Logic ──

const dropZone    = document.getElementById('dropZone');
const fileInput   = document.getElementById('fileInput');
const previewBox  = document.getElementById('previewBox');
const previewImg  = document.getElementById('previewImg');
const clearBtn    = document.getElementById('clearBtn');
const detectBtn   = document.getElementById('detectBtn');
const resultBox   = document.getElementById('resultBox');
const loadingOverlay = document.getElementById('loadingOverlay');
const manualInput = document.getElementById('manualInput');
const manualSearchBtn = document.getElementById('manualSearchBtn');

// Webcam Elements
const toggleUpload = document.getElementById('toggleUpload');
const toggleWebcam = document.getElementById('toggleWebcam');
const webcamZone   = document.getElementById('webcamZone');
const webcamVideo  = document.getElementById('webcamVideo');
const shutterBtn   = document.getElementById('shutterBtn');

let selectedFile = null;
let webcamStream = null;
let activeMode = 'upload'; // 'upload' or 'webcam'

// ── Toggle Modes ──
toggleUpload.addEventListener('click', () => switchMode('upload'));
toggleWebcam.addEventListener('click', () => switchMode('webcam'));

function switchMode(mode) {
  if (mode === activeMode) return;
  activeMode = mode;

  toggleUpload.classList.toggle('active', mode === 'upload');
  toggleWebcam.classList.toggle('active', mode === 'webcam');

  if (mode === 'upload') {
    stopWebcam();
    webcamZone.classList.add('hidden');
    dropZone.classList.remove('hidden');
    if (selectedFile) previewBox.classList.remove('hidden');
    detectBtn.classList.remove('hidden');
    detectBtn.disabled = !selectedFile;
  } else {
    // Reset file uploads
    previewBox.classList.add('hidden');
    dropZone.classList.add('hidden');
    detectBtn.classList.add('hidden');
    startWebcam();
  }
}

async function startWebcam() {
  webcamZone.classList.remove('hidden');
  try {
    webcamStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }
    });
    webcamVideo.srcObject = webcamStream;
  } catch (err) {
    console.error('Camera stream error:', err);
    alert('Webcam access was denied or is unavailable. Falling back to File Upload mode.');
    switchMode('upload');
  }
}

function stopWebcam() {
  if (webcamStream) {
    webcamStream.getTracks().forEach(track => track.stop());
    webcamStream = null;
  }
  webcamVideo.srcObject = null;
}

// Shutter Snapshot Capture
shutterBtn.addEventListener('click', () => {
  if (!webcamStream) return;
  const canvas = document.createElement('canvas');
  canvas.width = webcamVideo.videoWidth || 640;
  canvas.height = webcamVideo.videoHeight || 480;
  const ctx = canvas.getContext('2d');
  
  // Mirror frame for natural visual look
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(webcamVideo, 0, 0, canvas.width, canvas.height);
  
  const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
  scanBase64Image(dataUrl);
});

async function scanBase64Image(base64Data) {
  showLoading(true);
  try {
    const res = await fetch('/detect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64Data })
    });
    const data = await res.json();
    renderResult(data);
    refreshAnalytics(); // Update stats charts when scanned!
  } catch (err) {
    renderError('Server error scanning frame.');
  } finally {
    showLoading(false);
  }
}

// ── Drag & Drop ──
dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', e => {
  e.preventDefault();
  dropZone.classList.add('drag-over');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', e => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');
  const f = e.dataTransfer.files[0];
  if (f) handleFile(f);
});

fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) handleFile(fileInput.files[0]);
});

function handleFile(file) {
  selectedFile = file;
  const url = URL.createObjectURL(file);
  previewImg.src = url;
  previewBox.classList.remove('hidden');
  dropZone.classList.add('hidden');
  detectBtn.disabled = false;
}

clearBtn.addEventListener('click', () => {
  selectedFile = null;
  fileInput.value = '';
  previewBox.classList.add('hidden');
  dropZone.classList.remove('hidden');
  detectBtn.disabled = true;
  resetResult();
});

// ── Detect Button Trigger ──
detectBtn.addEventListener('click', async () => {
  if (!selectedFile) return;
  const formData = new FormData();
  formData.append('file', selectedFile);
  showLoading(true);
  try {
    const res = await fetch('/detect', { method: 'POST', body: formData });
    const data = await res.json();
    renderResult(data);
    refreshAnalytics(); // Refresh dashboard charts!
  } catch(err) {
    renderError('Server error. Make sure the Flask app is running.');
  } finally {
    showLoading(false);
  }
});

// ── Manual Search ──
manualSearchBtn.addEventListener('click', doManualSearch);
manualInput.addEventListener('keydown', e => { if (e.key === 'Enter') doManualSearch(); });

async function doManualSearch() {
  const plate = manualInput.value.trim();
  if (!plate) return;
  showLoading(true);
  try {
    const res = await fetch('/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plate })
    });
    const data = await res.json();
    renderResult(data);
    refreshAnalytics();
  } catch(err) {
    renderError('Server error.');
  } finally {
    showLoading(false);
  }
}

// ── Render Result ──
function renderResult(data) {
  if (!data.success && !data.plate_number) {
    renderError(data.error || 'Detection failed.');
    return;
  }

  const plate   = data.plate_number || '—';
  const found   = data.vehicle_found;
  const info    = data.vehicle_info;
  const imgPath = data.annotated_path || data.image_path;
  const pipeline = data.pipeline || {};

  let statusBadge = found
    ? `<span style="color:var(--green);font-family:var(--font-mono);font-size:12px;">● FOUND IN DATABASE</span>`
    : `<span style="color:var(--amber);font-family:var(--font-mono);font-size:12px;">● NOT FOUND</span>`;

  let stolenAlert = '';
  let policeBlock = '';
  let trackerMapBlock = '';
  
  if (found && info && info.status === 'Stolen') {
    stolenAlert = `<div class="alert-stolen">⚠ STOLEN VEHICLE ALERT — Contact authorities immediately!</div>`;
    
    // Add radar tracking map layout placeholder
    trackerMapBlock = `
      <div class="police-map-container">
        <div style="font-size:11px;color:var(--text-dim);padding:6px 10px;background:var(--surface2);border-bottom:1px solid rgba(255,61,61,0.25);">
          🛰️ LIVE RECOVERY RADAR — GPS DISPATCH VECTOR
        </div>
        <div id="policeMap" class="police-map"></div>
      </div>
    `;
  }
  
  if (found && info && info.status === 'Stolen' && data.police_contact) {
    policeBlock = `<div class="police-contact">
      <div class="info-label">Nearest Police Station</div>
      <div class="info-value">${esc(data.police_contact.station)}</div>
      <div class="info-label">Emergency Number</div>
      <div class="info-value police-phone">${esc(data.police_contact.phone)}</div>
      <a href="tel:${esc(data.police_contact.phone)}" class="btn-call" data-phone="${esc(data.police_contact.phone)}">Call Police</a>
    </div>`;
  }

  let infoGrid = '';
  if (found && info) {
    const statusClass = info.status === 'Stolen' ? 'status-stolen' : 'status-active';
    infoGrid = `
      <div class="info-grid">
        <div class="info-item"><div class="info-label">Owner Name</div><div class="info-value">${esc(info.owner_name)}</div></div>
        <div class="info-item"><div class="info-label">Vehicle Type</div><div class="info-value">${esc(info.vehicle_type)}</div></div>
        <div class="info-item"><div class="info-label">Vehicle Model</div><div class="info-value">${esc(info.vehicle_model)}</div></div>
        <div class="info-item"><div class="info-label">Color</div><div class="info-value">${esc(info.vehicle_color)}</div></div>
        <div class="info-item"><div class="info-label">Registration Date</div><div class="info-value">${esc(info.registration_date)}</div></div>
        <div class="info-item"><div class="info-label">Status</div><div class="info-value ${statusClass}">${esc(info.status)}</div></div>
        <div class="info-item"><div class="info-label">Phone</div><div class="info-value">${esc(info.phone)}</div></div>
        <div class="info-item"><div class="info-label">Address</div><div class="info-value">${esc(info.address)}</div></div>
      </div>`;
  } else if (!found) {
    infoGrid = `<div class="alert-not-found">⚠ No matching record found in the database for this plate number.</div>`;
  }

  let imageSection = '';
  if (imgPath) {
    imageSection = `
      <div class="result-image">
        <div class="result-image-label">Processed Image</div>
        <img src="${imgPath}" alt="Vehicle Image">
      </div>`;
  }

  // Generate OpenCV Pipeline visualizer if steps are available
  let pipelineSection = '';
  if (pipeline && Object.keys(pipeline).length > 0) {
    pipelineSection = `
      <div class="pipeline-gallery">
        <div class="pipeline-title">🔍 OpenCV Pipeline Step Visualizer</div>
        <div class="pipeline-tabs">
          <button class="pipeline-tab active" data-step="original">Original</button>
          <button class="pipeline-tab" data-step="gray">Grayscale</button>
          <button class="pipeline-tab" data-step="blur">Gaussian Blur</button>
          <button class="pipeline-tab" data-step="edges">Canny Edges</button>
          ${pipeline.cropped ? `<button class="pipeline-tab" data-step="cropped">Cropped Plate</button>` : ''}
        </div>
        <div class="pipeline-viewport">
          <img id="pipelineViewerImg" src="${pipeline.original}" alt="Pipeline step image">
          <div id="pipelineViewerCaption" class="pipeline-caption">Original uploaded vehicle frame.</div>
        </div>
      </div>
    `;
  }

  let errorNote = '';
  if (!data.success && data.error) {
    errorNote = `<div class="alert-not-found" style="border-color:var(--red);color:var(--red);">
      ⚠ ${esc(data.error)}</div>`;
  }

  resultBox.innerHTML = `
    <div class="result-content">
      ${stolenAlert}
      <div class="result-plate">
        <div>
          <div style="font-size:11px;color:var(--text-dim);text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">Detected Plate</div>
          <div class="plate-detected">${esc(plate)}</div>
        </div>
        ${statusBadge}
      </div>
      ${errorNote}
      ${infoGrid}
      ${policeBlock}
      ${trackerMapBlock}
      ${imageSection}
      ${pipelineSection}
    </div>`;

  // 1. Initialize Pipeline Visualizer tabs listeners
  if (pipeline && Object.keys(pipeline).length > 0) {
    const tabs = resultBox.querySelectorAll('.pipeline-tab');
    const viewer = resultBox.querySelector('#pipelineViewerImg');
    const caption = resultBox.querySelector('#pipelineViewerCaption');
    
    const descriptions = {
      original: "Original uploaded vehicle image frame.",
      gray: "Grayscale conversion: removes hue and saturation to focus purely on pixel intensities.",
      blur: "Gaussian Blur: suppresses high-frequency image noise to prepare for edge outlines.",
      edges: "Canny Edges: detects sharp changes in intensity gradients to highlight structural boundaries.",
      cropped: "Cropped License Plate Region: extracted plate crop using quadrilateral contour bounding boxes."
    };

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const step = tab.dataset.step;
        viewer.src = pipeline[step];
        caption.textContent = descriptions[step] || "";
      });
    });
  }

  // 2. Initialize Leaflet GPS Dispatch Map if Stolen
  if (found && info && info.status === 'Stolen') {
    setTimeout(() => {
      initRecoveryRadarMap(info.address);
    }, 100);
  }
}

// ── Leaflet Radar Tracking Map Initializer ──
function initRecoveryRadarMap(address) {
  const mapElement = document.getElementById('policeMap');
  if (!mapElement) return;

  // Coordinate mapping based on state addresses
  const coordsMap = {
    karnataka: [12.9716, 77.5946],      // Bangalore
    'tamil nadu': [13.0827, 80.2707],   // Chennai
    maharashtra: [19.0760, 72.8777],    // Mumbai
    telangana: [17.3850, 78.4867],      // Hyderabad
    'andhra pradesh': [16.5062, 80.6480] // Vijayawada
  };

  let targetCoords = [12.9716, 77.5946]; // default Bangalore
  const addrLower = address.toLowerCase();
  for (const state in coordsMap) {
    if (addrLower.includes(state)) {
      targetCoords = coordsMap[state];
      break;
    }
  }

  // Initialize map
  const map = L.map('policeMap', {
    zoomControl: false,
    attributionControl: false
  }).setView(targetCoords, 13);

  // Dark-themed tiles
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 20
  }).addTo(map);

  // Stolen vehicle location marker
  const vehicleIcon = L.divIcon({
    html: `<div style="font-size: 24px; filter: drop-shadow(0 0 6px red);">🚗</div>`,
    className: 'custom-vehicle-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
  L.marker(targetCoords, { icon: vehicleIcon }).addTo(map);

  // Pulsing stolen radar ring
  const pulseCircle = L.circle(targetCoords, {
    color: '#ff3d3d',
    fillColor: '#ff3d3d',
    fillOpacity: 0.15,
    radius: 350
  }).addTo(map);

  // Pulse animation using interval
  let radius = 350;
  let expanding = true;
  setInterval(() => {
    if (expanding) {
      radius += 10;
      if (radius >= 650) expanding = false;
    } else {
      radius -= 10;
      if (radius <= 350) expanding = true;
    }
    pulseCircle.setRadius(radius);
  }, 40);

  // Spawn police cruiser at offset and animate sweep towards vehicle
  const startOffset = [0.008, -0.01];
  const policeStartCoords = [targetCoords[0] + startOffset[0], targetCoords[1] + startOffset[1]];
  
  const policeIcon = L.divIcon({
    html: `<div style="font-size: 24px; filter: drop-shadow(0 0 6px #00c8ff);">🚓</div>`,
    className: 'custom-police-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
  const policeMarker = L.marker(policeStartCoords, { icon: policeIcon }).addTo(map);

  // Draw dispatch route line
  const routeLine = L.polyline([policeStartCoords, targetCoords], {
    color: '#00c8ff',
    weight: 3,
    dashArray: '5, 8',
    opacity: 0.75
  }).addTo(map);

  // Smooth Interpolation Sweep
  let startTime = null;
  const duration = 4000; // 4 seconds sweep

  function animatePolice(timestamp) {
    if (!startTime) startTime = timestamp;
    const progress = Math.min((timestamp - startTime) / duration, 1);
    
    // Linear interpolation
    const currentLat = policeStartCoords[0] + (targetCoords[0] - policeStartCoords[0]) * progress;
    const currentLng = policeStartCoords[1] + (targetCoords[1] - policeStartCoords[1]) * progress;
    
    policeMarker.setLatLng([currentLat, currentLng]);

    if (progress < 1) {
      requestAnimationFrame(animatePolice);
    } else {
      // Police arrived alert toast!
      const toast = document.createElement('div');
      toast.className = 'call-toast';
      toast.style.borderColor = 'var(--green)';
      toast.textContent = '🚨 DISPATCH UPDATE: First responder cruiser arrived at intercept grid.';
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 4000);
    }
  }

  requestAnimationFrame(animatePolice);
}

function renderError(msg) {
  resultBox.innerHTML = `
    <div class="result-content">
      <div class="alert-not-found" style="border-color:var(--red);color:var(--red);">⚠ ${esc(msg)}</div>
    </div>`;
}

function resetResult() {
  resultBox.innerHTML = `
    <div class="result-placeholder">
      <div class="placeholder-icon">🚘</div>
      <p>Detection results will appear here</p>
      <p class="placeholder-sub">Upload an image or search by plate number</p>
    </div>`;
}

function showLoading(show) {
  loadingOverlay.classList.toggle('hidden', !show);
}

// ── Call dispatch simulation ──
resultBox.addEventListener('click', event => {
  const target = event.target;
  if (target.classList.contains('btn-call')) {
    event.preventDefault();
    const phone = target.dataset.phone;
    if (!phone) return;
    const policeCard = target.closest('.police-contact');
    if (!policeCard) return;

    target.classList.add('calling');
    const callIndicator = document.createElement('div');
    callIndicator.className = 'calling-indicator';
    callIndicator.innerHTML = `
      <div class="call-dot"></div>
      <div class="call-text">Calling ${phone}…</div>
    `;
    policeCard.appendChild(callIndicator);

    setTimeout(() => {
      target.classList.remove('calling');
      callIndicator.remove();
      const toast = document.createElement('div');
      toast.className = 'call-toast';
      toast.textContent = 'Police arriving to your location, please stay in touch.';
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 4000);
      setTimeout(() => {
        window.location.href = `tel:${phone}`;
      }, 1500);
    }, 5000);
  }
});

function esc(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── Chart.js Dashboards logic ──
let typeChartInstance = null;
let statusChartInstance = null;
let historyChartInstance = null;

async function refreshAnalytics() {
  try {
    const res = await fetch('/stats_data');
    const stats = await res.json();
    
    renderCharts(stats);
  } catch(err) {
    console.error('Failed to load chart analytics data:', err);
  }
}

function renderCharts(stats) {
  // Chart Colors (harmonious custom neon theme)
  const typesColors = ['#00c8ff', '#0080ff', '#00e676', '#ffaa00', '#ab47bc'];
  const statusColors = ['#00e676', '#ff3d3d'];
  
  const textDarkTheme = '#6b7a99';
  const gridBorder = '#1d263b';

  // 1. Vehicle Type Doughnut Chart
  const ctxType = document.getElementById('typeChart').getContext('2d');
  const typeLabels = Object.keys(stats.types);
  const typeValues = Object.values(stats.types);

  if (typeChartInstance) typeChartInstance.destroy();
  typeChartInstance = new Chart(ctxType, {
    type: 'doughnut',
    data: {
      labels: typeLabels,
      datasets: [{
        data: typeValues,
        backgroundColor: typesColors,
        borderWidth: 1,
        borderColor: '#111520'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: { color: textDarkTheme, font: { family: 'Exo 2', size: 11 } }
        }
      }
    }
  });

  // 2. Status Pie Chart
  const ctxStatus = document.getElementById('statusChart').getContext('2d');
  const statusLabels = Object.keys(stats.status);
  const statusValues = Object.values(stats.status);

  if (statusChartInstance) statusChartInstance.destroy();
  statusChartInstance = new Chart(ctxStatus, {
    type: 'pie',
    data: {
      labels: statusLabels,
      datasets: [{
        data: statusValues,
        backgroundColor: statusColors,
        borderWidth: 1,
        borderColor: '#111520'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: { color: textDarkTheme, font: { family: 'Exo 2', size: 11 } }
        }
      }
    }
  });

  // 3. Search History Line/Bar Chart
  const ctxHistory = document.getElementById('historyChart').getContext('2d');
  const historyLabels = Object.keys(stats.history);
  const historyValues = Object.values(stats.history);

  if (historyChartInstance) historyChartInstance.destroy();
  historyChartInstance = new Chart(ctxHistory, {
    type: 'bar',
    data: {
      labels: historyLabels,
      datasets: [{
        label: 'Queries',
        data: historyValues,
        backgroundColor: 'rgba(0, 200, 255, 0.25)',
        borderColor: '#00c8ff',
        borderWidth: 2,
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          grid: { color: gridBorder },
          ticks: { color: textDarkTheme, font: { family: 'Share Tech Mono' } }
        },
        y: {
          grid: { color: gridBorder },
          ticks: { color: textDarkTheme, font: { family: 'Share Tech Mono' } }
        }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });
}

// Run analytics rendering on startup!
document.addEventListener('DOMContentLoaded', () => {
  refreshAnalytics();
});
