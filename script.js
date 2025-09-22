// ======================
// AeroAid Frontend Simulation Script
// ======================

// DOM elements
const fileInput = document.getElementById('fileInput');
const chooseBtn = document.getElementById('chooseBtn');
const uploadOverlay = document.getElementById('uploadOverlay');
const previewImg = document.getElementById('previewImg');

const controls = document.getElementById('controls');
const toggleGridBtn = document.getElementById('toggleGrid');
const simulateBtn = document.getElementById('simulate');
const sendBackendBtn = document.getElementById('sendBackend');
const gridXInput = document.getElementById('gridX');
const gridYInput = document.getElementById('gridY');
const alertsList = document.getElementById('alertsList');
const downloadBtn = document.getElementById('downloadAnnotated');
const exportCSVBtn = document.getElementById('exportCSV');
const mainCanvas = document.getElementById('mainCanvas');
const ctx = mainCanvas.getContext('2d');
const card = document.getElementById('card');

let showGrid = true;
let simulatedAlerts = [];

// ======================
// File selection & preview
// ======================

// Click "Choose Files"
chooseBtn.addEventListener('click', () => {
  fileInput.click();
});

// When file chosen
fileInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      previewImg.onload = () => {
        previewImg.classList.remove('hidden');
        uploadOverlay.classList.add('hidden');
        controls.classList.remove('hidden');
        drawImageOnCanvas(previewImg);
      };
      previewImg.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
});

// Drag & drop support
card.addEventListener('dragover', (e) => {
  e.preventDefault();
  card.style.border = "2px dashed #fff";
});
card.addEventListener('dragleave', () => {
  card.style.border = "none";
});
card.addEventListener('drop', (e) => {
  e.preventDefault();
  card.style.border = "none";
  const file = e.dataTransfer.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      previewImg.onload = () => {
        previewImg.classList.remove('hidden');
        uploadOverlay.classList.add('hidden');
        controls.classList.remove('hidden');
        drawImageOnCanvas(previewImg);
      };
      previewImg.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
});

// ======================
// Canvas Drawing Functions
// ======================

// Draw uploaded image on canvas
function drawImageOnCanvas(img) {
  // Set canvas pixel size to match image
  mainCanvas.width = img.naturalWidth;
  mainCanvas.height = img.naturalHeight;

  // Clear previous
  ctx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);

  // Draw image
  ctx.drawImage(img, 0, 0, mainCanvas.width, mainCanvas.height);

  // Draw grid & anomalies
  if (showGrid) drawGrid();
  drawAnomalies();
}

// Draw grid overlay
function drawGrid() {
  const rows = parseInt(gridYInput.value);
  const cols = parseInt(gridXInput.value);
  const wStep = mainCanvas.width / cols;
  const hStep = mainCanvas.height / rows;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1;

  for (let i = 1; i < cols; i++) {
    ctx.beginPath();
    ctx.moveTo(i * wStep, 0);
    ctx.lineTo(i * wStep, mainCanvas.height);
    ctx.stroke();
  }
  for (let i = 1; i < rows; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * hStep);
    ctx.lineTo(mainCanvas.width, i * hStep);
    ctx.stroke();
  }
}

// Draw simulated anomalies with crowd conflict arrows
function drawAnomalies() {
  const rows = parseInt(gridYInput.value);
  const cols = parseInt(gridXInput.value);
  const wStep = mainCanvas.width / cols;
  const hStep = mainCanvas.height / rows;

  simulatedAlerts.forEach(alert => {
    const x0 = alert.col * wStep;
    const y0 = alert.row * hStep;

    // Red semi-transparent overlay
    ctx.fillStyle = 'rgba(255,0,0,0.3)';
    ctx.fillRect(x0, y0, wStep, hStep);

    // Draw arrows to simulate crowd flow with conflicts
    const numArrows = Math.floor(Math.random() * 5) + 3; // 3-7 arrows
    const mainDirection = Math.random() * Math.PI * 2; // main crowd flow

    for (let i = 0; i < numArrows; i++) {
      const startX = x0 + Math.random() * wStep;
      const startY = y0 + Math.random() * hStep;

      // Some arrows follow main flow, some conflict
      let angle = mainDirection;
      if (Math.random() < 0.4) angle += Math.PI; // 40% chance opposite

      const length = Math.random() * (wStep / 3) + 10;
      const endX = startX + Math.cos(angle) * length;
      const endY = startY + Math.sin(angle) * length;

      // Draw arrow line
      ctx.strokeStyle = 'rgba(255,0,0,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Draw arrowhead
      const headLength = 6;
      const headAngle = Math.PI / 6;
      ctx.beginPath();
      ctx.moveTo(endX, endY);
      ctx.lineTo(
        endX - headLength * Math.cos(angle - headAngle),
        endY - headLength * Math.sin(angle - headAngle)
      );
      ctx.lineTo(
        endX - headLength * Math.cos(angle + headAngle),
        endY - headLength * Math.sin(angle + headAngle)
      );
      ctx.lineTo(endX, endY);
      ctx.fillStyle = 'rgba(255,0,0,0.8)';
      ctx.fill();
    }
  });
}

// ======================
// Alerts Simulation
// ======================

// Generate fake alerts
function generateFakeAlerts() {
  simulatedAlerts = [];
  const rows = parseInt(gridYInput.value);
  const cols = parseInt(gridXInput.value);
  const numAlerts = Math.floor(Math.random() * 5) + 1; // 1-5 alerts
  for (let i = 0; i < numAlerts; i++) {
    const row = Math.floor(Math.random() * rows);
    const col = Math.floor(Math.random() * cols);
    simulatedAlerts.push({ row, col, message: `High congestion at R${row + 1}C${col + 1}` });
  }
}

// Update alerts panel in HTML
function updateAlertsPanel() {
  alertsList.innerHTML = '';
  if (simulatedAlerts.length === 0) {
    alertsList.innerHTML = '<div class="muted">No alerts yet — upload an image to start.</div>';
    return;
  }
  simulatedAlerts.forEach(alert => {
    const div = document.createElement('div');
    div.className = 'alert-item';
    div.textContent = alert.message;
    alertsList.appendChild(div);
  });
}

// ======================
// Button Handlers
// ======================

// Simulate backend processing
simulateBtn.addEventListener('click', () => {
  if (!previewImg.src) return alert('Please upload an image first.');
  generateFakeAlerts();
  drawImageOnCanvas(previewImg);
  updateAlertsPanel();
});

// Toggle grid visibility
toggleGridBtn.addEventListener('click', () => {
  showGrid = !showGrid;
  if (previewImg.src) drawImageOnCanvas(previewImg);
});

// Download annotated image
downloadBtn.addEventListener('click', () => {
  if (!previewImg.src) return alert('No image to download.');
  const link = document.createElement('a');
  link.download = 'annotated_image.png';
  link.href = mainCanvas.toDataURL('image/png');
  link.click();
});

// Export alerts as CSV
exportCSVBtn.addEventListener('click', () => {
  if (simulatedAlerts.length === 0) return alert('No alerts to export.');
  let csvContent = 'row,col,message\n';
  simulatedAlerts.forEach(alert => {
    csvContent += `${alert.row + 1},${alert.col + 1},${alert.message}\n`;
  });
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'alerts.csv';
  link.click();
});
