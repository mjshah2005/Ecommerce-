import os
from flask import (
    Flask, render_template, request, redirect, url_for, session, flash, jsonify
)
from werkzeug.utils import secure_filename
from db import (
    admins_col, areas_col, bookings_col, categories_col, 
    feedbacks_col, payments_col, users_col, workers_col, 
    get_next_sequence, seed_database
)

app = Flask(__name__)
app.secret_key = os.getenv("SECRET_KEY", "super_secret_meet_project_key_123")

UPLOAD_FOLDER = os.path.join(app.root_path, 'static', 'uploads')
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Context Processor to make categories and user details globally available in Jinja templates
@app.context_processor
def inject_global_data():
    categories = list(categories_col.find({}))
    areas = list(areas_col.find({}))
    return dict(global_categories=categories, global_areas=areas)

# Helper function to get worker details with category & area names
def enrich_worker(worker):
    cat = categories_col.find_one({"category_id": int(worker.get("category", 0))}) if worker.get("category") else None
    area = areas_col.find_one({"area_id": int(worker.get("area_id", 0))}) if worker.get("area_id") else None
    worker["category_name"] = cat["category_name"] if cat else "N/A"
    worker["area_name"] = area["area_name"] if area else "N/A"
    return worker

# Helper function to get booking details with user, worker, and area
def enrich_booking(booking):
    usr = users_col.find_one({"user_id": int(booking.get("user_id", 0))})
    wrk = workers_col.find_one({"worker_id": int(booking.get("worker_id", 0))})
    area = areas_col.find_one({"area_id": int(booking.get("area_id", 0))})
    booking["user_name"] = usr["user_name"] if usr else "N/A"
    booking["worker_name"] = wrk["worker_name"] if wrk else "N/A"
    booking["area_name"] = area["area_name"] if area else "N/A"
    return booking

# ================= USER PORTAL ROUTES =================

@app.route('/')
def index():
    workers = [enrich_worker(w) for w in workers_col.find({}).limit(8)]
    categories = list(categories_col.find({}))
    return render_template('index.html', workers=workers, categories=categories)

@app.route('/about-us')
def about_us():
    return render_template('about-us.html')

@app.route('/contactus', methods=['GET', 'POST'])
def contact_us():
    if request.method == 'POST':
        flash('Thank you for contacting us! We will get back to you soon.', 'success')
        return redirect(url_for('contact_us'))
    return render_template('contactus.html')

@app.route('/expert-list')
def expert_list():
    category_id = request.args.get('category_id')
    search_q = request.args.get('search')
    
    query = {}
    if category_id:
        query['category'] = int(category_id)
    if search_q:
        query['worker_name'] = {'$regex': search_q, '$options': 'i'}
        
    workers = [enrich_worker(w) for w in workers_col.find(query)]
    return render_template('expert-list.html', workers=workers, category_id=category_id)

@app.route('/expert-detail/<int:worker_id>')
def expert_detail(worker_id):
    worker = workers_col.find_one({"worker_id": worker_id})
    if not worker:
        flash('Worker not found', 'danger')
        return redirect(url_for('expert_list'))
    worker = enrich_worker(worker)
    return render_template('expert-detail.html', worker=worker)

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        user_name = request.form.get('user_name')
        user_email = request.form.get('user_email')
        gender = request.form.get('gender')
        password = request.form.get('password')
        address = request.form.get('address')
        user_mobileno = request.form.get('user_mobileno')
        
        existing = users_col.find_one({"user_email": user_email})
        if existing:
            flash('Email already registered!', 'danger')
            return redirect(url_for('register'))
            
        new_id = get_next_sequence('user_id')
        users_col.insert_one({
            "user_id": new_id,
            "user_name": user_name,
            "user_email": user_email,
            "gender": gender,
            "password": password,
            "address": address,
            "user_mobileno": int(user_mobileno) if user_mobileno else 0
        })
        flash('Registration successful! Please login.', 'success')
        return redirect(url_for('login'))
        
    return render_template('register.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form.get('user_email')
        password = request.form.get('password')
        
        user = users_col.find_one({"user_email": email, "password": password})
        if user:
            session['user_id'] = user['user_id']
            session['user_name'] = user['user_name']
            flash(f"Welcome back, {user['user_name']}!", 'success')
            return redirect(url_for('index'))
        else:
            flash('Invalid email or password', 'danger')
            return redirect(url_for('login'))
            
    return render_template('login.html')

@app.route('/logout')
def logout():
    session.pop('user_id', None)
    session.pop('user_name', None)
    flash('Logged out successfully', 'info')
    return redirect(url_for('index'))

@app.route('/changepassword', methods=['GET', 'POST'])
def changepassword():
    if 'user_id' not in session:
        return redirect(url_for('login'))
        
    if request.method == 'POST':
        old_pass = request.form.get('opass')
        new_pass = request.form.get('npass')
        c_pass = request.form.get('cpass')
        
        user = users_col.find_one({"user_id": session['user_id']})
        if user and user.get('password') == old_pass:
            if new_pass == c_pass:
                users_col.update_one({"user_id": session['user_id']}, {"$set": {"password": new_pass}})
                flash('Password changed successfully!', 'success')
            else:
                flash('New passwords do not match!', 'danger')
        else:
            flash('Current password is incorrect!', 'danger')
            
    return render_template('changepassword.html')

@app.route('/forgotpassword', methods=['GET', 'POST'])
def forgotpassword():
    if request.method == 'POST':
        email = request.form.get('user_email')
        user = users_col.find_one({"user_email": email})
        if user:
            flash(f"Your password is: {user.get('password')}", 'info')
        else:
            flash('Email not found in system.', 'danger')
    return render_template('forgotpassword.html')

@app.route('/book', methods=['GET', 'POST'])
def book():
    if 'user_id' not in session:
        flash('Please login to book a service.', 'warning')
        return redirect(url_for('login'))
        
    if request.method == 'POST':
        worker_id = request.form.get('worker_id')
        worker_name = request.form.get('worker_name')
        worker_price = request.form.get('worker_price')
        booking_date = request.form.get('booking_date')
        booking_details = request.form.get('booking_details', '')
        
        if booking_date: # Final submission
            new_id = get_next_sequence('booking_id')
            bookings_col.insert_one({
                "booking_id": new_id,
                "booking_date": booking_date,
                "booking_details": booking_details,
                "user_id": session['user_id'],
                "worker_id": int(worker_id),
                "booking_problem": "",
                "booking_amount": float(worker_price) if worker_price else 1000.0,
                "area_id": 0
            })
            flash('Your booking was successfully completed!', 'success')
            return redirect(url_for('view_booking'))
            
        worker = workers_col.find_one({"worker_id": int(worker_id)})
        return render_template('book.html', worker=worker)
        
    return redirect(url_for('expert_list'))

@app.route('/view-booking')
def view_booking():
    if 'user_id' not in session:
        return redirect(url_for('login'))
    user_bookings = [enrich_booking(b) for b in bookings_col.find({"user_id": session['user_id']})]
    return render_template('view-booking.html', bookings=user_bookings)

@app.route('/view-feedback', methods=['GET', 'POST'])
def view_feedback():
    if 'user_id' not in session:
        return redirect(url_for('login'))
        
    if request.method == 'POST':
        worker_id = request.form.get('worker_id')
        feedback_details = request.form.get('feedback_details')
        feedback_date = request.form.get('feedback_date')
        
        new_id = get_next_sequence('feedback_id')
        feedbacks_col.insert_one({
            "feedback_id": new_id,
            "user_id": session['user_id'],
            "worker_id": int(worker_id),
            "feedback_details": feedback_details,
            "feedback_date": feedback_date
        })
        flash('Thank you for your feedback!', 'success')
        return redirect(url_for('view_feedback'))
        
    user_feedbacks = list(feedbacks_col.find({"user_id": session['user_id']}))
    workers = list(workers_col.find({}))
    return render_template('view-feedback.html', feedbacks=user_feedbacks, workers=workers)


# ================= ADMIN PORTAL ROUTES =================

@app.route('/admin/login', methods=['GET', 'POST'])
def admin_login():
    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')
        
        admin = admins_col.find_one({"email": email, "password": password})
        if admin:
            session['admin_id'] = admin['admin_id']
            session['admin_name'] = admin['admin_name']
            flash('Admin Login Successful', 'success')
            return redirect(url_for('admin_dashboard'))
        else:
            flash('Invalid Admin Credentials', 'danger')
            
    return render_template('admin/login.html')

@app.route('/admin/logout')
def admin_logout():
    session.pop('admin_id', None)
    session.pop('admin_name', None)
    return redirect(url_for('admin_login'))

@app.route('/admin/')
@app.route('/admin/index')
def admin_dashboard():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
        
    total_users = users_col.count_documents({})
    total_workers = workers_col.count_documents({})
    total_bookings = bookings_col.count_documents({})
    total_categories = categories_col.count_documents({})
    
    return render_template(
        'admin/index.html',
        total_users=total_users,
        total_workers=total_workers,
        total_bookings=total_bookings,
        total_categories=total_categories
    )

# Admin Category CRUD
@app.route('/admin/category')
def admin_category():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    categories = list(categories_col.find({}))
    return render_template('admin/display-category.html', categories=categories)

@app.route('/admin/add-category', methods=['GET', 'POST'])
def admin_add_category():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    if request.method == 'POST':
        cat_name = request.form.get('category_name')
        new_id = get_next_sequence('category_id')
        categories_col.insert_one({"category_id": new_id, "category_name": cat_name})
        flash('Category added successfully!', 'success')
        return redirect(url_for('admin_category'))
    return render_template('admin/add-category.html')

@app.route('/admin/delete-category/<int:category_id>')
def admin_delete_category(category_id):
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    categories_col.delete_one({"category_id": category_id})
    flash('Category deleted successfully!', 'info')
    return redirect(url_for('admin_category'))

# Admin Area CRUD
@app.route('/admin/area')
def admin_area():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    areas = list(areas_col.find({}))
    return render_template('admin/display-area.html', areas=areas)

@app.route('/admin/add-area', methods=['GET', 'POST'])
def admin_add_area():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    if request.method == 'POST':
        area_name = request.form.get('area_name')
        new_id = get_next_sequence('area_id')
        areas_col.insert_one({"area_id": new_id, "area_name": area_name})
        flash('Area added successfully!', 'success')
        return redirect(url_for('admin_area'))
    return render_template('admin/add-area.html')

@app.route('/admin/delete-area/<int:area_id>')
def admin_delete_area(area_id):
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    areas_col.delete_one({"area_id": area_id})
    flash('Area deleted successfully!', 'info')
    return redirect(url_for('admin_area'))

# Admin Workers CRUD
@app.route('/admin/expert')
def admin_expert():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    workers = [enrich_worker(w) for w in workers_col.find({})]
    return render_template('admin/display-expert.html', workers=workers)

@app.route('/admin/add-expert', methods=['GET', 'POST'])
def admin_add_expert():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    if request.method == 'POST':
        worker_name = request.form.get('worker_name')
        gender = request.form.get('gender')
        worker_email = request.form.get('worker_email')
        password = request.form.get('password')
        worker_mobileno = request.form.get('worker_mobileno')
        category = request.form.get('category')
        area_id = request.form.get('area_id')
        about_worker = request.form.get('about_worker', '')
        worker_price = request.form.get('worker_price', 1000.0)
        
        file = request.files.get('worker_photo')
        photo_filename = '1.jpg'
        if file and file.filename:
            filename = secure_filename(file.filename)
            file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
            photo_filename = filename

        new_id = get_next_sequence('worker_id')
        workers_col.insert_one({
            "worker_id": new_id,
            "worker_name": worker_name,
            "gender": gender,
            "worker_email": worker_email,
            "password": password,
            "worker_mobileno": int(worker_mobileno) if worker_mobileno else 0,
            "category": int(category) if category else 0,
            "worker_photo": photo_filename,
            "about_worker": about_worker,
            "area_id": int(area_id) if area_id else 0,
            "worker_price": float(worker_price)
        })
        flash('Worker added successfully!', 'success')
        return redirect(url_for('admin_expert'))
        
    categories = list(categories_col.find({}))
    areas = list(areas_col.find({}))
    return render_template('admin/add-expert.html', categories=categories, areas=areas)

@app.route('/admin/delete-worker/<int:worker_id>')
def admin_delete_worker(worker_id):
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    workers_col.delete_one({"worker_id": worker_id})
    flash('Worker deleted successfully!', 'info')
    return redirect(url_for('admin_expert'))

# Admin Users List
@app.route('/admin/user')
def admin_user():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    users = list(users_col.find({}))
    return render_template('admin/display-user.html', users=users)

# Admin Bookings List
@app.route('/admin/booking')
def admin_booking():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    bookings = [enrich_booking(b) for b in bookings_col.find({})]
    return render_template('admin/display-booking.html', bookings=bookings)

# Admin Payments List
@app.route('/admin/payment')
def admin_payment():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    payments = list(payments_col.find({}))
    return render_template('admin/display-payment.html', payments=payments)

# Admin Feedback List
@app.route('/admin/feedback')
def admin_feedback():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    feedbacks = list(feedbacks_col.find({}))
    return render_template('admin/display-feedback.html', feedbacks=feedbacks)

# Admin Management
@app.route('/admin/admin-user')
def admin_user_list():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    admins = list(admins_col.find({}))
    return render_template('admin/display-admin.html', admins=admins)

@app.route('/admin/add-admin', methods=['GET', 'POST'])
def admin_add_admin():
    if 'admin_id' not in session:
        return redirect(url_for('admin_login'))
    if request.method == 'POST':
        admin_name = request.form.get('admin_name')
        email = request.form.get('email')
        password = request.form.get('password')
        
        new_id = get_next_sequence('admin_id')
        admins_col.insert_one({
            "admin_id": new_id,
            "admin_name": admin_name,
            "email": email,
            "password": password
        })
        flash('Admin added successfully!', 'success')
        return redirect(url_for('admin_user_list'))
    return render_template('admin/add-admin.html')


if __name__ == '__main__':
    seed_database()
    print("Starting Flask Python Application on http://127.0.0.1:5000")
    app.run(debug=True, port=5000)
