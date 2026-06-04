import sqlite3
from pathlib import Path

path = Path(__file__).parent / "database" / "vehicles.db"
print("DB exists:", path.exists())
conn = sqlite3.connect(path)
c = conn.cursor()
vehicles = [
    ('KA05AB1111', 'Amit Sharma', 'Car', 'Hyundai i10', 'White', '2023-07-12', 'Bengaluru', '9988001122', 'Active'),
    ('KA07CD2222', 'Neha Singh', 'SUV', 'Mahindra XUV', 'Black', '2022-09-03', 'Bengaluru', '9876501234', 'Active'),
    ('KA08EF3333', 'Rahul Mehta', 'Bike', 'Bajaj Pulsar', 'Red', '2021-04-05', 'Mysore', '9123405678', 'Active'),
    ('KA09GH4444', 'Priya Nair', 'Car', 'Volkswagen Polo', 'Blue', '2020-12-20', 'Mangalore', '9900123456', 'Active'),
    ('KA10IJ5555', 'Vijay Rao', 'Truck', 'Ashok Leyland', 'Yellow', '2019-11-11', 'Hubli', '9988776655', 'Active'),
    ('KA11KL6666', 'Sonal Gupta', 'Car', 'Toyota Etios', 'Silver', '2021-05-16', 'Belgaum', '9445566778', 'Active'),
    ('KA12MN7777', 'Suresh Patil', 'SUV', 'Ford EcoSport', 'Grey', '2022-08-22', 'Ballari', '9800123456', 'Active'),
    ('KA13OP8888', 'Ritu Jain', 'Car', 'Renault Kwid', 'White', '2023-03-30', 'Dharwad', '9345012345', 'Active'),
    ('KA14QR9999', 'Deepak Kumar', 'Bike', 'Hero Splendor', 'Black', '2020-01-09', 'Davangere', '8765432109', 'Active'),
    ('KA15ST0000', 'Meera Bhat', 'Car', 'Maruti Dzire', 'Maroon', '2024-02-14', 'Shimoga', '9123456780', 'Active'),
]
inserted = 0
for vehicle in vehicles:
    try:
        c.execute(
            'INSERT INTO vehicles (registration_number, owner_name, vehicle_type, vehicle_model, vehicle_color, registration_date, address, phone, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            vehicle,
        )
        inserted += 1
    except sqlite3.IntegrityError:
        pass
conn.commit()
conn.close()
print(f'Inserted {inserted} new vehicles')
