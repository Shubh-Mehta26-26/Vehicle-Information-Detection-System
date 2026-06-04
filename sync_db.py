import sqlite3
from pathlib import Path

root_db = Path(__file__).parent / "database" / "vehicles.db"
nested_db = Path(__file__).parent / "vehicle_detection" / "database" / "vehicles.db"
print('Root DB exists:', root_db.exists())
print('Nested DB exists:', nested_db.exists())
if not root_db.exists() or not nested_db.exists():
    raise SystemExit('Database file missing')

root_conn = sqlite3.connect(root_db)
root_cur = root_conn.cursor()
root_cur.execute('SELECT registration_number, owner_name, vehicle_type, vehicle_model, vehicle_color, registration_date, address, phone, status FROM vehicles')
vehicles = root_cur.fetchall()
root_conn.close()

nested_conn = sqlite3.connect(nested_db)
nested_cur = nested_conn.cursor()
inserted = 0
for vehicle in vehicles:
    try:
        nested_cur.execute(
            'INSERT INTO vehicles (registration_number, owner_name, vehicle_type, vehicle_model, vehicle_color, registration_date, address, phone, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            vehicle,
        )
        inserted += 1
    except sqlite3.IntegrityError:
        pass
nested_conn.commit()
nested_conn.close()
print(f'Inserted {inserted} missing vehicles into nested DB')
