import sqlite3
from pathlib import Path

paths = [
    Path(__file__).parent / "database" / "vehicles.db",
    Path(__file__).parent / "vehicle_detection" / "database" / "vehicles.db",
]
for path in paths:
    print('PATH:', path)
    print('  exists:', path.exists())
    if path.exists():
        conn = sqlite3.connect(path)
        c = conn.cursor()
        try:
            c.execute('SELECT COUNT(*) FROM vehicles')
            print('  vehicles count:', c.fetchone()[0])
            c.execute('SELECT registration_number, owner_name FROM vehicles ORDER BY id')
            for row in c.fetchall():
                print('   ', row)
        except Exception as e:
            print('  error:', e)
        conn.close()
