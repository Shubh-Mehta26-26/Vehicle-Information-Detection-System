# 🚗 Vehicle Information Detection System (VIDS)

An automated, intelligent, high-stakes digital surveillance and vehicle intelligence platform. **VIDS** performs **Automatic License Plate Recognition (ALPR)** on vehicle images, identifies registration numbers using a state-of-the-art multi-model processing pipeline, and cross-references details against a local SQLite database for owner verification and security status.

---

## 📌 Project Overview
Developed as a **BCA VI Semester Project** (Bangalore University).
* **College:** Global Institute of Management Sciences, Bangalore
* **Developers:** Balaji Gowda R S & Manya R
* **Project Guide:** Asst. Prof. Sneha R

---

## 🚀 Key Features

| Feature | Description |
| :--- | :--- |
| 📷 **Dual Upload Pipeline** | Drag-and-drop file upload (JPG/PNG/BMP) or capture directly using local webcam feed. |
| 🔍 **Hybrid Plate Localization** | Detects plate regions using **YOLOv8** deep learning localization (`yolov8n-license-plate-localization`) with a highly-tuned **OpenCV contour fallback** (edge detection, morphological filtering, and dynamic aspect-ratio check). |
| 🔠 **Multi-Engine OCR** | Extracts characters via **EasyOCR** (deep learning, GPU-accelerated) with a secondary **PyTesseract** engine fallback. |
| 🩹 **Fuzzy Character Repair** | Includes a parsing engine that maps ambiguous characters (e.g. `O` ↔ `0`, `I` ↔ `1`) and repairs double-line layout splits to maximize matching accuracy for Indian vehicle plates. |
| ⚠️ **Security & Stolen Alerts** | Highlights stolen vehicles immediately in Crimson Alert state and displays local police contact information dynamically. |
| 🗄️ **Database Manager & Logs** | Full CRUD panel to add/delete vehicle details in a local SQLite database, search query logs, and analytics stats. |
| 🎨 **Tactical UI/UX** | Dark-themed Cyber-Minimalist dashboard optimized to reduce night-shift strain, built with modern Glassmorphic components. |

---

## 🛠 Tech Stack

* **Backend Framework:** Python 3.10+ / Flask
* **Image Processing:** OpenCV (`opencv-python`) & Pillow
* **Machine Learning & OCR:** YOLOv8 (`ultralytics`), EasyOCR (`easyocr`), PyTesseract (`tesseract-ocr`)
* **Database:** SQLite3
* **Frontend:** HTML5, CSS3, JavaScript (Vanilla & Tailwind for mockups)

---

## 📁 Repository Structure

```
Balaji/
├── vehicle_detection/       ← Main Application Directory
│   ├── app.py               ← Main Flask application server & recognition pipeline
│   ├── requirements.txt     ← Python package dependencies
│   ├── database/
│   │   └── vehicles.db      ← App database (automatically initialized on startup)
│   ├── static/              ← Web assets (css, js, upload caches, image pipeline)
│   └── templates/           ← Jinja2 templates (index, database view, logs page)
│
├── ui/                      ← Interactive Surveillance Dashboard Designs (Tailwind)
│   ├── Intelligence Analytics/
│   ├── Live_tracking_radar/
│   ├── Plate Database/
│   ├── security_radar_dashboard/
│   └── system logs terminal/
│
└── utility_scripts/         ← Root Utility Scripts
    ├── add_vehicles.py      ← Seed initial mock vehicle registry
    ├── sync_db.py           ← Keep root database and Flask application databases synced
    ├── test_endpoint.py     ← Tests detection endpoint directly
    └── upload_helper.py     ← Locates local download images and loads them for test runs
```

---

## ⚙️ Step-by-Step Installation

### 1. Clone & Set Up Directory
```bash
git clone https://github.com/yourusername/vehicle-information-detection-system.git
cd vehicle-information-detection-system
```

### 2. Install Tesseract OCR (Engine Dependency)
* **Windows:**
  1. Download and run the installer: [UB-Mannheim Tesseract OCR](https://github.com/UB-Mannheim/tesseract/wiki)
  2. Install directory: `C:\Program Files\Tesseract-OCR`
  3. Add `C:\Program Files\Tesseract-OCR` to your System Environment variables **Path**.
* **Linux (Ubuntu/Debian):**
  ```bash
  sudo apt update && sudo apt install tesseract-ocr
  ```
* **macOS:**
  ```bash
  brew install tesseract
  ```

### 3. Create Virtual Environment & Install Packages
```bash
# Create virtual environment
python -m venv venv

# Activate Virtual Environment
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r vehicle_detection/requirements.txt
```

### 4. Initialize Database & Run Flask
```bash
# Seed initial mock data into DB
python add_vehicles.py

# Launch server
python vehicle_detection/app.py
```
Open **[http://127.0.0.1:5000](http://127.0.0.1:5000)** in your web browser.

---

## 🎨 Interactive Dashboards Included
Inside the `ui/` directory, high-fidelity Tailwind CSS monitoring dashboard templates are included to show how VIDS scales up into a command-center ecosystem:
1. **Live Tracking Radar:** Map overlay simulation displaying real-time tracking points.
2. **Security Radar Dashboard:** Visual grid monitoring sectors and traffic alert logs.
3. **Intelligence Analytics:** Density metrics, status counts, and historical search logs.
4. **Plate Database:** Data grid of registered vehicles.
5. **System Logs Terminal:** Shell logging of system diagnostics and network speeds.
