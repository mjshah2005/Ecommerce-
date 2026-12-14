import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { db } from './db.ts';
import { sendWelcomeRegistrationEmail, sendContactInquiryEmail } from './email.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // ================= API ROUTES =================

  // System status
  app.get('/api/status', (_req: Request, res: Response) => {
    res.json({
      status: 'online',
      message: 'BookMyWorker Python/Fullstack Engine Active',
      stats: db.getStats(),
      server_time: new Date().toISOString()
    });
  });

  // Categories
  app.get('/api/categories', (_req: Request, res: Response) => {
    res.json(db.getCategories());
  });

  app.post('/api/categories', (req: Request, res: Response) => {
    const { category_name } = req.body;
    if (!category_name || !category_name.trim()) {
      return res.status(400).json({ error: 'Category name is required' });
    }
    const created = db.addCategory(category_name.trim());
    res.status(201).json(created);
  });

  app.delete('/api/categories/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const success = db.deleteCategory(id);
    res.json({ success, message: success ? 'Category removed' : 'Category not found' });
  });

  // Areas
  app.get('/api/areas', (_req: Request, res: Response) => {
    res.json(db.getAreas());
  });

  app.post('/api/areas', (req: Request, res: Response) => {
    const { area_name } = req.body;
    if (!area_name || !area_name.trim()) {
      return res.status(400).json({ error: 'Area name is required' });
    }
    const created = db.addArea(area_name.trim());
    res.status(201).json(created);
  });

  app.delete('/api/areas/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const success = db.deleteArea(id);
    res.json({ success, message: success ? 'Area removed' : 'Area not found' });
  });

  // Workers
  app.get('/api/workers', (req: Request, res: Response) => {
    const category_id = req.query.category_id ? Number(req.query.category_id) : undefined;
    const area_id = req.query.area_id ? Number(req.query.area_id) : undefined;
    const search = req.query.search ? String(req.query.search) : undefined;

    const workers = db.getWorkers({ category_id, area_id, search });
    res.json(workers);
  });

  app.get('/api/workers/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const worker = db.getWorkerById(id);
    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }
    res.json(worker);
  });

  app.post('/api/workers', (req: Request, res: Response) => {
    const {
      worker_name,
      gender,
      worker_email,
      password,
      worker_mobileno,
      category,
      worker_photo,
      about_worker,
      area_id,
      worker_price
    } = req.body;

    if (!worker_name || !worker_email) {
      return res.status(400).json({ error: 'Worker name and email are required' });
    }

    const created = db.addWorker({
      worker_name,
      gender: gender || 'Male',
      worker_email,
      password: password || '123',
      worker_mobileno: worker_mobileno || '9898000000',
      category: Number(category) || 1,
      worker_photo: worker_photo || 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=400&auto=format&fit=crop&q=80',
      about_worker: about_worker || 'Certified home service professional',
      area_id: Number(area_id) || 1,
      worker_price: Number(worker_price) || 1000
    });

    res.status(201).json(created);
  });

  app.delete('/api/workers/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const success = db.deleteWorker(id);
    res.json({ success, message: success ? 'Worker deleted' : 'Worker not found' });
  });

  // Authentication & Users
  app.get('/api/users', (_req: Request, res: Response) => {
    res.json(db.getUsers());
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    try {
      const { user_name, user_email, gender, password, address, user_mobileno } = req.body;
      if (!user_name || !user_email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
      }

      const user = db.registerUser({
        user_name,
        user_email,
        gender: gender || 'Male',
        password,
        address: address || 'Ahmedabad',
        user_mobileno: user_mobileno || '9898123456'
      });

      // Send welcome message to ONLY that registered email
      sendWelcomeRegistrationEmail(user).catch(err => {
        console.error('[EmailService] Background registration email error:', err);
      });

      res.status(201).json({
        success: true,
        user: {
          user_id: user.user_id,
          user_name: user.user_name,
          user_email: user.user_email,
          address: user.address,
          user_mobileno: user.user_mobileno
        }
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Registration failed' });
    }
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { user_email, password } = req.body;
    if (!user_email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.authenticateUser(user_email, password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.json({
      success: true,
      user: {
        user_id: user.user_id,
        user_name: user.user_name,
        user_email: user.user_email,
        address: user.address,
        user_mobileno: user.user_mobileno
      }
    });
  });

  app.post('/api/auth/admin-login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Admin email and password required' });
    }

    const admin = db.authenticateAdmin(email, password);
    if (!admin) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    res.json({
      success: true,
      admin: {
        admin_id: admin.admin_id,
        admin_name: admin.admin_name,
        email: admin.email
      }
    });
  });

  app.post('/api/auth/change-password', (req: Request, res: Response) => {
    const { user_id, opass, npass } = req.body;
    if (!user_id || !opass || !npass) {
      return res.status(400).json({ error: 'Current password and new password required' });
    }

    const success = db.updateUserPassword(Number(user_id), opass, npass);
    if (!success) {
      return res.status(400).json({ error: 'Current password incorrect' });
    }
    res.json({ success: true, message: 'Password updated successfully' });
  });

  app.post('/api/auth/forgot-password', (req: Request, res: Response) => {
    const { user_email } = req.body;
    if (!user_email) {
      return res.status(400).json({ error: 'Email required' });
    }
    const user = db.findUserByEmail(user_email);
    if (!user) {
      return res.status(404).json({ error: 'Email address not found in system' });
    }
    res.json({
      success: true,
      message: `Your password is: ${user.password}`
    });
  });

  // Bookings
  app.get('/api/bookings', (req: Request, res: Response) => {
    const user_id = req.query.user_id ? Number(req.query.user_id) : undefined;
    res.json(db.getBookings(user_id));
  });

  app.post('/api/bookings', (req: Request, res: Response) => {
    const {
      user_id,
      worker_id,
      booking_date,
      booking_details,
      booking_problem,
      booking_amount,
      area_id
    } = req.body;

    if (!user_id || !worker_id || !booking_date) {
      return res.status(400).json({ error: 'User, worker, and booking date are required' });
    }

    const booking = db.createBooking({
      user_id: Number(user_id),
      worker_id: Number(worker_id),
      booking_date,
      booking_details: booking_details || 'Standard Service Appointment',
      booking_problem: booking_problem || '',
      booking_amount: Number(booking_amount) || 1000,
      area_id: Number(area_id) || 1
    });

    res.status(201).json(booking);
  });

  app.patch('/api/bookings/:id/status', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const { status } = req.body;
    const ok = db.updateBookingStatus(id, status);
    res.json({ success: ok });
  });

  app.delete('/api/bookings/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const ok = db.cancelBooking(id);
    res.json({ success: ok, message: ok ? 'Booking cancelled' : 'Booking not found' });
  });

  // Payments
  app.get('/api/payments', (_req: Request, res: Response) => {
    res.json(db.getPayments());
  });

  app.post('/api/payments', (req: Request, res: Response) => {
    const { user_id, booking_id, payment_date, payment_method, amount } = req.body;
    const created = db.addPayment({
      user_id: Number(user_id),
      booking_id: Number(booking_id),
      payment_date: payment_date || new Date().toLocaleDateString('en-GB'),
      payment_method: payment_method || 'Cash',
      amount: Number(amount) || 1000,
      status: 'Paid'
    });

    res.status(201).json(created);
  });

  // Direct registration email test endpoint for verification
  app.post('/api/test-email', async (req: Request, res: Response) => {
    const { to, name } = req.body;
    if (!to) {
      return res.status(400).json({ error: 'Recipient email is required' });
    }
    const mockUser = {
      user_id: 99,
      user_name: name || 'Test User',
      user_email: to,
      gender: 'Male',
      password: '',
      address: 'Navrangpura, Ahmedabad',
      user_mobileno: '+91 98250 12345'
    };
    const result = await sendWelcomeRegistrationEmail(mockUser);
    res.json(result);
  });

  // Contact Support endpoint
  app.post('/api/contact', async (req: Request, res: Response) => {
    try {
      const { name, email, message } = req.body;
      if (!name || !email || !message) {
        return res.status(400).json({ error: 'Name, email, and message are required' });
      }

      const result = await sendContactInquiryEmail({
        name: String(name).trim(),
        email: String(email).trim(),
        message: String(message).trim()
      });

      if (!result.success) {
        return res.status(500).json({ error: result.error || 'Failed to send message' });
      }

      res.json({
        success: true,
        message: 'Your inquiry has been sent to our support desk.'
      });
    } catch (err: any) {
      console.error('[ContactAPI] Error:', err);
      res.status(500).json({ error: err.message || 'Failed to send message' });
    }
  });

  // Feedbacks
  app.get('/api/feedbacks', (_req: Request, res: Response) => {
    res.json(db.getFeedbacks());
  });

  app.post('/api/feedbacks', (req: Request, res: Response) => {
    const { user_id, worker_id, feedback_details, feedback_date, rating } = req.body;
    if (!user_id || !worker_id || !feedback_details) {
      return res.status(400).json({ error: 'User, worker, and feedback details required' });
    }

    const created = db.addFeedback({
      user_id: Number(user_id),
      worker_id: Number(worker_id),
      feedback_details,
      feedback_date: feedback_date || new Date().toISOString().split('T')[0],
      rating: Number(rating) || 5
    });

    res.status(201).json(created);
  });

  // Admin Dashboard stats & controls
  app.get('/api/admin/stats', (_req: Request, res: Response) => {
    res.json(db.getStats());
  });

  app.get('/api/admin/admins', (_req: Request, res: Response) => {
    res.json(db.getAdmins());
  });

  app.post('/api/admin/admins', (req: Request, res: Response) => {
    const { admin_name, email, password } = req.body;
    if (!admin_name || !email || !password) {
      return res.status(400).json({ error: 'All fields required' });
    }
    const admin = db.addAdmin(admin_name, email, password);
    res.status(201).json(admin);
  });

  app.post('/api/admin/reset-database', (_req: Request, res: Response) => {
    db.resetToDefault();
    res.json({ success: true, message: 'Database reset to default seed data', stats: db.getStats() });
  });

  // ================= VITE DEV / PROD MIDDLEWARE =================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      root: ROOT_DIR,
      server: {
        middlewareMode: true,
        watch: process.env.DISABLE_HMR === 'true' ? null : {}
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(ROOT_DIR, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(ROOT_DIR, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[BookMyWorker] Full-stack engine running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
