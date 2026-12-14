import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface Admin {
  admin_id: number;
  admin_name: string;
  email: string;
  password: string;
}

export interface Area {
  area_id: number;
  area_name: string;
}

export interface Category {
  category_id: number;
  category_name: string;
}

export interface Worker {
  worker_id: number;
  worker_name: string;
  gender: string;
  worker_email: string;
  password?: string;
  worker_mobileno: string | number;
  category: number;
  category_name?: string;
  worker_photo: string;
  about_worker: string;
  area_id: number;
  area_name?: string;
  worker_price: number;
  rating?: number;
  reviews_count?: number;
  experience_years?: number;
}

export interface User {
  user_id: number;
  user_name: string;
  user_email: string;
  gender: string;
  password: string;
  address: string;
  user_mobileno: string | number;
  created_at?: string;
}

export interface Booking {
  booking_id: number;
  booking_date: string;
  booking_details: string;
  user_id: number;
  worker_id: number;
  booking_problem: string;
  booking_amount: number;
  area_id: number;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  created_at?: string;
  user_name?: string;
  worker_name?: string;
  area_name?: string;
  worker_phone?: string | number;
  category_name?: string;
}

export interface Payment {
  payment_id: number;
  user_id: number;
  booking_id: number;
  payment_date: string;
  payment_method: string;
  amount?: number;
  status?: string;
}

export interface Feedback {
  feedback_id: number;
  user_id: number;
  worker_id: number;
  feedback_details: string;
  feedback_date: string;
  rating?: number;
  user_name?: string;
  worker_name?: string;
}

export interface DatabaseSchema {
  tbl_admin: Admin[];
  tbl_area: Area[];
  tbl_category: Category[];
  tbl_workers: Worker[];
  tbl_user: User[];
  tbl_booking: Booking[];
  tbl_payment: Payment[];
  tbl_feedback: Feedback[];
  counters: Record<string, number>;
}

const DEFAULT_AREAS: Area[] = [
  { area_id: 1, area_name: 'Vijay Cross Roads' },
  { area_id: 2, area_name: 'Ankur Road' },
  { area_id: 3, area_name: 'Commerce Six Road' },
  { area_id: 4, area_name: 'CG Road' },
  { area_id: 5, area_name: 'Ashram Road' },
  { area_id: 6, area_name: 'Vadaj' },
  { area_id: 7, area_name: 'Old Vadaj' },
  { area_id: 8, area_name: 'Maninagar' },
  { area_id: 9, area_name: 'Mithakali Cross Road' },
  { area_id: 10, area_name: 'Vastral' },
  { area_id: 11, area_name: 'Vatva' },
  { area_id: 12, area_name: 'Kalupur' },
  { area_id: 13, area_name: 'Paldi' },
  { area_id: 14, area_name: 'Darpan Circle' },
  { area_id: 15, area_name: 'MJ Library' },
  { area_id: 16, area_name: 'Nehrunagar' },
  { area_id: 17, area_name: 'Iskcon' },
  { area_id: 18, area_name: 'South Bopal' },
  { area_id: 19, area_name: 'Shilaj' },
  { area_id: 20, area_name: 'Ghuma Gam' },
  { area_id: 21, area_name: 'Bhadaj Circle' },
  { area_id: 22, area_name: 'SP Ring Road' },
  { area_id: 23, area_name: 'Narol' },
  { area_id: 24, area_name: 'Vasna' },
  { area_id: 25, area_name: 'Jaimangal' }
];

const DEFAULT_CATEGORIES: Category[] = [
  { category_id: 1, category_name: 'Electrician' },
  { category_id: 2, category_name: 'A.C Cleaner' },
  { category_id: 3, category_name: 'Plumbing & Pipe Repair' },
  { category_id: 4, category_name: 'Carpentry & Woodwork' },
  { category_id: 5, category_name: 'Appliance Repair' },
  { category_id: 6, category_name: 'Home Painting & Whitewash' }
];

const DEFAULT_WORKERS: Worker[] = [
  {
    worker_id: 1,
    worker_name: 'Ramesh Patel',
    gender: 'Male',
    worker_email: 'ramesh@gmail.com',
    password: '123',
    worker_mobileno: '9898123456',
    category: 1,
    worker_photo: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&auto=format&fit=crop&q=80',
    about_worker: 'Certified Master Electrician with 8+ years experience. Specializes in short circuits, full house re-wiring, MCB box upgrades, and inverter setups.',
    area_id: 1,
    worker_price: 1000.0,
    rating: 4.9,
    reviews_count: 38,
    experience_years: 8
  },
  {
    worker_id: 2,
    worker_name: 'Kamlesh Soni',
    gender: 'Male',
    worker_email: 'kamlesh@gmail.com',
    password: '123',
    worker_mobileno: '9898123465',
    category: 2,
    worker_photo: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=400&auto=format&fit=crop&q=80',
    about_worker: 'HVAC and Split/Window AC deep foam jet cleaning, gas charging, cooling troubleshooting, and outdoor condenser repairs.',
    area_id: 1,
    worker_price: 1000.0,
    rating: 4.8,
    reviews_count: 24,
    experience_years: 6
  },
  {
    worker_id: 3,
    worker_name: 'Joy Dsouza',
    gender: 'Male',
    worker_email: 'joy@gmail.com',
    password: '123',
    worker_mobileno: '9898123499',
    category: 2,
    worker_photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    about_worker: 'Certified AC technician providing comprehensive duct maintenance, leak inspection, and rapid 60-minute emergency breakdown support.',
    area_id: 4,
    worker_price: 1100.0,
    rating: 4.7,
    reviews_count: 19,
    experience_years: 5
  },
  {
    worker_id: 4,
    worker_name: 'Sunita Sharma',
    gender: 'Female',
    worker_email: 'sunita@gmail.com',
    password: '123',
    worker_mobileno: '9898234567',
    category: 1,
    worker_photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    about_worker: 'Licensed residential electrical engineer focusing on energy-efficient LED retrofits, smart home switches, and safety inspections.',
    area_id: 8,
    worker_price: 1200.0,
    rating: 4.9,
    reviews_count: 42,
    experience_years: 7
  },
  {
    worker_id: 5,
    worker_name: 'Vikram Solanki',
    gender: 'Male',
    worker_email: 'vikram@gmail.com',
    password: '123',
    worker_mobileno: '9898345678',
    category: 3,
    worker_photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    about_worker: 'Expert sanitary & plumbing specialist: drain clog removal, concealed pipe leak detection, bathroom fittings, and water pump servicing.',
    area_id: 13,
    worker_price: 850.0,
    rating: 4.8,
    reviews_count: 31,
    experience_years: 9
  },
  {
    worker_id: 6,
    worker_name: 'Rajesh Verma',
    gender: 'Male',
    worker_email: 'rajesh@gmail.com',
    password: '123',
    worker_mobileno: '9898456789',
    category: 4,
    worker_photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
    about_worker: 'Skilled furniture craftsman: modular kitchen adjustments, lock and hinge fittings, wardrobe repairs, and custom woodwork.',
    area_id: 17,
    worker_price: 950.0,
    rating: 4.9,
    reviews_count: 27,
    experience_years: 10
  }
];

const DEFAULT_USERS: User[] = [
  {
    user_id: 1,
    user_name: 'Ananya Roy',
    user_email: 'a@gmail.com',
    gender: 'Female',
    password: '123465',
    address: 'Flat 402, Shivalik Heights, Paldi, Ahmedabad',
    user_mobileno: '9898123456',
    created_at: '2025-01-15'
  },
  {
    user_id: 2,
    user_name: 'Rahul Desai',
    user_email: 'rahul@gmail.com',
    gender: 'Male',
    password: '123',
    address: 'B-12, Orchid Park, CG Road',
    user_mobileno: '9898765432',
    created_at: '2025-02-10'
  }
];

const DEFAULT_BOOKINGS: Booking[] = [
  {
    booking_id: 1,
    booking_date: '2026-10-30',
    booking_details: 'Main circuit breaker keeps tripping when turning on AC.',
    user_id: 1,
    worker_id: 1,
    booking_problem: 'MCB Tripping and Neutral Wire Sparking',
    booking_amount: 1000,
    area_id: 1,
    status: 'Confirmed',
    created_at: '2026-10-25'
  },
  {
    booking_id: 2,
    booking_date: '2026-10-28',
    booking_details: 'Master bedroom split AC not throwing cold air, filter dirty.',
    user_id: 2,
    worker_id: 2,
    booking_problem: 'Cooling low & jet deep wash required',
    booking_amount: 1000,
    area_id: 4,
    status: 'Completed',
    created_at: '2026-10-24'
  }
];

const DEFAULT_PAYMENTS: Payment[] = [
  { payment_id: 1, user_id: 1, booking_id: 1, payment_date: '25/10/2026', payment_method: 'Cash', amount: 1000, status: 'Paid' },
  { payment_id: 2, user_id: 2, booking_id: 2, payment_date: '24/10/2026', payment_method: 'UPI / Google Pay', amount: 1000, status: 'Paid' },
  { payment_id: 3, user_id: 1, booking_id: 3, payment_date: '15/09/2026', payment_method: 'Credit Card', amount: 850, status: 'Paid' }
];

const DEFAULT_FEEDBACKS: Feedback[] = [
  {
    feedback_id: 1,
    user_id: 1,
    worker_id: 1,
    feedback_details: 'Ramesh came on time within 40 minutes, identified the faulty wire immediately, and replaced it cleanly. Very professional!',
    feedback_date: '2026-10-26',
    rating: 5
  },
  {
    feedback_id: 2,
    user_id: 2,
    worker_id: 2,
    feedback_details: 'Kamlesh did a thorough jet pump wash of both indoor and outdoor AC units. Cooling is back to ice cold. Highly recommend!',
    feedback_date: '2026-10-24',
    rating: 5
  }
];

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadOrSeed();
  }

  private loadOrSeed(): DatabaseSchema {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        return parsed;
      } catch (err) {
        console.error('Failed reading db.json, reseeding default data:', err);
      }
    }

    const initial: DatabaseSchema = {
      tbl_admin: [
        { admin_id: 1, admin_name: 'Administrator', email: 'admin@gmail.com', password: '123' }
      ],
      tbl_area: DEFAULT_AREAS,
      tbl_category: DEFAULT_CATEGORIES,
      tbl_workers: DEFAULT_WORKERS,
      tbl_user: DEFAULT_USERS,
      tbl_booking: DEFAULT_BOOKINGS,
      tbl_payment: DEFAULT_PAYMENTS,
      tbl_feedback: DEFAULT_FEEDBACKS,
      counters: {
        admin_id: 1,
        area_id: 25,
        category_id: 6,
        worker_id: 6,
        user_id: 2,
        booking_id: 2,
        payment_id: 3,
        feedback_id: 2
      }
    };

    this.persist(initial);
    return initial;
  }

  private persist(schema?: DatabaseSchema) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(schema || this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error writing db.json:', err);
    }
  }

  public resetToDefault(): DatabaseSchema {
    this.data = {
      tbl_admin: [
        { admin_id: 1, admin_name: 'Administrator', email: 'admin@gmail.com', password: '123' }
      ],
      tbl_area: DEFAULT_AREAS,
      tbl_category: DEFAULT_CATEGORIES,
      tbl_workers: DEFAULT_WORKERS,
      tbl_user: DEFAULT_USERS,
      tbl_booking: DEFAULT_BOOKINGS,
      tbl_payment: DEFAULT_PAYMENTS,
      tbl_feedback: DEFAULT_FEEDBACKS,
      counters: {
        admin_id: 1,
        area_id: 25,
        category_id: 6,
        worker_id: 6,
        user_id: 2,
        booking_id: 2,
        payment_id: 3,
        feedback_id: 2
      }
    };
    this.persist();
    return this.data;
  }

  public getNextSequence(seqName: string): number {
    if (!this.data.counters[seqName]) {
      this.data.counters[seqName] = 0;
    }
    this.data.counters[seqName] += 1;
    this.persist();
    return this.data.counters[seqName];
  }

  // Categories
  public getCategories(): Category[] {
    return [...this.data.tbl_category];
  }

  public addCategory(category_name: string): Category {
    const category_id = this.getNextSequence('category_id');
    const newCat: Category = { category_id, category_name };
    this.data.tbl_category.push(newCat);
    this.persist();
    return newCat;
  }

  public deleteCategory(category_id: number): boolean {
    const prevLen = this.data.tbl_category.length;
    this.data.tbl_category = this.data.tbl_category.filter(c => c.category_id !== category_id);
    this.persist();
    return this.data.tbl_category.length < prevLen;
  }

  // Areas
  public getAreas(): Area[] {
    return [...this.data.tbl_area];
  }

  public addArea(area_name: string): Area {
    const area_id = this.getNextSequence('area_id');
    const newArea: Area = { area_id, area_name };
    this.data.tbl_area.push(newArea);
    this.persist();
    return newArea;
  }

  public deleteArea(area_id: number): boolean {
    const prevLen = this.data.tbl_area.length;
    this.data.tbl_area = this.data.tbl_area.filter(a => a.area_id !== area_id);
    this.persist();
    return this.data.tbl_area.length < prevLen;
  }

  // Workers
  public enrichWorker(w: Worker): Worker {
    const cat = this.data.tbl_category.find(c => c.category_id === Number(w.category));
    const area = this.data.tbl_area.find(a => a.area_id === Number(w.area_id));
    return {
      ...w,
      category_name: cat ? cat.category_name : 'General Maintenance',
      area_name: area ? area.area_name : 'City Wide'
    };
  }

  public getWorkers(filters?: { category_id?: number; area_id?: number; search?: string }): Worker[] {
    let list = this.data.tbl_workers.map(w => this.enrichWorker(w));

    if (filters?.category_id) {
      list = list.filter(w => Number(w.category) === Number(filters.category_id));
    }
    if (filters?.area_id) {
      list = list.filter(w => Number(w.area_id) === Number(filters.area_id));
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(w =>
        w.worker_name.toLowerCase().includes(q) ||
        (w.category_name && w.category_name.toLowerCase().includes(q)) ||
        (w.about_worker && w.about_worker.toLowerCase().includes(q))
      );
    }

    return list;
  }

  public getWorkerById(worker_id: number): Worker | null {
    const w = this.data.tbl_workers.find(item => item.worker_id === worker_id);
    return w ? this.enrichWorker(w) : null;
  }

  public addWorker(workerData: Omit<Worker, 'worker_id'>): Worker {
    const worker_id = this.getNextSequence('worker_id');
    const newWorker: Worker = {
      ...workerData,
      worker_id,
      rating: workerData.rating || 5.0,
      reviews_count: workerData.reviews_count || 1,
      experience_years: workerData.experience_years || 3
    };
    this.data.tbl_workers.push(newWorker);
    this.persist();
    return this.enrichWorker(newWorker);
  }

  public deleteWorker(worker_id: number): boolean {
    const prevLen = this.data.tbl_workers.length;
    this.data.tbl_workers = this.data.tbl_workers.filter(w => w.worker_id !== worker_id);
    this.persist();
    return this.data.tbl_workers.length < prevLen;
  }

  // Users & Auth
  public getUsers(): User[] {
    return this.data.tbl_user.map(u => ({ ...u, password: '***' }));
  }

  public findUserByEmail(email: string): User | null {
    return this.data.tbl_user.find(u => u.user_email.toLowerCase() === email.toLowerCase()) || null;
  }

  public getUserById(user_id: number): User | null {
    return this.data.tbl_user.find(u => u.user_id === user_id) || null;
  }

  public registerUser(userData: Omit<User, 'user_id'>): User {
    const existing = this.findUserByEmail(userData.user_email);
    if (existing) {
      throw new Error('Email already registered');
    }
    const user_id = this.getNextSequence('user_id');
    const newUser: User = {
      ...userData,
      user_id,
      created_at: new Date().toISOString().split('T')[0]
    };
    this.data.tbl_user.push(newUser);
    this.persist();
    return newUser;
  }

  public authenticateUser(email: string, password: string): User | null {
    const user = this.data.tbl_user.find(
      u => u.user_email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    return user || null;
  }

  public updateUserPassword(user_id: number, oldPass: string, newPass: string): boolean {
    const user = this.data.tbl_user.find(u => u.user_id === user_id);
    if (!user || user.password !== oldPass) {
      return false;
    }
    user.password = newPass;
    this.persist();
    return true;
  }

  // Admins
  public getAdmins(): Admin[] {
    return this.data.tbl_admin.map(a => ({ ...a, password: '***' }));
  }

  public authenticateAdmin(email: string, password: string): Admin | null {
    const admin = this.data.tbl_admin.find(
      a => a.email.toLowerCase() === email.toLowerCase() && a.password === password
    );
    return admin || null;
  }

  public addAdmin(name: string, email: string, pass: string): Admin {
    const admin_id = this.getNextSequence('admin_id');
    const newAdmin: Admin = {
      admin_id,
      admin_name: name,
      email,
      password: pass
    };
    this.data.tbl_admin.push(newAdmin);
    this.persist();
    return { ...newAdmin, password: '***' };
  }

  // Bookings
  public enrichBooking(b: Booking): Booking {
    const usr = this.data.tbl_user.find(u => u.user_id === Number(b.user_id));
    const wrk = this.data.tbl_workers.find(w => w.worker_id === Number(b.worker_id));
    const area = this.data.tbl_area.find(a => a.area_id === Number(b.area_id));
    const cat = wrk ? this.data.tbl_category.find(c => c.category_id === Number(wrk.category)) : null;

    return {
      ...b,
      user_name: usr ? usr.user_name : 'Customer #' + b.user_id,
      worker_name: wrk ? wrk.worker_name : 'Worker #' + b.worker_id,
      worker_phone: wrk ? wrk.worker_mobileno : 'N/A',
      category_name: cat ? cat.category_name : 'Maintenance',
      area_name: area ? area.area_name : (wrk ? this.data.tbl_area.find(a => a.area_id === wrk.area_id)?.area_name : 'Local Service')
    };
  }

  public getBookings(userId?: number): Booking[] {
    let list = this.data.tbl_booking;
    if (userId) {
      list = list.filter(b => b.user_id === userId);
    }
    return list.map(b => this.enrichBooking(b)).reverse();
  }

  public getBookingById(booking_id: number): Booking | null {
    const b = this.data.tbl_booking.find(item => item.booking_id === booking_id);
    if (!b) return null;
    return this.enrichBooking(b);
  }

  public createBooking(bookingData: Omit<Booking, 'booking_id' | 'status'>): Booking {
    const booking_id = this.getNextSequence('booking_id');
    const newBooking: Booking = {
      ...bookingData,
      booking_id,
      status: 'Confirmed',
      created_at: new Date().toISOString().split('T')[0]
    };
    this.data.tbl_booking.push(newBooking);

    // Also auto-record a provisional payment record matching the original app schema
    const payment_id = this.getNextSequence('payment_id');
    this.data.tbl_payment.push({
      payment_id,
      user_id: newBooking.user_id,
      booking_id,
      payment_date: new Date().toLocaleDateString('en-GB'),
      payment_method: 'Cash on Service / Online Pay',
      amount: newBooking.booking_amount,
      status: 'Pending Verification'
    });

    this.persist();
    return this.enrichBooking(newBooking);
  }

  public updateBookingStatus(booking_id: number, status: Booking['status']): boolean {
    const b = this.data.tbl_booking.find(item => item.booking_id === booking_id);
    if (!b) return false;
    b.status = status;
    this.persist();
    return true;
  }

  public cancelBooking(booking_id: number): boolean {
    const b = this.data.tbl_booking.find(item => item.booking_id === booking_id);
    if (!b) return false;
    b.status = 'Cancelled';
    this.persist();
    return true;
  }

  // Payments
  public getPayments(): Payment[] {
    return [...this.data.tbl_payment].reverse();
  }

  public addPayment(payment: Omit<Payment, 'payment_id'>): Payment {
    const payment_id = this.getNextSequence('payment_id');
    const newPay: Payment = {
      ...payment,
      payment_id
    };
    this.data.tbl_payment.push(newPay);
    this.persist();
    return newPay;
  }

  // Feedbacks
  public getFeedbacks(): Feedback[] {
    return this.data.tbl_feedback.map(f => {
      const usr = this.data.tbl_user.find(u => u.user_id === Number(f.user_id));
      const wrk = this.data.tbl_workers.find(w => w.worker_id === Number(f.worker_id));
      return {
        ...f,
        user_name: usr ? usr.user_name : 'Customer #' + f.user_id,
        worker_name: wrk ? wrk.worker_name : 'Worker #' + f.worker_id
      };
    }).reverse();
  }

  public addFeedback(fb: Omit<Feedback, 'feedback_id'>): Feedback {
    const feedback_id = this.getNextSequence('feedback_id');
    const newFb: Feedback = {
      ...fb,
      feedback_id,
      feedback_date: fb.feedback_date || new Date().toISOString().split('T')[0]
    };
    this.data.tbl_feedback.push(newFb);
    this.persist();
    return newFb;
  }

  // Dashboard Stats
  public getStats() {
    return {
      total_users: this.data.tbl_user.length,
      total_workers: this.data.tbl_workers.length,
      total_bookings: this.data.tbl_booking.length,
      total_categories: this.data.tbl_category.length,
      total_areas: this.data.tbl_area.length,
      total_payments: this.data.tbl_payment.length,
      total_feedbacks: this.data.tbl_feedback.length,
      total_revenue: this.data.tbl_booking.reduce((acc, b) => acc + (b.booking_amount || 0), 0)
    };
  }
}

export const db = new Database();
