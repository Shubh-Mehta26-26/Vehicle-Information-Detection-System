# 🚗 Vehicle Information Detection System (VIDS)

**BCA VI Semester Project** — Global Institute of Management Sciences, Bangalore University  
**Students:** Balaji Gowda R S (U03DD23S0032) | Manya R (U03DD23S0041)  
**Guide:** Asst. Prof. Sneha R

---

## 📌 Project Overview

An automated system that detects vehicle license plates from images using OpenCV + Tesseract OCR, then retrieves owner/registration details from a SQLite database. Built with Python (Flask) and a dark-themed web UI.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.10+, Flask |
| Image Processing | OpenCV (`cv2`) |
| OCR | Tesseract OCR + pytesseract |
| Database | SQLite3 |
| Frontend | HTML5, CSS3, Vanilla JS |
| Dev Environment | VS Code |

---

## 📁 Project Structure

```
vehicle_detection/
├── app.py                  ← Main Flask application
├── requirements.txt        ← Python dependencies
├── README.md
├── database/
│   └── vehicles.db         ← SQLite database (auto-created on first run)
├── static/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── main.js
│   └── uploads/            ← Uploaded vehicle images (auto-created)
└── templates/
    ├── index.html           ← Detection page
    ├── database.html        ← Vehicle database management
    └── logs.html            ← Search history logs
```

---

## ⚙️ Step-by-Step Setup in VS Code

### Step 1 — Install Python
Download and install Python 3.10 or newer from https://www.python.org/downloads/  
✅ During install, check **"Add Python to PATH"**

### Step 2 — Install Tesseract OCR

**Windows:**
1. Download installer from: https://github.com/UB-Mannheim/tesseract/wiki
2. Run the installer (default path: `C:\Program Files\Tesseract-OCR\tesseract.exe`)
3. After install, add to PATH:
   - Search "Environment Variables" in Start menu
   - Under System Variables → Path → New → `C:\Program Files\Tesseract-OCR`

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install tesseract-ocr
```

**macOS:**
```bash
brew install tesseract
```

### Step 3 — Open Project in VS Code
1. Open VS Code
2. File → Open Folder → select the `vehicle_detection` folder
3. Open the integrated terminal: **Terminal → New Terminal** (or `Ctrl + \``)

### Step 4 — Create a Virtual Environment (Recommended)
In the VS Code terminal:
```bash
# Create virtual environment
python -m venv venv

# Activate it:
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate
```
You should see `(venv)` at the start of the terminal prompt.

### Step 5 — Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 6 — Run the Application
```bash
python app.py
```

You should see:
```
==================================================
  Vehicle Information Detection System
  Running at: http://127.0.0.1:5000
==================================================
```

### Step 7 — Open in Browser
Go to: **http://127.0.0.1:5000**

---

## 🔧 VS Code Extensions (Recommended)

Install these from the Extensions panel (`Ctrl+Shift+X`):
- **Python** (by Microsoft) — syntax highlighting, IntelliSense
- **Pylance** — type checking
- **SQLite Viewer** — view vehicles.db visually

---

## 🚀 Features

| Feature | Description |
|---------|-------------|
| 📷 Image Upload | Upload vehicle photo (JPG/PNG/BMP) |
| 🔍 OCR Detection | Detects & reads license plate using OpenCV + Tesseract |
| 🗄️ Database Lookup | Matches plate to owner/vehicle details |
| ⚠️ Stolen Alert | Highlights stolen vehicles in red |
| 🔎 Manual Search | Search by typing plate number directly |
| ➕ Add Vehicle | Add new records to the database |
| 🗑️ Delete Vehicle | Remove records from the database |
| 📋 Search Logs | History of all detection queries |

---

## 🔢 Pre-loaded Sample Plates (for testing)

Type these in the **Manual Search** box to test instantly:

| Plate | Owner | Status |
|-------|-------|--------|
| KA01AB1234 | Rajesh Kumar | Active |
| KA02CD5678 | Priya Sharma | Active |
| TN01GH3456 | Suresh Naidu | Active |
| MH02IJ7890 | Meena Joshi | Active |
| KA01XY9999 | — | **STOLEN** |

---

## 🖼️ Tips for Image Detection (OCR)

For best results, upload images where:
- The license plate is clearly visible and well-lit
- The plate occupies a reasonable portion of the image
- Characters are not blurred or tilted heavily

If OCR can't detect the plate automatically, use **Manual Search** instead.

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| `ModuleNotFoundError: flask` | Run `pip install -r requirements.txt` |
| `pytesseract.TesseractNotFoundError` | Tesseract not installed or not in PATH — see Step 2 |
| `cv2 not found` | Run `pip install opencv-python` |
| Port 5000 in use | Change `app.run(port=5001)` in app.py |
| Database not created | Make sure `database/` folder exists or let app.py create it |

---

## 📚 References

1. Gonzalez & Woods – *Digital Image Processing*, Pearson
2. OpenCV Documentation – https://opencv.org
3. Tesseract OCR – https://github.com/tesseract-ocr
4. Flask Documentation – https://flask.palletsprojects.com
