from flask import Flask, render_template, request, jsonify, redirect, url_for, send_from_directory
import os
import cv2
import numpy as np
import pytesseract
import sqlite3
import re
import base64
from datetime import datetime
from werkzeug.utils import secure_filename

# Ensure working directory is the script directory
os.chdir(os.path.dirname(os.path.abspath(__file__)))

# Auto-detect Tesseract executable on Windows if it is installed but not on PATH
if os.name == 'nt':
    possible_tesseract_paths = [
        r'C:\Program Files\Tesseract-OCR\tesseract.exe',
        r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe'
    ]
    for path in possible_tesseract_paths:
        if os.path.exists(path):
            pytesseract.pytesseract.tesseract_cmd = path
            break

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = 'static/uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# ──────────────────────────────────────────────
# DATABASE SETUP
# ──────────────────────────────────────────────
def init_db():
    conn = sqlite3.connect('database/vehicles.db')
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS vehicles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            registration_number TEXT UNIQUE NOT NULL,
            owner_name TEXT NOT NULL,
            vehicle_type TEXT NOT NULL,
            vehicle_model TEXT NOT NULL,
            vehicle_color TEXT NOT NULL,
            registration_date TEXT NOT NULL,
            address TEXT NOT NULL,
            phone TEXT NOT NULL,
            status TEXT DEFAULT 'Active'
        )
    ''')
    c.execute('''
        CREATE TABLE IF NOT EXISTS search_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            plate_number TEXT,
            search_time TEXT,
            found INTEGER,
            image_path TEXT
        )
    ''')
    # Insert sample data
    sample_vehicles = [
        ('KA01AB1234', 'Rajesh Kumar', 'Car', 'Maruti Swift', 'White', '2020-06-15', 'Bangalore, Karnataka', '9876543210', 'Active'),
        ('KA02CD5678', 'Priya Sharma', 'SUV', 'Hyundai Creta', 'Silver', '2021-03-22', 'Mysore, Karnataka', '9123456789', 'Active'),
        ('KA03EF9012', 'Amit Patel', 'Bike', 'Honda Activa', 'Black', '2019-11-10', 'Hubli, Karnataka', '9988776655', 'Active'),
        ('TN01GH3456', 'Suresh Naidu', 'Car', 'Toyota Innova', 'Blue', '2018-08-05', 'Chennai, Tamil Nadu', '9871234560', 'Active'),
        ('MH02IJ7890', 'Meena Joshi', 'Car', 'Honda City', 'Red', '2022-01-18', 'Mumbai, Maharashtra', '8765432109', 'Active'),
        ('KA04KL2345', 'Deepak Rao', 'Truck', 'Tata 407', 'Yellow', '2017-05-30', 'Mangalore, Karnataka', '7654321098', 'Active'),
        ('AP05MN6789', 'Lakshmi Devi', 'Car', 'Kia Seltos', 'White', '2023-02-14', 'Hyderabad, Telangana', '9900112233', 'Active'),
        ('KA01XY9999', 'STOLEN VEHICLE', 'Car', 'Unknown', 'Black', '2015-01-01', 'Unknown', '0000000000', 'Stolen'),
    ]
    c.executemany('''
        INSERT OR IGNORE INTO vehicles 
        (registration_number, owner_name, vehicle_type, vehicle_model, vehicle_color, registration_date, address, phone, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', sample_vehicles)
    conn.commit()
    conn.close()

# ──────────────────────────────────────────────
# IMAGE PROCESSING & OCR
# ──────────────────────────────────────────────
def preprocess_image(image_path):
    """Process image and return preprocessed versions for OCR."""
    img = cv2.imread(image_path)
    if img is None:
        return None, None, None
    
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    _, thresh = cv2.threshold(blur, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    return img, gray, thresh

def detect_license_plate(image_path):
    """Detect license plate region using edge detection and contours."""
    img, gray, thresh = preprocess_image(image_path)
    if img is None:
        return None, None, None

    edges = cv2.Canny(gray, 100, 200)
    contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    contours = sorted(contours, key=cv2.contourArea, reverse=True)[:15]

    plate_region = None
    plate_contour = None

    for contour in contours:
        perimeter = cv2.arcLength(contour, True)
        approx = cv2.approxPolyDP(contour, 0.018 * perimeter, True)
        if len(approx) == 4:
            x, y, w, h = cv2.boundingRect(approx)
            aspect_ratio = w / h
            if 1.5 <= aspect_ratio <= 6.0 and w > 80:
                plate_region = gray[y:y+h, x:x+w]
                plate_contour = approx
                break

    return img, plate_region, plate_contour

def extract_plate_text(image_path):
    """Main function to extract license plate text from an image and save pipeline stages."""
    # Ensure pipeline directory exists
    pipeline_dir = os.path.join('static', 'uploads', 'pipeline')
    os.makedirs(pipeline_dir, exist_ok=True)
    
    base_name = os.path.splitext(os.path.basename(image_path))[0]
    
    # 1. Read image
    img = cv2.imread(image_path)
    if img is None:
        return None, None, {}
        
    pipeline_paths = {
        'original': '/' + image_path.replace('\\', '/')
    }
    
    # 2. Grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray_path = os.path.join(pipeline_dir, f"{base_name}_gray.jpg")
    cv2.imwrite(gray_path, gray)
    pipeline_paths['gray'] = '/' + gray_path.replace('\\', '/')
    
    # 3. Gaussian Blur
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    blur_path = os.path.join(pipeline_dir, f"{base_name}_blur.jpg")
    cv2.imwrite(blur_path, blur)
    pipeline_paths['blur'] = '/' + blur_path.replace('\\', '/')
    
    # 4. Edges (Canny Edge Detection)
    edges = cv2.Canny(gray, 100, 200)
    edges_path = os.path.join(pipeline_dir, f"{base_name}_edges.jpg")
    cv2.imwrite(edges_path, edges)
    pipeline_paths['edges'] = '/' + edges_path.replace('\\', '/')
    
    # 5. Detect contour
    contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    contours = sorted(contours, key=cv2.contourArea, reverse=True)[:15]
    
    plate_region = None
    plate_contour = None
    
    for contour in contours:
        perimeter = cv2.arcLength(contour, True)
        approx = cv2.approxPolyDP(contour, 0.018 * perimeter, True)
        if len(approx) == 4:
            x, y, w, h = cv2.boundingRect(approx)
            aspect_ratio = w / h
            if 1.5 <= aspect_ratio <= 6.0 and w > 80:
                plate_region = gray[y:y+h, x:x+w]
                plate_contour = approx
                break
                
    plate_text = None
    annotated_path = None
    
    # Try OCR on detected plate region first
    if plate_region is not None:
        cropped_path = os.path.join(pipeline_dir, f"{base_name}_cropped.jpg")
        cv2.imwrite(cropped_path, plate_region)
        pipeline_paths['cropped'] = '/' + cropped_path.replace('\\', '/')
        
        _, plate_thresh = cv2.threshold(plate_region, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        raw_text = pytesseract.image_to_string(
            plate_thresh,
            config='--psm 8 --oem 3 -c tessedit_char_whitelist=ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
        )
        plate_text = clean_plate_text(raw_text)
        
    # Fallback: OCR on full image
    if not plate_text:
        raw_text = pytesseract.image_to_string(
            gray,
            config='--psm 11 --oem 3 -c tessedit_char_whitelist=ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 '
        )
        plate_text = clean_plate_text(raw_text)
        
    # Draw bounding box on annotated image
    if plate_contour is not None:
        annotated = img.copy()
        cv2.drawContours(annotated, [plate_contour], -1, (0, 255, 0), 3)
        ann_filename = 'annotated_' + os.path.basename(image_path)
        ann_path = os.path.join(app.config['UPLOAD_FOLDER'], ann_filename)
        cv2.imwrite(ann_path, annotated)
        annotated_path = ann_path
        pipeline_paths['annotated'] = '/' + annotated_path.replace('\\', '/')
        
    return plate_text, annotated_path, pipeline_paths

def clean_plate_text(raw_text):
    """Clean and format extracted text to match Indian plate format."""
    text = raw_text.upper().strip()
    text = re.sub(r'[^A-Z0-9]', '', text)
    
    # Match Indian plate formats: KA01AB1234 / TN22X1234
    patterns = [
        r'[A-Z]{2}\d{2}[A-Z]{1,2}\d{4}',
        r'[A-Z]{2}\d{2}[A-Z]{1,2}\d{3}',
        r'[A-Z]{2}\d{2}\d{4}',
    ]
    for pattern in patterns:
        match = re.search(pattern, text)
        if match:
            return match.group()
    
    # Return cleaned text if long enough
    if len(text) >= 6:
        return text
    return None

# ──────────────────────────────────────────────
# DATABASE QUERIES
# ──────────────────────────────────────────────
def search_vehicle(plate_number):
    conn = sqlite3.connect('database/vehicles.db')
    c = conn.cursor()
    c.execute('SELECT * FROM vehicles WHERE registration_number = ?', (plate_number,))
    row = c.fetchone()
    conn.close()
    if row:
        return {
            'id': row[0], 'registration_number': row[1], 'owner_name': row[2],
            'vehicle_type': row[3], 'vehicle_model': row[4], 'vehicle_color': row[5],
            'registration_date': row[6], 'address': row[7], 'phone': row[8], 'status': row[9]
        }
    return None

def log_search(plate_number, found, image_path=''):
    conn = sqlite3.connect('database/vehicles.db')
    c = conn.cursor()
    c.execute('INSERT INTO search_logs (plate_number, search_time, found, image_path) VALUES (?, ?, ?, ?)',
              (plate_number, datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 1 if found else 0, image_path))
    conn.commit()
    conn.close()

def get_all_vehicles():
    conn = sqlite3.connect('database/vehicles.db')
    c = conn.cursor()
    c.execute('SELECT * FROM vehicles ORDER BY id DESC')
    rows = c.fetchall()
    conn.close()
    return [{'id': r[0], 'registration_number': r[1], 'owner_name': r[2], 'vehicle_type': r[3],
             'vehicle_model': r[4], 'vehicle_color': r[5], 'registration_date': r[6],
             'address': r[7], 'phone': r[8], 'status': r[9]} for r in rows]

def get_search_logs():
    conn = sqlite3.connect('database/vehicles.db')
    c = conn.cursor()
    c.execute('SELECT * FROM search_logs ORDER BY id DESC LIMIT 50')
    rows = c.fetchall()
    conn.close()
    return [{'id': r[0], 'plate_number': r[1], 'search_time': r[2],
             'found': r[3], 'image_path': r[4]} for r in rows]

POLICE_STATIONS = {
    'Karnataka': {'station': 'Bangalore City Police Station', 'phone': '080-22941100'},
    'Tamil Nadu': {'station': 'Chennai Central Police Station', 'phone': '044-24500000'},
    'Maharashtra': {'station': 'Mumbai Police Station', 'phone': '022-22611111'},
    'Telangana': {'station': 'Hyderabad Police Station', 'phone': '040-23100000'},
    'Andhra Pradesh': {'station': 'Vijayawada Police Station', 'phone': '0866-1234567'},
}

def get_police_contact(address):
    if not address:
        return None
    for state, contact in POLICE_STATIONS.items():
        if state.lower() in address.lower():
            return contact
    return {'station': 'Local Police Station', 'phone': '100'}


def get_stats():
    conn = sqlite3.connect('database/vehicles.db')
    c = conn.cursor()
    c.execute('SELECT COUNT(*) FROM vehicles')
    total = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM vehicles WHERE status='Active'")
    active = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM vehicles WHERE status='Stolen'")
    stolen = c.fetchone()[0]
    c.execute('SELECT COUNT(*) FROM search_logs')
    searches = c.fetchone()[0]
    conn.close()
    return {'total': total, 'active': active, 'stolen': stolen, 'searches': searches}

# ──────────────────────────────────────────────
# ROUTES
# ──────────────────────────────────────────────
@app.route('/')
def index():
    dist_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'frontend', 'dist')
    if os.path.exists(os.path.join(dist_dir, 'index.html')):
        return send_from_directory(dist_dir, 'index.html')
    stats = get_stats()
    return render_template('index.html', stats=stats)

@app.route('/assets/<path:path>')
def serve_react_assets(path):
    dist_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'frontend', 'dist', 'assets')
    return send_from_directory(dist_dir, path)

@app.route('/detect', methods=['POST'])
def detect():
    filepath = None
    
    # Check if this is a webcam JSON post (base64 image data)
    if request.is_json or (request.content_type and 'application/json' in request.content_type):
        data = request.get_json()
        if not data or 'image' not in data:
            return jsonify({'success': False, 'error': 'No image data received'})
        
        image_data = data['image']
        if ',' in image_data:
            image_data = image_data.split(',')[1]
            
        try:
            img_bytes = base64.b64decode(image_data)
            filename = f"webcam_{int(datetime.now().timestamp())}.jpg"
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            with open(filepath, 'wb') as f:
                f.write(img_bytes)
        except Exception as e:
            return jsonify({'success': False, 'error': f'Failed to decode image: {str(e)}'})
            
    else:
        if 'file' not in request.files:
            return jsonify({'success': False, 'error': 'No file uploaded'})
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'success': False, 'error': 'No file selected'})
        
        if not allowed_file(file.filename):
            return jsonify({'success': False, 'error': 'Invalid file type. Use PNG, JPG, JPEG, BMP.'})
    
        filename = secure_filename(file.filename)
        base, ext = os.path.splitext(filename)
        filename = f"{base}_{int(datetime.now().timestamp())}{ext}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

    plate_text, annotated_path, pipeline_paths = extract_plate_text(filepath)

    if not plate_text:
        return jsonify({
            'success': False,
            'error': 'Could not detect a license plate. Try a clearer image.',
            'image_path': '/' + filepath.replace('\\', '/'),
            'pipeline': pipeline_paths
        })

    vehicle_info = search_vehicle(plate_text)
    police_contact = None
    if vehicle_info and vehicle_info.get('status') == 'Stolen':
        police_contact = get_police_contact(vehicle_info.get('address'))

    log_search(plate_text, vehicle_info is not None, filepath)

    result = {
        'success': True,
        'plate_number': plate_text,
        'vehicle_found': vehicle_info is not None,
        'vehicle_info': vehicle_info,
        'police_contact': police_contact,
        'image_path': '/' + filepath.replace('\\', '/'),
        'annotated_path': ('/' + annotated_path.replace('\\', '/')) if annotated_path else None,
        'pipeline': pipeline_paths
    }
    return jsonify(result)

@app.route('/stats_data')
def stats_data():
    conn = sqlite3.connect('database/vehicles.db')
    c = conn.cursor()
    
    # 1. Vehicle types breakdown
    c.execute('SELECT vehicle_type, COUNT(*) FROM vehicles GROUP BY vehicle_type')
    types_data = dict(c.fetchall())
    
    # 2. Status breakdown
    c.execute('SELECT status, COUNT(*) FROM vehicles GROUP BY status')
    status_data = dict(c.fetchall())
    
    # 3. Log counts grouped by last 7 days
    c.execute("SELECT SUBSTR(search_time, 1, 10) as day, COUNT(*) FROM search_logs GROUP BY day ORDER BY day DESC LIMIT 7")
    logs_rows = c.fetchall()
    logs_data = {row[0]: row[1] for row in reversed(logs_rows)}
    
    conn.close()
    
    return jsonify({
        'types': types_data,
        'status': status_data,
        'history': logs_data
    })

@app.route('/search', methods=['POST'])
def search():
    data = request.get_json()
    plate = data.get('plate', '').upper().strip()
    plate = re.sub(r'[^A-Z0-9]', '', plate)
    if not plate:
        return jsonify({'success': False, 'error': 'Please enter a plate number'})
    vehicle_info = search_vehicle(plate)
    police_contact = None
    if vehicle_info and vehicle_info.get('status') == 'Stolen':
        police_contact = get_police_contact(vehicle_info.get('address'))
    log_search(plate, vehicle_info is not None)
    return jsonify({
        'success': True,
        'plate_number': plate,
        'vehicle_found': vehicle_info is not None,
        'vehicle_info': vehicle_info,
        'police_contact': police_contact
    })

@app.route('/database')
def database_view():
    vehicles = get_all_vehicles()
    return render_template('database.html', vehicles=vehicles)

@app.route('/api/vehicles')
def api_vehicles():
    vehicles = get_all_vehicles()
    return jsonify(vehicles)

@app.route('/logs')
def logs_view():
    logs = get_search_logs()
    return render_template('logs.html', logs=logs)

@app.route('/add_vehicle', methods=['POST'])
def add_vehicle():
    data = request.get_json()
    try:
        conn = sqlite3.connect('database/vehicles.db')
        c = conn.cursor()
        c.execute('''INSERT INTO vehicles 
            (registration_number, owner_name, vehicle_type, vehicle_model, vehicle_color, registration_date, address, phone, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''',
            (data['registration_number'].upper(), data['owner_name'], data['vehicle_type'],
             data['vehicle_model'], data['vehicle_color'], data['registration_date'],
             data['address'], data['phone'], data.get('status', 'Active')))
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'message': 'Vehicle added successfully'})
    except sqlite3.IntegrityError:
        return jsonify({'success': False, 'error': 'Registration number already exists'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/delete_vehicle/<int:vid>', methods=['DELETE'])
def delete_vehicle(vid):
    conn = sqlite3.connect('database/vehicles.db')
    c = conn.cursor()
    c.execute('DELETE FROM vehicles WHERE id = ?', (vid,))
    conn.commit()
    conn.close()
    return jsonify({'success': True})

if __name__ == '__main__':
    os.makedirs('static/uploads', exist_ok=True)
    os.makedirs('database', exist_ok=True)
    init_db()
    print("\n" + "="*50)
    print("  Vehicle Information Detection System")
    print("  Running at: http://127.0.0.1:5000")
    print("="*50 + "\n")
    app.run(debug=True)
