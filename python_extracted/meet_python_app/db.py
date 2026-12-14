import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DB_NAME", "db_project")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

# Collections
admins_col = db["tbl_admin"]
areas_col = db["tbl_area"]
bookings_col = db["tbl_booking"]
categories_col = db["tbl_category"]
feedbacks_col = db["tbl_feedback"]
payments_col = db["tbl_payment"]
users_col = db["tbl_user"]
workers_col = db["tbl_workers"]
counters_col = db["counters"]

def get_next_sequence(sequence_name):
    """Generates auto-incrementing integer IDs matching MySQL auto-increment behaviour."""
    seq = counters_col.find_one_and_update(
        {"_id": sequence_name},
        {"$inc": {"seq": 1}},
        upsert=True,
        return_document=True
    )
    return seq["seq"]

def init_counters():
    """Sets counter initial values from existing max integer IDs in collections."""
    for seq_name, col, id_field in [
        ("admin_id", admins_col, "admin_id"),
        ("area_id", areas_col, "area_id"),
        ("booking_id", bookings_col, "booking_id"),
        ("category_id", categories_col, "category_id"),
        ("feedback_id", feedbacks_col, "feedback_id"),
        ("payment_id", payments_col, "payment_id"),
        ("user_id", users_col, "user_id"),
        ("worker_id", workers_col, "worker_id"),
    ]:
        if not counters_col.find_one({"_id": seq_name}):
            max_doc = col.find_one(sort=[(id_field, -1)])
            max_val = max_doc[id_field] if max_doc and id_field in max_doc else 0
            counters_col.insert_one({"_id": seq_name, "seq": max_val})
