import React, { useState, useEffect, useMemo } from 'react';
import {
  Wrench,
  Shield,
  User,
  Users,
  Calendar,
  MapPin,
  Star,
  Phone,
  Mail,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  ArrowRight,
  Lock,
  RefreshCw,
  X,
  CreditCard,
  MessageSquare,
  LogOut,
  SlidersHorizontal,
  Briefcase,
  Layers,
  ChevronRight,
  Info,
  Check,
  Zap
} from 'lucide-react';

interface Category {
  category_id: number;
  category_name: string;
}

interface Area {
  area_id: number;
  area_name: string;
}

interface Worker {
  worker_id: number;
  worker_name: string;
  gender: string;
  worker_email: string;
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

interface UserProfile {
  user_id: number;
  user_name: string;
  user_email: string;
  address?: string;
  user_mobileno?: string | number;
}

interface AdminProfile {
  admin_id: number;
  admin_name: string;
  email: string;
}

interface Booking {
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

interface Payment {
  payment_id: number;
  user_id: number;
  booking_id: number;
  payment_date: string;
  payment_method: string;
  amount?: number;
  status?: string;
}

interface Feedback {
  feedback_id: number;
  user_id: number;
  worker_id: number;
  feedback_details: string;
  feedback_date: string;
  rating?: number;
  user_name?: string;
  worker_name?: string;
}

interface Stats {
  total_users: number;
  total_workers: number;
  total_bookings: number;
  total_categories: number;
  total_areas: number;
  total_payments: number;
  total_feedbacks: number;
  total_revenue: number;
}

export default function App() {
  // Navigation & View Mode
  const [activeTab, setActiveTab] = useState<'customer' | 'admin'>('customer');
  const [customerPage, setCustomerPage] = useState<'home' | 'experts' | 'my-bookings' | 'feedback' | 'about' | 'contact' | 'login' | 'register' | 'forgot-password' | 'change-password'>('home');
  const [adminPage, setAdminPage] = useState<'dashboard' | 'categories' | 'areas' | 'workers' | 'users' | 'bookings' | 'payments' | 'feedbacks' | 'admins'>('dashboard');

  // Application Data
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [adminsList, setAdminsList] = useState<AdminProfile[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Authentication states
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('bmw_user');
    return saved ? JSON.parse(saved) : {
      user_id: 1,
      user_name: 'Ananya Roy',
      user_email: 'a@gmail.com',
      address: 'Paldi, Ahmedabad',
      user_mobileno: '9898123456'
    };
  });

  const [currentAdmin, setCurrentAdmin] = useState<AdminProfile | null>(() => {
    const saved = localStorage.getItem('bmw_admin');
    return saved ? JSON.parse(saved) : null;
  });

  // Filters for Experts
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedArea, setSelectedArea] = useState<string>('all');

  // Modals & Action States
  const [selectedWorkerForDetail, setSelectedWorkerForDetail] = useState<Worker | null>(null);
  const [bookingWorker, setBookingWorker] = useState<Worker | null>(null);
  const [bookingDate, setBookingDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [bookingProblem, setBookingProblem] = useState('');
  const [bookingDetails, setBookingDetails] = useState('');

  // Forms
  const [loginEmail, setLoginEmail] = useState('a@gmail.com');
  const [loginPassword, setLoginPassword] = useState('123465');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regGender, setRegGender] = useState('Male');
  const [regAddress, setRegAddress] = useState('');
  const [regPhone, setRegPhone] = useState('');

  // Admin Login Form
  const [adminLoginEmail, setAdminLoginEmail] = useState('admin@gmail.com');
  const [adminLoginPassword, setAdminLoginPassword] = useState('123');

  // Admin Forms
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newAreaName, setNewAreaName] = useState('');
  const [showAddWorkerModal, setShowAddWorkerModal] = useState(false);
  const [newWorkerName, setNewWorkerName] = useState('');
  const [newWorkerEmail, setNewWorkerEmail] = useState('');
  const [newWorkerPhone, setNewWorkerPhone] = useState('');
  const [newWorkerCat, setNewWorkerCat] = useState('');
  const [newWorkerArea, setNewWorkerArea] = useState('');
  const [newWorkerPrice, setNewWorkerPrice] = useState('1000');
  const [newWorkerBio, setNewWorkerBio] = useState('');
  const [newWorkerPhoto, setNewWorkerPhoto] = useState('');

  // Customer Feedback Form
  const [fbWorkerId, setFbWorkerId] = useState('');
  const [fbRating, setFbRating] = useState('5');
  const [fbText, setFbText] = useState('');

  // Password forms
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [retrievedPassword, setRetrievedPassword] = useState('');

  // Contact Form
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [submittingContact, setSubmittingContact] = useState(false);

  // Toast Helper
  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch initial database resources
  const loadData = async () => {
    setLoading(true);
    try {
      const [catsRes, areasRes, workersRes, statsRes] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/areas'),
        fetch('/api/workers'),
        fetch('/api/admin/stats')
      ]);

      if (catsRes.ok) setCategories(await catsRes.json());
      if (areasRes.ok) setAreas(await areasRes.json());
      if (workersRes.ok) setWorkers(await workersRes.json());
      if (statsRes.ok) setStats(await statsRes.json());

      if (currentUser) {
        const bookingsRes = await fetch(`/api/bookings?user_id=${currentUser.user_id}`);
        if (bookingsRes.ok) setBookings(await bookingsRes.json());
      }

      const fbRes = await fetch('/api/feedbacks');
      if (fbRes.ok) setFeedbacks(await fbRes.json());
    } catch (err) {
      console.error('Failed fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadAdminData = async () => {
    try {
      const [allBookings, allPayments, allUsers, allAdmins, statsRes] = await Promise.all([
        fetch('/api/bookings'),
        fetch('/api/payments'),
        fetch('/api/users'),
        fetch('/api/admin/admins'),
        fetch('/api/admin/stats')
      ]);

      if (allBookings.ok) setBookings(await allBookings.json());
      if (allPayments.ok) setPayments(await allPayments.json());
      if (allUsers.ok) setUsersList(await allUsers.json());
      if (allAdmins.ok) setAdminsList(await allAdmins.json());
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (err) {
      console.error('Admin data fetch error:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser?.user_id]);

  useEffect(() => {
    if (activeTab === 'admin' && currentAdmin) {
      loadAdminData();
    }
  }, [activeTab, currentAdmin]);

  // Filtered Workers
  const filteredWorkers = useMemo(() => {
    return workers.filter((w) => {
      const matchesCategory =
        selectedCategory === 'all' || String(w.category) === String(selectedCategory);
      const matchesArea =
        selectedArea === 'all' || String(w.area_id) === String(selectedArea);
      const matchesSearch =
        !searchQuery.trim() ||
        w.worker_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (w.category_name && w.category_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (w.about_worker && w.about_worker.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCategory && matchesArea && matchesSearch;
    });
  }, [workers, selectedCategory, selectedArea, searchQuery]);

  // Auth Handlers
  const handleCustomerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');

      setCurrentUser(data.user);
      localStorage.setItem('bmw_user', JSON.stringify(data.user));
      showToast(`Welcome back, ${data.user.user_name}!`);
      setCustomerPage('home');
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCustomerRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_name: regName,
          user_email: regEmail,
          password: regPassword,
          gender: regGender,
          address: regAddress,
          user_mobileno: regPhone
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');

      setCurrentUser(data.user);
      localStorage.setItem('bmw_user', JSON.stringify(data.user));
      showToast('Account created successfully!');
      setCustomerPage('home');
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminLoginEmail, password: adminLoginPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Admin login failed');

      setCurrentAdmin(data.admin);
      localStorage.setItem('bmw_admin', JSON.stringify(data.admin));
      showToast(`Logged in as Administrator (${data.admin.admin_name})`);
      loadAdminData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Booking submit
  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      showToast('Please login first to book a service', 'error');
      setCustomerPage('login');
      setBookingWorker(null);
      return;
    }
    if (!bookingWorker) return;

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: currentUser.user_id,
          worker_id: bookingWorker.worker_id,
          booking_date: bookingDate,
          booking_problem: bookingProblem || 'General Maintenance Inspection',
          booking_details: bookingDetails || `Service requested for ${bookingWorker.worker_name}`,
          booking_amount: bookingWorker.worker_price,
          area_id: bookingWorker.area_id
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit booking');

      showToast(`Booking #${data.booking_id} confirmed for ${bookingWorker.worker_name}!`);
      setBookingWorker(null);
      setBookingProblem('');
      setBookingDetails('');
      loadData();
      setCustomerPage('my-bookings');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Feedback submit
  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      showToast('Please login to submit feedback', 'error');
      return;
    }
    if (!fbWorkerId) {
      showToast('Please select a technician', 'error');
      return;
    }

    try {
      const res = await fetch('/api/feedbacks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: currentUser.user_id,
          worker_id: Number(fbWorkerId),
          feedback_details: fbText,
          rating: Number(fbRating),
          feedback_date: new Date().toISOString().split('T')[0]
        })
      });

      if (!res.ok) throw new Error('Feedback submission failed');

      showToast('Thank you! Your feedback has been published.');
      setFbText('');
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Contact Form Submission
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nameToSend = contactName.trim() || currentUser?.user_name || '';
    const emailToSend = contactEmail.trim() || currentUser?.user_email || '';
    const messageToSend = contactMessage.trim();

    if (!nameToSend || !emailToSend || !messageToSend) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    setSubmittingContact(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameToSend,
          email: emailToSend,
          message: messageToSend
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send message');

      showToast('Thank you! Your inquiry has been sent to our support desk.');
      setContactMessage('');
      setCustomerPage('home');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingContact(false);
    }
  };

  // Admin Actions
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category_name: newCategoryName.trim() })
      });
      if (!res.ok) throw new Error('Failed to add category');
      setNewCategoryName('');
      showToast('Category added successfully!');
      loadData();
      loadAdminData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      showToast('Category deleted');
      loadData();
      loadAdminData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleAddArea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAreaName.trim()) return;
    try {
      const res = await fetch('/api/areas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ area_name: newAreaName.trim() })
      });
      if (!res.ok) throw new Error('Failed to add area');
      setNewAreaName('');
      showToast('Area added successfully!');
      loadData();
      loadAdminData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteArea = async (id: number) => {
    if (!confirm('Are you sure you want to delete this service area?')) return;
    try {
      await fetch(`/api/areas/${id}`, { method: 'DELETE' });
      showToast('Area deleted');
      loadData();
      loadAdminData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleAddWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/workers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          worker_name: newWorkerName,
          gender: 'Male',
          worker_email: newWorkerEmail,
          password: '123',
          worker_mobileno: newWorkerPhone || '9898123456',
          category: Number(newWorkerCat) || (categories[0]?.category_id || 1),
          area_id: Number(newWorkerArea) || (areas[0]?.area_id || 1),
          worker_price: Number(newWorkerPrice) || 1000,
          about_worker: newWorkerBio || 'Experienced certified field technician',
          worker_photo: newWorkerPhoto || 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=400&auto=format&fit=crop&q=80'
        })
      });
      if (!res.ok) throw new Error('Failed to add worker');
      showToast('Expert worker profile created!');
      setShowAddWorkerModal(false);
      setNewWorkerName('');
      setNewWorkerEmail('');
      setNewWorkerPhone('');
      setNewWorkerBio('');
      loadData();
      loadAdminData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteWorker = async (id: number) => {
    if (!confirm('Delete this worker profile?')) return;
    try {
      await fetch(`/api/workers/${id}`, { method: 'DELETE' });
      showToast('Worker profile deleted');
      loadData();
      loadAdminData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateBookingStatus = async (id: number, status: Booking['status']) => {
    try {
      await fetch(`/api/bookings/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      showToast(`Booking #${id} updated to ${status}`);
      loadData();
      loadAdminData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleResetDatabase = async () => {
    if (!confirm('Reset database to original sample data from seed_db.py?')) return;
    try {
      const res = await fetch('/api/admin/reset-database', { method: 'POST' });
      const data = await res.json();
      showToast(data.message);
      loadData();
      loadAdminData();
    } catch (err: any) {
      showToast('Reset failed', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-white font-medium text-sm transition-all duration-300 ${
            toastMessage.type === 'error'
              ? 'bg-rose-600 shadow-rose-900/20'
              : toastMessage.type === 'info'
              ? 'bg-sky-600 shadow-sky-900/20'
              : 'bg-emerald-600 shadow-emerald-900/20'
          }`}
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>{toastMessage.text}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner & Mode Switcher Bar */}
      <div className="bg-slate-900 text-slate-200 px-4 py-2 border-b border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Full-Stack Engine Online
            </span>
            <span className="hidden md:inline text-slate-500">|</span>
            <span className="hidden md:inline text-slate-400">
              BookMyWorker - Python Flask & Express Unified Architecture
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 mr-1 hidden sm:inline">Portal View:</span>
            <div className="inline-flex rounded-lg bg-slate-800 p-0.5 border border-slate-700">
              <button
                onClick={() => setActiveTab('customer')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === 'customer'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Customer Portal
              </button>
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === 'admin'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Admin Panel
              </button>
            </div>

            {/* Quick Demo Login Switcher */}
            <button
              onClick={() => {
                if (activeTab === 'customer') {
                  setCurrentUser({
                    user_id: 1,
                    user_name: 'Ananya Roy',
                    user_email: 'a@gmail.com',
                    address: 'Paldi, Ahmedabad',
                    user_mobileno: '9898123456'
                  });
                  showToast('Switched to Demo Customer (a@gmail.com)');
                } else {
                  setCurrentAdmin({
                    admin_id: 1,
                    admin_name: 'Administrator',
                    email: 'admin@gmail.com'
                  });
                  showToast('Switched to Demo Admin (admin@gmail.com)');
                }
              }}
              title="1-Click Login with pre-seeded demo user"
              className="px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 font-medium flex items-center gap-1"
            >
              <Zap className="w-3 h-3 text-amber-400" />
              1-Click Demo Login
            </button>
          </div>
        </div>
      </div>

      {/* Main Header / Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <button
              onClick={() => {
                if (activeTab === 'customer') setCustomerPage('home');
                else setAdminPage('dashboard');
              }}
              className="flex items-center gap-3 text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-xl tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
                  BookMy<span className="text-blue-600">Worker</span>
                </span>
                <span className="block text-[10px] font-semibold text-slate-600 tracking-wider uppercase -mt-0.5">
                  Home Maintenance & Services
                </span>
              </div>
            </button>

            {/* Customer Navigation Links */}
            {activeTab === 'customer' && (
              <nav className="hidden md:flex items-center gap-1">
                <button
                  onClick={() => setCustomerPage('home')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                    customerPage === 'home'
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Home
                </button>
                <button
                  onClick={() => setCustomerPage('experts')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                    customerPage === 'experts'
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Find Experts
                </button>
                <button
                  onClick={() => setCustomerPage('my-bookings')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors relative ${
                    customerPage === 'my-bookings'
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  My Bookings
                  {bookings.length > 0 && (
                    <span className="ml-1.5 px-1.5 py-0.5 text-[10px] bg-blue-600 text-white rounded-full font-bold">
                      {bookings.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setCustomerPage('feedback')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                    customerPage === 'feedback'
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Reviews & Feedback
                </button>
                <button
                  onClick={() => setCustomerPage('about')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                    customerPage === 'about'
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  About Us
                </button>
                <button
                  onClick={() => setCustomerPage('contact')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                    customerPage === 'contact'
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Contact
                </button>
              </nav>
            )}

            {/* Admin Header Links */}
            {activeTab === 'admin' && (
              <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Admin Control Dashboard
              </span>
            )}
          </div>

          {/* Right Header: User / Auth Controls */}
          <div className="flex items-center gap-3">
            {activeTab === 'customer' ? (
              currentUser ? (
                <div className="flex items-center gap-3">
                  <div className="hidden sm:block text-right">
                    <div className="text-sm font-semibold text-slate-800">{currentUser.user_name}</div>
                    <div className="text-[11px] text-slate-600">{currentUser.user_email}</div>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center border border-blue-200">
                    {currentUser.user_name.charAt(0).toUpperCase()}
                  </div>
                  <button
                    onClick={() => {
                      setCurrentUser(null);
                      localStorage.removeItem('bmw_user');
                      showToast('Logged out of customer session', 'info');
                    }}
                    title="Log Out"
                    className="p-2 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCustomerPage('login')}
                    className="px-3.5 py-1.5 rounded-lg text-sm font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => setCustomerPage('register')}
                    className="px-4 py-1.5 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors"
                  >
                    Register
                  </button>
                </div>
              )
            ) : currentAdmin ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-800 block">
                    {currentAdmin.admin_name}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-medium">Administrator</span>
                </div>
                <button
                  onClick={() => {
                    setCurrentAdmin(null);
                    localStorage.removeItem('bmw_admin');
                    showToast('Admin logged out', 'info');
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-600">Please login to access admin controls</span>
            )}
          </div>
        </div>
      </header>

      {/* ================= CUSTOMER PORTAL ================= */}
      {activeTab === 'customer' && (
        <main className="flex-1 pb-16">
          {/* HOME VIEW */}
          {customerPage === 'home' && (
            <div>
              {/* Hero Banner */}
              <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-slate-50 border-b border-slate-200 py-16 sm:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    <div className="lg:col-span-7 space-y-6">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100/80 text-blue-700 text-xs font-semibold">
                        <SparklesIcon className="w-3.5 h-3.5" />
                        Verified Experts in 25+ Service Areas
                      </div>

                      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                        Instant, Reliable Workers for <br />
                        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                          Every Home Maintenance Need
                        </span>
                      </h1>

                      <p className="text-lg text-slate-600 max-w-xl leading-relaxed">
                        Book certified electricians, AC technicians, plumbers, and carpenters in minutes with upfront fixed pricing and verified technician guarantees.
                      </p>

                      {/* Interactive Search Bar */}
                      <div className="bg-white p-2.5 rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200 flex flex-col sm:flex-row gap-2 max-w-2xl">
                        <div className="flex-1 flex items-center px-3 gap-2 border-b sm:border-b-0 sm:border-r border-slate-200 pb-2 sm:pb-0">
                          <Search className="w-4 h-4 text-slate-600" />
                          <input
                            type="text"
                            placeholder="What service do you need? (e.g. AC Repair, Wiring)"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full text-sm bg-transparent outline-none text-slate-800 placeholder-slate-400"
                          />
                        </div>

                        <div className="flex-1 flex items-center px-3 gap-2">
                          <MapPin className="w-4 h-4 text-slate-600" />
                          <select
                            value={selectedArea}
                            onChange={(e) => setSelectedArea(e.target.value)}
                            className="w-full text-sm bg-transparent outline-none text-slate-800 cursor-pointer"
                          >
                            <option value="all">All Service Areas (25 Areas)</option>
                            {areas.map((a) => (
                              <option key={a.area_id} value={a.area_id}>
                                {a.area_name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          onClick={() => setCustomerPage('experts')}
                          className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-md shadow-blue-500/20"
                        >
                          Find Expert
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Trust Metric Badges */}
                      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 max-w-lg">
                        <div>
                          <div className="text-2xl font-black text-slate-900">100%</div>
                          <div className="text-xs text-slate-600 font-medium">Background Checked</div>
                        </div>
                        <div>
                          <div className="text-2xl font-black text-slate-900">60 Min</div>
                          <div className="text-xs text-slate-600 font-medium">Fast Dispatch</div>
                        </div>
                        <div>
                          <div className="text-2xl font-black text-slate-900">4.9 ★</div>
                          <div className="text-xs text-slate-600 font-medium">Customer Rating</div>
                        </div>
                      </div>
                    </div>

                    {/* Hero Illustration / Quick Booking Preview */}
                    <div className="lg:col-span-5">
                      <div className="bg-white p-6 rounded-3xl shadow-2xl border border-slate-200/90 relative">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                          <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                              Instant Service Booking
                            </span>
                            <h3 className="font-bold text-slate-900 text-base">Book Technician Now</h3>
                          </div>
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Available Now
                          </span>
                        </div>

                        <div className="space-y-4 my-5">
                          {workers.slice(0, 3).map((w) => (
                            <div
                              key={w.worker_id}
                              onClick={() => {
                                setBookingWorker(w);
                              }}
                              className="p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 cursor-pointer transition-all flex items-center justify-between group"
                            >
                              <div className="flex items-center gap-3">
                                <img
                                  src={w.worker_photo}
                                  alt={w.worker_name}
                                  className="w-11 h-11 rounded-full object-cover border border-slate-200"
                                />
                                <div>
                                  <div className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
                                    {w.worker_name}
                                  </div>
                                  <div className="text-xs text-slate-600">
                                    {w.category_name} • {w.area_name}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-extrabold text-slate-900">₹{w.worker_price}</div>
                                <div className="text-[11px] text-blue-600 font-medium group-hover:underline">
                                  Book →
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="bg-slate-50 p-3.5 rounded-xl text-xs text-slate-600 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>No upfront payment required. Pay after service completion.</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Service Categories Section */}
              <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Popular Services
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                      Browse by Category
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedCategory('all');
                      setCustomerPage('experts');
                    }}
                    className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    View All Experts ({workers.length})
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {categories.map((cat) => {
                    const count = workers.filter((w) => w.category === cat.category_id).length;
                    return (
                      <button
                        key={cat.category_id}
                        onClick={() => {
                          setSelectedCategory(String(cat.category_id));
                          setCustomerPage('experts');
                        }}
                        className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-blue-500 hover:shadow-lg hover:-translate-y-0.5 transition-all text-center flex flex-col items-center justify-center gap-3 group"
                      >
                        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          <Wrench className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
                            {cat.category_name}
                          </div>
                          <div className="text-xs text-slate-600 mt-0.5">
                            {count} {count === 1 ? 'Expert' : 'Experts'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Verified Workers Directory Preview */}
              <section className="py-12 bg-slate-100/60 border-y border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                        Top Rated
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                        Featured Service Technicians
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {workers.map((worker) => (
                      <WorkerCard
                        key={worker.worker_id}
                        worker={worker}
                        onViewDetail={() => setSelectedWorkerForDetail(worker)}
                        onBook={() => setBookingWorker(worker)}
                      />
                    ))}
                  </div>
                </div>
              </section>

              {/* Live Testimonials from Feedback Database */}
              <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-12">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    Real Customer Reviews
                  </span>
                  <h2 className="text-3xl font-extrabold text-slate-900 mt-1">
                    What Our Clients Say
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {feedbacks.slice(0, 4).map((fb) => (
                    <div
                      key={fb.feedback_id}
                      className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-amber-500">
                          {Array.from({ length: fb.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <span className="text-xs text-slate-600">{fb.feedback_date}</span>
                      </div>
                      <p className="text-sm text-slate-700 italic">"{fb.feedback_details}"</p>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">{fb.user_name}</span>
                        <span>Service by: <strong className="text-blue-600">{fb.worker_name}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* FIND EXPERTS DIRECTORY VIEW */}
          {customerPage === 'experts' && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <div className="mb-8">
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                  Expert Service Workers Directory
                </h1>
                <p className="text-slate-600 mt-1">
                  Showing {filteredWorkers.length} available technicians across 25 areas
                </p>
              </div>

              {/* Filter Controls */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Search by Name or Skill</label>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="e.g. Ramesh, AC, wiring"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Service Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="all">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.category_id} value={c.category_id}>
                        {c.category_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Location / Area</label>
                  <select
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="all">All Service Areas (25)</option>
                    {areas.map((a) => (
                      <option key={a.area_id} value={a.area_id}>
                        {a.area_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Workers Grid */}
              {filteredWorkers.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
                  <SlidersHorizontal className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-slate-800">No experts found</h3>
                  <p className="text-sm text-slate-500 mt-1">Try clearing your search query or filters.</p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                      setSelectedArea('all');
                    }}
                    className="mt-4 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-semibold hover:bg-blue-100 transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredWorkers.map((worker) => (
                    <WorkerCard
                      key={worker.worker_id}
                      worker={worker}
                      onViewDetail={() => setSelectedWorkerForDetail(worker)}
                      onBook={() => setBookingWorker(worker)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MY BOOKINGS VIEW */}
          {customerPage === 'my-bookings' && (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                    My Service Appointments
                  </h1>
                  <p className="text-slate-600 mt-1">
                    Track your booked maintenance services and technician visits
                  </p>
                </div>
                <button
                  onClick={() => setCustomerPage('experts')}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors flex items-center gap-2 self-start"
                >
                  <Plus className="w-4 h-4" />
                  Book New Worker
                </button>
              </div>

              {!currentUser ? (
                <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
                  <Lock className="w-10 h-10 text-blue-600 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-slate-900">Please Login to View Your Bookings</h3>
                  <p className="text-sm text-slate-600 mt-1 mb-4">
                    Access your active and past maintenance service appointments.
                  </p>
                  <button
                    onClick={() => setCustomerPage('login')}
                    className="px-5 py-2.5 bg-blue-600 text-white font-semibold text-sm rounded-xl hover:bg-blue-700"
                  >
                    Go to Login
                  </button>
                </div>
              ) : bookings.length === 0 ? (
                <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
                  <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-slate-800">No bookings yet</h3>
                  <p className="text-sm text-slate-500 mt-1 mb-6">
                    You haven't scheduled any service technician appointments yet.
                  </p>
                  <button
                    onClick={() => setCustomerPage('experts')}
                    className="px-5 py-2.5 bg-blue-600 text-white font-semibold text-sm rounded-xl hover:bg-blue-700"
                  >
                    Explore Experts Now
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div
                      key={booking.booking_id}
                      className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-600">
                            Booking #{booking.booking_id}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              booking.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : booking.status === 'Cancelled'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {booking.status || 'Confirmed'}
                          </span>
                          <span className="text-xs text-slate-600 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {booking.booking_date}
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-slate-900">
                          {booking.worker_name} •{' '}
                          <span className="text-blue-600">{booking.category_name}</span>
                        </h4>

                        <p className="text-xs text-slate-600">
                          <strong>Issue Details:</strong>{' '}
                          {booking.booking_details || booking.booking_problem || 'Standard maintenance visit'}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-600" />
                            {booking.area_name}
                          </span>
                          <span className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-slate-600" />
                            Worker Phone: {booking.worker_phone}
                          </span>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 gap-2">
                        <div className="text-right">
                          <span className="text-xs text-slate-600 block">Service Amount</span>
                          <span className="text-lg font-black text-slate-900">
                            ₹{booking.booking_amount}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setFbWorkerId(String(booking.worker_id));
                              setCustomerPage('feedback');
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                          >
                            Leave Review
                          </button>
                          {booking.status !== 'Cancelled' && (
                            <button
                              onClick={async () => {
                                if (!confirm('Cancel this appointment?')) return;
                                await fetch(`/api/bookings/${booking.booking_id}`, { method: 'DELETE' });
                                showToast('Appointment cancelled');
                                loadData();
                              }}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* FEEDBACK & REVIEWS VIEW */}
          {customerPage === 'feedback' && (
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <div className="mb-8 text-center max-w-xl mx-auto">
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                  Service Reviews & Feedback
                </h1>
                <p className="text-slate-600 mt-1">
                  Share your experience with our technicians and read real verified reviews
                </p>
              </div>

              {/* Submit Feedback Form */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md mb-12">
                <h3 className="font-bold text-slate-900 text-lg mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                  Submit Feedback for a Technician
                </h3>

                <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Select Technician *
                      </label>
                      <select
                        required
                        value={fbWorkerId}
                        onChange={(e) => setFbWorkerId(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option value="">-- Choose Worker --</option>
                        {workers.map((w) => (
                          <option key={w.worker_id} value={w.worker_id}>
                            {w.worker_name} ({w.category_name})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Service Rating *
                      </label>
                      <select
                        value={fbRating}
                        onChange={(e) => setFbRating(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option value="5">⭐⭐⭐⭐⭐ 5 Stars - Exceptional</option>
                        <option value="4">⭐⭐⭐⭐ 4 Stars - Very Good</option>
                        <option value="3">⭐⭐⭐ 3 Stars - Average</option>
                        <option value="2">⭐⭐ 2 Stars - Needs Improvement</option>
                        <option value="1">⭐ 1 Star - Poor</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Your Comments / Experience *
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Write your review here. Was the technician on time? Quality of work?"
                      value={fbText}
                      onChange={(e) => setFbText(e.target.value)}
                      className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-slate-500">
                      Posting as: <strong>{currentUser ? currentUser.user_name : 'Guest (Please Login)'}</strong>
                    </span>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm"
                    >
                      Post Review
                    </button>
                  </div>
                </form>
              </div>

              {/* Feedbacks List */}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900 text-lg">Recent Community Testimonials ({feedbacks.length})</h3>
                <div className="grid grid-cols-1 gap-4">
                  {feedbacks.map((fb) => (
                    <div
                      key={fb.feedback_id}
                      className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: fb.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <span className="text-xs text-slate-600">{fb.feedback_date}</span>
                      </div>
                      <p className="text-sm text-slate-800">"{fb.feedback_details}"</p>
                      <div className="text-xs text-slate-600 flex items-center justify-between pt-2 border-t border-slate-100">
                        <span className="font-medium text-slate-800">Review by: {fb.user_name}</span>
                        <span>Worker: <strong className="text-blue-600">{fb.worker_name}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ABOUT US VIEW */}
          {customerPage === 'about' && (
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                  <Info className="w-3.5 h-3.5" />
                  About BookMyWorker / Meet Platform
                </div>

                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                  Reliable Home Maintenance Built for Speed & Trust
                </h1>

                <p className="text-slate-600 leading-relaxed text-base">
                  BookMyWorker (originally Meet E-Services) connects homeowners and businesses with vetted, background-checked professional technicians. Whether it's an emergency short-circuit, seasonal split AC deep cleaning, clogged drain pipe repair, or wooden cabinetry assembly, we ensure prompt arrival and transparent upfront pricing.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 mb-2" />
                    <h4 className="font-bold text-slate-900 text-sm">Vetted Professionals</h4>
                    <p className="text-xs text-slate-600 mt-1">Every worker is identity-verified and skills-tested.</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <Clock className="w-6 h-6 text-blue-600 mb-2" />
                    <h4 className="font-bold text-slate-900 text-sm">60-Min Dispatch</h4>
                    <p className="text-xs text-slate-600 mt-1">Local area coverage across all 25 neighborhood zones.</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <Shield className="w-6 h-6 text-indigo-600 mb-2" />
                    <h4 className="font-bold text-slate-900 text-sm">Service Warranty</h4>
                    <p className="text-xs text-slate-600 mt-1">Guaranteed post-service satisfaction on all jobs.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CONTACT US VIEW */}
          {customerPage === 'contact' && (
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Contact Our Support Team</h1>
                <p className="text-slate-600 text-sm mb-6">
                  Have a question or need emergency support? Send us a message and our helpline team will assist you.
                </p>

                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Your Name</label>
                      <input
                        required
                        type="text"
                        value={contactName !== '' ? contactName : (currentUser?.user_name || '')}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                      <input
                        required
                        type="email"
                        value={contactEmail !== '' ? contactEmail : (currentUser?.user_email || '')}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Message / Service Query</label>
                    <textarea
                      required
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Describe your maintenance requirement or question..."
                      className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingContact}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm cursor-pointer"
                  >
                    {submittingContact ? 'Submitting Message...' : 'Submit Message'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* CUSTOMER LOGIN VIEW */}
          {customerPage === 'login' && (
            <div className="max-w-md mx-auto px-4 py-16">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-black text-slate-900">Customer Login</h2>
                  <p className="text-xs text-slate-500 mt-1">Book services and view appointment history</p>
                </div>

                {/* Demo quick credential helper */}
                <div className="mb-4 p-3 bg-blue-50/80 rounded-xl border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
                  <div>
                    <strong>Default User:</strong> a@gmail.com / 123465
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginEmail('a@gmail.com');
                      setLoginPassword('123465');
                    }}
                    className="underline font-bold text-blue-700 hover:text-blue-900"
                  >
                    Fill In
                  </button>
                </div>

                <form onSubmit={handleCustomerLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                    <input
                      required
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                    <input
                      required
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => setCustomerPage('forgot-password')}
                      className="text-blue-600 hover:underline"
                    >
                      Forgot Password?
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerPage('register')}
                      className="text-slate-600 hover:text-slate-900"
                    >
                      Create Account →
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
                  >
                    Login
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* CUSTOMER REGISTER VIEW */}
          {customerPage === 'register' && (
            <div className="max-w-lg mx-auto px-4 py-12">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-black text-slate-900">Create Customer Account</h2>
                  <p className="text-xs text-slate-500 mt-1">Register to book local home maintenance specialists</p>
                </div>

                <form onSubmit={handleCustomerRegister} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. John Doe"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                      <input
                        required
                        type="email"
                        placeholder="john@example.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
                      <input
                        required
                        type="tel"
                        placeholder="9898123456"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Gender</label>
                      <select
                        value={regGender}
                        onChange={(e) => setRegGender(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
                      <input
                        required
                        type="password"
                        placeholder="Min 6 characters"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Home Address / Landmark</label>
                    <input
                      type="text"
                      placeholder="e.g. Flat 301, Sunshine Heights, Paldi"
                      value={regAddress}
                      onChange={(e) => setRegAddress(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
                  >
                    Complete Registration
                  </button>

                  <div className="text-center pt-2 text-xs text-slate-600">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => setCustomerPage('login')}
                      className="text-blue-600 font-bold hover:underline"
                    >
                      Login here
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* FORGOT PASSWORD VIEW */}
          {customerPage === 'forgot-password' && (
            <div className="max-w-md mx-auto px-4 py-16">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
                <h2 className="text-2xl font-black text-slate-900 mb-2">Password Recovery</h2>
                <p className="text-xs text-slate-500 mb-6">Enter your registered email to retrieve your password</p>

                {retrievedPassword && (
                  <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800">
                    {retrievedPassword}
                  </div>
                )}

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const res = await fetch('/api/auth/forgot-password', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ user_email: forgotEmail })
                      });
                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error);
                      setRetrievedPassword(data.message);
                    } catch (err: any) {
                      showToast(err.message, 'error');
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                    <input
                      required
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-blue-600 text-white font-semibold text-sm rounded-xl hover:bg-blue-700"
                  >
                    Retrieve Password
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomerPage('login')}
                    className="w-full text-center text-xs text-slate-500 hover:underline"
                  >
                    Back to Login
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ================= ADMIN CONTROL PANEL ================= */}
      {activeTab === 'admin' && (
        <div className="flex-1 flex flex-col lg:flex-row">
          {!currentAdmin ? (
            /* ADMIN LOGIN SCREEN */
            <div className="flex-1 flex items-center justify-center p-6 py-20 bg-slate-100">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full">
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <Shield className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-black text-slate-900">Admin Control Panel</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Sign in to manage categories, technicians, bookings, and users
                  </p>
                </div>

                <div className="mb-4 p-3 bg-indigo-50 rounded-xl border border-indigo-200 text-xs text-indigo-900 flex items-center justify-between">
                  <div>
                    <strong>Default Admin:</strong> admin@gmail.com / 123
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAdminLoginEmail('admin@gmail.com');
                      setAdminLoginPassword('123');
                    }}
                    className="underline font-bold text-indigo-700"
                  >
                    Fill In
                  </button>
                </div>

                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Admin Email</label>
                    <input
                      required
                      type="email"
                      value={adminLoginEmail}
                      onChange={(e) => setAdminLoginEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                    <input
                      required
                      type="password"
                      value={adminLoginPassword}
                      onChange={(e) => setAdminLoginPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
                  >
                    Sign In as Administrator
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* ADMIN AUTHENTICATED DASHBOARD */
            <div className="flex-1 flex flex-col lg:flex-row min-h-screen">
              {/* Sidebar */}
              <aside className="w-full lg:w-64 bg-slate-900 text-slate-300 p-4 border-r border-slate-800 shrink-0">
                <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Management Sections
                </div>
                <nav className="space-y-1">
                  {[
                    { id: 'dashboard', label: 'Overview Dashboard', icon: Briefcase },
                    { id: 'categories', label: `Categories (${categories.length})`, icon: Layers },
                    { id: 'areas', label: `Areas / Locations (${areas.length})`, icon: MapPin },
                    { id: 'workers', label: `Service Workers (${workers.length})`, icon: Users },
                    { id: 'bookings', label: `Bookings (${bookings.length})`, icon: Calendar },
                    { id: 'payments', label: `Payments (${payments.length})`, icon: CreditCard },
                    { id: 'users', label: `Customers (${usersList.length})`, icon: User },
                    { id: 'feedbacks', label: `Feedbacks (${feedbacks.length})`, icon: MessageSquare },
                    { id: 'admins', label: `Admin Users (${adminsList.length})`, icon: Shield }
                  ].map((item) => {
                    const Icon = item.icon;
                    const isActive = adminPage === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setAdminPage(item.id as any)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                          isActive
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>

                <div className="mt-8 pt-6 border-t border-slate-800 px-2 space-y-3">
                  <button
                    onClick={handleResetDatabase}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-amber-400 hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Reset Database to Seed
                  </button>
                </div>
              </aside>

              {/* Main Admin Content Area */}
              <div className="flex-1 p-6 lg:p-8 bg-slate-50 overflow-y-auto">
                {/* DASHBOARD OVERVIEW */}
                {adminPage === 'dashboard' && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-2xl font-black text-slate-900">Administrative Overview</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Real-time status of BookMyWorker / Meet platform database
                      </p>
                    </div>

                    {/* Stats Metric Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <div className="flex items-center justify-between text-slate-500 mb-2">
                          <span className="text-xs font-bold uppercase">Total Customers</span>
                          <User className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="text-3xl font-black text-slate-900">
                          {stats?.total_users || usersList.length}
                        </div>
                        <span className="text-xs text-slate-600 mt-1 block">Registered user accounts</span>
                      </div>

                      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <div className="flex items-center justify-between text-slate-500 mb-2">
                          <span className="text-xs font-bold uppercase">Active Technicians</span>
                          <Users className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div className="text-3xl font-black text-slate-900">
                          {stats?.total_workers || workers.length}
                        </div>
                        <span className="text-xs text-slate-600 mt-1 block">Across {areas.length} locations</span>
                      </div>

                      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <div className="flex items-center justify-between text-slate-500 mb-2">
                          <span className="text-xs font-bold uppercase">Total Bookings</span>
                          <Calendar className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div className="text-3xl font-black text-slate-900">
                          {stats?.total_bookings || bookings.length}
                        </div>
                        <span className="text-xs text-emerald-700 font-semibold mt-1 block">
                          ₹{stats?.total_revenue?.toLocaleString() || '3,000'} gross volume
                        </span>
                      </div>

                      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <div className="flex items-center justify-between text-slate-500 mb-2">
                          <span className="text-xs font-bold uppercase">Categories</span>
                          <Layers className="w-5 h-5 text-amber-600" />
                        </div>
                        <div className="text-3xl font-black text-slate-900">
                          {stats?.total_categories || categories.length}
                        </div>
                        <span className="text-xs text-slate-600 mt-1 block">Active service sectors</span>
                      </div>
                    </div>

                    {/* Recent Bookings Quick Table */}
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="font-bold text-slate-900 text-sm">Recent Service Bookings</h3>
                        <button
                          onClick={() => setAdminPage('bookings')}
                          className="text-xs font-bold text-indigo-600 hover:underline"
                        >
                          View All ({bookings.length})
                        </button>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                            <tr>
                              <th className="p-3">ID</th>
                              <th className="p-3">Date</th>
                              <th className="p-3">Customer</th>
                              <th className="p-3">Worker</th>
                              <th className="p-3">Amount</th>
                              <th className="p-3">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {bookings.slice(0, 5).map((b) => (
                              <tr key={b.booking_id} className="hover:bg-slate-50/50">
                                <td className="p-3 font-bold text-slate-800">#{b.booking_id}</td>
                                <td className="p-3 text-slate-600">{b.booking_date}</td>
                                <td className="p-3 font-semibold text-slate-900">{b.user_name}</td>
                                <td className="p-3 text-slate-700">{b.worker_name} ({b.category_name})</td>
                                <td className="p-3 font-bold text-slate-900">₹{b.booking_amount}</td>
                                <td className="p-3">
                                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">
                                    {b.status || 'Confirmed'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* CATEGORIES MANAGEMENT */}
                {adminPage === 'categories' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-bold text-slate-900">Category Management</h2>
                    </div>

                    {/* Add Category Form */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                      <form onSubmit={handleAddCategory} className="flex gap-3">
                        <input
                          type="text"
                          required
                          placeholder="New category name (e.g. Pest Control, Solar Panel Cleaning)"
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          type="submit"
                          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" />
                          Add Category
                        </button>
                      </form>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3">Category ID</th>
                            <th className="p-3">Category Name</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {categories.map((c) => (
                            <tr key={c.category_id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-bold text-slate-700">#{c.category_id}</td>
                              <td className="p-3 font-semibold text-slate-900">{c.category_name}</td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={() => handleDeleteCategory(c.category_id)}
                                  className="text-rose-600 hover:text-rose-800 p-1"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* AREAS MANAGEMENT */}
                {adminPage === 'areas' && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900">Service Areas Management ({areas.length})</h2>

                    {/* Add Area Form */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                      <form onSubmit={handleAddArea} className="flex gap-3">
                        <input
                          type="text"
                          required
                          placeholder="New area name (e.g. Science City, Thaltej)"
                          value={newAreaName}
                          onChange={(e) => setNewAreaName(e.target.value)}
                          className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          type="submit"
                          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" />
                          Add Service Area
                        </button>
                      </form>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3">Area ID</th>
                            <th className="p-3">Area / Locality Name</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {areas.map((a) => (
                            <tr key={a.area_id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-bold text-slate-700">#{a.area_id}</td>
                              <td className="p-3 font-semibold text-slate-900">{a.area_name}</td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={() => handleDeleteArea(a.area_id)}
                                  className="text-rose-600 hover:text-rose-800 p-1"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* WORKERS MANAGEMENT */}
                {adminPage === 'workers' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-bold text-slate-900">Expert Workers ({workers.length})</h2>
                      <button
                        onClick={() => setShowAddWorkerModal(true)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        Add New Technician
                      </button>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3">ID</th>
                            <th className="p-3">Technician</th>
                            <th className="p-3">Category</th>
                            <th className="p-3">Location</th>
                            <th className="p-3">Phone</th>
                            <th className="p-3">Price</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {workers.map((w) => (
                            <tr key={w.worker_id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-bold text-slate-700">#{w.worker_id}</td>
                              <td className="p-3 font-semibold text-slate-900 flex items-center gap-2">
                                <img
                                  src={w.worker_photo}
                                  alt={w.worker_name}
                                  className="w-8 h-8 rounded-full object-cover"
                                />
                                <div>
                                  <div>{w.worker_name}</div>
                                  <div className="text-[10px] text-slate-600 font-normal">{w.worker_email}</div>
                                </div>
                              </td>
                              <td className="p-3 text-slate-700">{w.category_name}</td>
                              <td className="p-3 text-slate-600">{w.area_name}</td>
                              <td className="p-3 text-slate-600">{w.worker_mobileno}</td>
                              <td className="p-3 font-bold text-slate-900">₹{w.worker_price}</td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={() => handleDeleteWorker(w.worker_id)}
                                  className="text-rose-600 hover:text-rose-800 p-1"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* BOOKINGS MANAGEMENT */}
                {adminPage === 'bookings' && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900">All Customer Bookings ({bookings.length})</h2>
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3">Booking ID</th>
                            <th className="p-3">Date</th>
                            <th className="p-3">Customer</th>
                            <th className="p-3">Worker</th>
                            <th className="p-3">Problem Details</th>
                            <th className="p-3">Amount</th>
                            <th className="p-3">Status</th>
                            <th className="p-3 text-right">Update Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {bookings.map((b) => (
                            <tr key={b.booking_id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-bold text-slate-800">#{b.booking_id}</td>
                              <td className="p-3 text-slate-600">{b.booking_date}</td>
                              <td className="p-3 font-semibold text-slate-900">{b.user_name}</td>
                              <td className="p-3 text-slate-700">{b.worker_name}</td>
                              <td className="p-3 text-slate-600 max-w-xs truncate">
                                {b.booking_problem || b.booking_details}
                              </td>
                              <td className="p-3 font-bold text-slate-900">₹{b.booking_amount}</td>
                              <td className="p-3">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    b.status === 'Completed'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : b.status === 'Cancelled'
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-blue-100 text-blue-800'
                                  }`}
                                >
                                  {b.status || 'Confirmed'}
                                </span>
                              </td>
                              <td className="p-3 text-right">
                                <select
                                  value={b.status || 'Confirmed'}
                                  onChange={(e) => handleUpdateBookingStatus(b.booking_id, e.target.value as any)}
                                  className="px-2 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none"
                                >
                                  <option value="Confirmed">Confirmed</option>
                                  <option value="Completed">Completed</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* PAYMENTS MANAGEMENT */}
                {adminPage === 'payments' && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900">Payment Transactions ({payments.length})</h2>
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3">Payment ID</th>
                            <th className="p-3">Booking ID</th>
                            <th className="p-3">User ID</th>
                            <th className="p-3">Date</th>
                            <th className="p-3">Method</th>
                            <th className="p-3">Amount</th>
                            <th className="p-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {payments.map((p) => (
                            <tr key={p.payment_id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-bold text-slate-800">#{p.payment_id}</td>
                              <td className="p-3 font-semibold text-slate-700">Booking #{p.booking_id}</td>
                              <td className="p-3 text-slate-600">User #{p.user_id}</td>
                              <td className="p-3 text-slate-600">{p.payment_date}</td>
                              <td className="p-3 font-medium text-slate-900">{p.payment_method}</td>
                              <td className="p-3 font-bold text-slate-900">₹{p.amount || 1000}</td>
                              <td className="p-3">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                  {p.status || 'Paid'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* CUSTOMER USERS MANAGEMENT */}
                {adminPage === 'users' && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900">Registered Customers ({usersList.length})</h2>
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3">User ID</th>
                            <th className="p-3">Name</th>
                            <th className="p-3">Email</th>
                            <th className="p-3">Mobile</th>
                            <th className="p-3">Address</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {usersList.map((u) => (
                            <tr key={u.user_id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-bold text-slate-800">#{u.user_id}</td>
                              <td className="p-3 font-semibold text-slate-900">{u.user_name}</td>
                              <td className="p-3 text-slate-600">{u.user_email}</td>
                              <td className="p-3 text-slate-600">{u.user_mobileno || 'N/A'}</td>
                              <td className="p-3 text-slate-600">{u.address || 'N/A'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* FEEDBACKS MANAGEMENT */}
                {adminPage === 'feedbacks' && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900">Customer Feedbacks ({feedbacks.length})</h2>
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3">ID</th>
                            <th className="p-3">Date</th>
                            <th className="p-3">Customer</th>
                            <th className="p-3">Technician</th>
                            <th className="p-3">Rating</th>
                            <th className="p-3">Feedback Details</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {feedbacks.map((f) => (
                            <tr key={f.feedback_id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-bold text-slate-800">#{f.feedback_id}</td>
                              <td className="p-3 text-slate-600">{f.feedback_date}</td>
                              <td className="p-3 font-semibold text-slate-900">{f.user_name}</td>
                              <td className="p-3 text-blue-600 font-semibold">{f.worker_name}</td>
                              <td className="p-3 font-bold text-amber-500">★ {f.rating || 5}</td>
                              <td className="p-3 text-slate-700">{f.feedback_details}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* ADMIN USERS MANAGEMENT */}
                {adminPage === 'admins' && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900">System Administrators ({adminsList.length})</h2>
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3">Admin ID</th>
                            <th className="p-3">Admin Name</th>
                            <th className="p-3">Email</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {adminsList.map((a) => (
                            <tr key={a.admin_id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-bold text-slate-800">#{a.admin_id}</td>
                              <td className="p-3 font-semibold text-slate-900">{a.admin_name}</td>
                              <td className="p-3 text-slate-600">{a.email}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= MODALS ================= */}

      {/* Worker Detail Modal */}
      {selectedWorkerForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedWorkerForDetail(null)}
              className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-4">
              <img
                src={selectedWorkerForDetail.worker_photo}
                alt={selectedWorkerForDetail.worker_name}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
              />
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                  {selectedWorkerForDetail.category_name}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">
                  {selectedWorkerForDetail.worker_name}
                </h3>
                <div className="flex items-center gap-2 text-xs text-slate-600 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{selectedWorkerForDetail.area_name}</span>
                  <span>•</span>
                  <span className="text-amber-500 font-bold">★ {selectedWorkerForDetail.rating || 4.9}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 py-3 border-y border-slate-100 text-sm">
              <div>
                <strong className="text-xs font-bold uppercase text-slate-400 block mb-1">About Specialist</strong>
                <p className="text-slate-700 leading-relaxed text-xs">
                  {selectedWorkerForDetail.about_worker || 'Certified expert in home installations and diagnostic repairs.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="bg-slate-50 p-3 rounded-xl">
                  <span className="text-[11px] text-slate-600 block">Service Hourly Fee</span>
                  <span className="text-lg font-black text-slate-900">
                    ₹{selectedWorkerForDetail.worker_price}
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl">
                  <span className="text-[11px] text-slate-600 block">Experience</span>
                  <span className="text-lg font-black text-slate-900">
                    {selectedWorkerForDetail.experience_years || 5}+ Years
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-600 flex items-center gap-2 pt-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>Contact Direct: {selectedWorkerForDetail.worker_mobileno}</span>
              </div>
            </div>

            <div className="pt-4 flex items-center gap-3">
              <button
                onClick={() => {
                  setBookingWorker(selectedWorkerForDetail);
                  setSelectedWorkerForDetail(null);
                }}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-colors shadow-md shadow-blue-500/20"
              >
                Book Appointment (₹{selectedWorkerForDetail.worker_price})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Book Service Modal */}
      {bookingWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setBookingWorker(null)}
              className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <span className="text-xs font-bold uppercase text-blue-600 tracking-wider">
                Schedule Appointment
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-0.5">
                Book {bookingWorker.worker_name}
              </h3>
              <p className="text-xs text-slate-500">
                {bookingWorker.category_name} • {bookingWorker.area_name}
              </p>
            </div>

            <form onSubmit={handleConfirmBooking} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred Appointment Date *
                </label>
                <input
                  required
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Problem Summary / Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. AC cooling gas leak, short circuit"
                  value={bookingProblem}
                  onChange={(e) => setBookingProblem(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Additional Details / Instructions
                </label>
                <textarea
                  rows={2}
                  placeholder="Apartment floor, specific instructions or timings..."
                  value={bookingDetails}
                  onChange={(e) => setBookingDetails(e.target.value)}
                  className="w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Price Calculation Card */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Standard Inspection & Visit Fee:</span>
                  <span>₹{bookingWorker.worker_price}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Service Platform Guarantee:</span>
                  <span className="text-emerald-600 font-semibold">FREE</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200 text-sm">
                  <span>Total Due Upon Service:</span>
                  <span>₹{bookingWorker.worker_price}</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-colors shadow-md shadow-blue-500/20"
                >
                  Confirm Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Add Worker Modal */}
      {showAddWorkerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowAddWorkerModal(false)}
              className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-slate-900 mb-4">Add Expert Worker</h3>

            <form onSubmit={handleAddWorker} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Suresh Kumar"
                  value={newWorkerName}
                  onChange={(e) => setNewWorkerName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email *</label>
                  <input
                    required
                    type="email"
                    placeholder="suresh@gmail.com"
                    value={newWorkerEmail}
                    onChange={(e) => setNewWorkerEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mobile Phone *</label>
                  <input
                    required
                    type="tel"
                    placeholder="9898123456"
                    value={newWorkerPhone}
                    onChange={(e) => setNewWorkerPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category *</label>
                  <select
                    value={newWorkerCat}
                    onChange={(e) => setNewWorkerCat(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.category_id} value={c.category_id}>
                        {c.category_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Area / Location *</label>
                  <select
                    value={newWorkerArea}
                    onChange={(e) => setNewWorkerArea(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  >
                    {areas.map((a) => (
                      <option key={a.area_id} value={a.area_id}>
                        {a.area_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Service Price (₹) *</label>
                  <input
                    type="number"
                    value={newWorkerPrice}
                    onChange={(e) => setNewWorkerPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Photo Image URL</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={newWorkerPhoto}
                    onChange={(e) => setNewWorkerPhoto(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">About Worker / Bio</label>
                <textarea
                  rows={2}
                  placeholder="Specialization, tools, years of expertise..."
                  value={newWorkerBio}
                  onChange={(e) => setNewWorkerBio(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl"
                >
                  Create Worker Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-white text-sm">BookMyWorker</span>
              <p className="text-[11px] text-slate-500">Python Flask & Full-Stack Node Database Runtime</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button onClick={() => setCustomerPage('home')} className="hover:text-white transition-colors">
              Home
            </button>
            <button onClick={() => setCustomerPage('experts')} className="hover:text-white transition-colors">
              Find Experts
            </button>
            <button onClick={() => setCustomerPage('about')} className="hover:text-white transition-colors">
              About
            </button>
            <button onClick={() => setCustomerPage('contact')} className="hover:text-white transition-colors">
              Contact
            </button>
            <button onClick={() => setActiveTab('admin')} className="text-indigo-400 hover:underline">
              Admin Portal
            </button>
          </div>

          <p className="text-slate-500">
            © 2026 BookMyWorker Platform. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

// Subcomponent: Worker Card
function WorkerCard({
  worker,
  onViewDetail,
  onBook
}: {
  worker: Worker;
  onViewDetail: () => void;
  onBook: () => void;
}) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col group">
      <div className="relative h-48 overflow-hidden bg-slate-100">
        <img
          src={worker.worker_photo}
          alt={worker.worker_name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            // fallback image if broken url
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=400&auto=format&fit=crop&q=80';
          }}
        />
        <div className="absolute top-3 left-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/95 backdrop-blur-xs text-blue-700 shadow-sm">
            {worker.category_name}
          </span>
        </div>
        <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-xs text-white px-2 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{worker.rating || 4.9}</span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-lg group-hover:text-blue-600 transition-colors">
              {worker.worker_name}
            </h3>
            <span className="text-xs text-slate-600 font-medium">
              {worker.experience_years || 5}+ yrs exp
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-600" />
            <span>{worker.area_name}</span>
          </div>

          <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
            {worker.about_worker || 'Certified expert providing prompt diagnostic and repair solutions.'}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-slate-600 font-medium block">Starting Fee</span>
            <span className="text-lg font-black text-slate-900">₹{worker.worker_price}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onViewDetail}
              className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Details
            </button>
            <button
              onClick={onBook}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SparklesIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}
