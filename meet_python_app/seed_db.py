import os
import re
from db import (
    admins_col, areas_col, bookings_col, categories_col, 
    feedbacks_col, payments_col, users_col, workers_col, 
    init_counters, db
)

# Pre-seeded default data from db_project.sql
DEFAULT_ADMINS = [
    {"admin_id": 1, "admin_name": "admin", "email": "admin@gmail.com", "password": "123"}
]

DEFAULT_AREAS = [
    {"area_id": 1, "area_name": "Vijay Cross Roads"},
    {"area_id": 2, "area_name": "Ankur Road"},
    {"area_id": 3, "area_name": "Commerce six road"},
    {"area_id": 4, "area_name": "Cg road"},
    {"area_id": 5, "area_name": "Asharam road"},
    {"area_id": 6, "area_name": "Vadaj"},
    {"area_id": 7, "area_name": "Old Vadaj"},
    {"area_id": 8, "area_name": "Maninagar"},
    {"area_id": 9, "area_name": "Mithakali Cross Road"},
    {"area_id": 10, "area_name": "Vastral"},
    {"area_id": 11, "area_name": "Vatva"},
    {"area_id": 12, "area_name": "Kalupur"},
    {"area_id": 13, "area_name": "Paldi"},
    {"area_id": 14, "area_name": "Darpan Circle"},
    {"area_id": 15, "area_name": "MJ Library"},
    {"area_id": 16, "area_name": "Nehrunagar"},
    {"area_id": 17, "area_name": "Iskon"},
    {"area_id": 18, "area_name": "South Bopal"},
    {"area_id": 19, "area_name": "Shilaj"},
    {"area_id": 20, "area_name": "Ghuma Gam"},
    {"area_id": 21, "area_name": "Bhadaj Circle"},
    {"area_id": 22, "area_name": "SP RingRoad"},
    {"area_id": 23, "area_name": "Narol"},
    {"area_id": 24, "area_name": "Vasna"},
    {"area_id": 25, "area_name": "Jaimangal"}
]

DEFAULT_CATEGORIES = [
    {"category_id": 1, "category_name": "Electrician"},
    {"category_id": 2, "category_name": "A.C Cleaner"}
]

DEFAULT_WORKERS = [
    {
        "worker_id": 1,
        "worker_name": "Ramesh",
        "gender": "Male",
        "worker_email": "ramesh@gmail.com",
        "password": "123",
        "worker_mobileno": 9898123456,
        "category": 1,
        "worker_photo": "1.jpg",
        "about_worker": "a",
        "area_id": 1,
        "worker_price": 1000.00
    },
    {
        "worker_id": 2,
        "worker_name": "Kamlesh",
        "gender": "Male",
        "worker_email": "Kamlesh@gmail.com",
        "password": "132465",
        "worker_mobileno": 9898123465,
        "category": 2,
        "worker_photo": "3.jpg",
        "about_worker": "a",
        "area_id": 1,
        "worker_price": 1000.00
    },
    {
        "worker_id": 3,
        "worker_name": "Joy",
        "gender": "Male",
        "worker_email": "joy@gmail.cm",
        "password": "123",
        "worker_mobileno": 9898123465,
        "category": 2,
        "worker_photo": "2.jpg",
        "about_worker": "a",
        "area_id": 1,
        "worker_price": 1000.00
    }
]

DEFAULT_USERS = [
    {
        "user_id": 1,
        "user_name": "A",
        "user_email": "a@gmail.com",
        "gender": "Male",
        "password": "123465",
        "address": "paldi",
        "user_mobileno": 9898123456
    }
]

DEFAULT_BOOKINGS = [
    {
        "booking_id": 1,
        "booking_date": "2025-03-05",
        "booking_details": "i want",
        "user_id": 1,
        "worker_id": 1,
        "booking_problem": "",
        "booking_amount": 1000,
        "area_id": 0
    }
]

DEFAULT_PAYMENTS = [
    {"payment_id": 1, "user_id": 1, "booking_id": 1, "payment_date": "18/08/2003", "payment_method": "cash"},
    {"payment_id": 2, "user_id": 2, "booking_id": 1, "payment_date": "01/09/2022", "payment_method": "Cash"},
    {"payment_id": 3, "user_id": 4, "booking_id": 5, "payment_date": "03/09/2022", "payment_method": "Cash"},
    {"payment_id": 4, "user_id": 5, "booking_id": 4, "payment_date": "28/08/2022", "payment_method": "Cash"}
]

def seed_database():
    print("Seeding MongoDB Database 'db_project'...")
    
    # Insert Admins
    if admins_col.count_documents({}) == 0:
        admins_col.insert_many(DEFAULT_ADMINS)
        print(f"Inserted {len(DEFAULT_ADMINS)} admins.")

    # Insert Areas
    if areas_col.count_documents({}) == 0:
        areas_col.insert_many(DEFAULT_AREAS)
        print(f"Inserted {len(DEFAULT_AREAS)} areas.")

    # Insert Categories
    if categories_col.count_documents({}) == 0:
        categories_col.insert_many(DEFAULT_CATEGORIES)
        print(f"Inserted {len(DEFAULT_CATEGORIES)} categories.")

    # Insert Workers
    if workers_col.count_documents({}) == 0:
        workers_col.insert_many(DEFAULT_WORKERS)
        print(f"Inserted {len(DEFAULT_WORKERS)} workers.")

    # Insert Users
    if users_col.count_documents({}) == 0:
        users_col.insert_many(DEFAULT_USERS)
        print(f"Inserted {len(DEFAULT_USERS)} users.")

    # Insert Bookings
    if bookings_col.count_documents({}) == 0:
        bookings_col.insert_many(DEFAULT_BOOKINGS)
        print(f"Inserted {len(DEFAULT_BOOKINGS)} bookings.")

    # Insert Payments
    if payments_col.count_documents({}) == 0:
        payments_col.insert_many(DEFAULT_PAYMENTS)
        print(f"Inserted {len(DEFAULT_PAYMENTS)} payments.")

    # Initialize counters for sequence numbers
    init_counters()
    print("Database seeding completed successfully!")

if __name__ == "__main__":
    seed_database()
