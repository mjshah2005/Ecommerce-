# BookmyWorker - Python & MongoDB Web Application

This is the converted **Python (Flask)** and **MongoDB** version of the **BookmyWorker / Meet** (E-Services & Maintenance) project originally built in PHP and MySQL.

---

## Features
- **Frontend (Customer Portal)**:
  - Browse maintenance service categories (Electrician, AC Cleaner, etc.).
  - Search and filter expert workers by category, location, and name.
  - User Registration, Login, Change Password, and Password Recovery.
  - Online Worker Service Booking.
  - View Booking History and Submit Feedback.
  
- **Backend (Admin Control Panel)**:
  - Admin Login & Dashboard overview (Total Users, Workers, Bookings, Categories).
  - Category Management (Add, View, Delete).
  - Service Area Management (Add, View, Delete).
  - Expert Worker Profile Management with image upload support.
  - Customer User Accounts list.
  - View all Service Bookings, Payments, and Feedbacks.
  - Admin User Management.

---

## Tech Stack & Database Schema Mapping

- **Backend**: Python 3 (Flask, PyMongo, Werkzeug)
- **Database**: MongoDB (`db_project`)
- **Frontend**: HTML5, CSS3, JavaScript (Bootstrap 3, FontAwesome, Jinja2 Templates)

| MySQL Table | MongoDB Collection | Key Documents |
| :--- | :--- | :--- |
| `tbl_admin` | `tbl_admin` | `admin_id`, `admin_name`, `email`, `password` |
| `tbl_area` | `tbl_area` | `area_id`, `area_name` |
| `tbl_category` | `tbl_category` | `category_id`, `category_name` |
| `tbl_workers` | `tbl_workers` | `worker_id`, `worker_name`, `gender`, `worker_email`, `password`, `worker_mobileno`, `category`, `worker_photo`, `about_worker`, `area_id`, `worker_price` |
| `tbl_user` | `tbl_user` | `user_id`, `user_name`, `user_email`, `gender`, `password`, `address`, `user_mobileno` |
| `tbl_booking` | `tbl_booking` | `booking_id`, `booking_date`, `booking_details`, `user_id`, `worker_id`, `booking_problem`, `booking_amount`, `area_id` |
| `tbl_payment` | `tbl_payment` | `payment_id`, `user_id`, `booking_id`, `payment_date`, `payment_method` |
| `tbl_feedback` | `tbl_feedback` | `feedback_id`, `user_id`, `worker_id`, `feedback_details`, `feedback_date` |

---

## Prerequisites & Installation Instructions

### 1. Requirements
Make sure you have installed:
- **Python 3.8+**
- **MongoDB Server** (Running locally on `mongodb://localhost:27017`)

### 2. Install Dependencies
Open your terminal in this directory and run:
```bash
pip install -r requirements.txt
```

### 3. Seed MongoDB Database
To populate MongoDB with all default categories, areas, workers, admin, and initial data from the SQL project:
```bash
python seed_db.py
```

### 4. Run the Flask Web Application
Start the Python web server:
```bash
python app.py
```

Now open your browser and navigate to:
- **User Portal**: [http://127.0.0.1:5000/](http://127.0.0.1:5000/)
- **Admin Panel**: [http://127.0.0.1:5000/admin/login](http://127.0.0.1:5000/admin/login)

---

## Default Login Credentials

### Admin Login
- **URL**: `http://127.0.0.1:5000/admin/login`
- **Email**: `admin@gmail.com`
- **Password**: `123`

### User Login
- **URL**: `http://127.0.0.1:5000/login`
- **Email**: `a@gmail.com`
- **Password**: `123465`
