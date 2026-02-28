import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, ShoppingBag, BookOpen, GraduationCap, Trophy, Users,
  LogOut, Package, FileText, Plus, Trash2, X, Upload, Loader2, Edit3,
  DollarSign, TrendingUp, ShoppingCart, Save,
  ClipboardList, Video, Brain, Flame, PenTool,
  Menu, ExternalLink, ChevronRight, RefreshCw, Key, UserPlus, Eye, EyeOff,
  Tag, CheckCircle, XCircle, CreditCard, Image, Bell, AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

interface QuestionForm {
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  marks: number;
}

interface AdminNotification {
  _id: string;
  type: string;
  title: string;
  message: string;
  section: string;
  isRead: boolean;
  createdAt: string;
}

export default function Admin() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user, token, logout } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Search states
  const [searchCourses, setSearchCourses] = useState('');
  const [searchBooks, setSearchBooks] = useState('');
  const [searchMaterials, setSearchMaterials] = useState('');
  const [searchUsers, setSearchUsers] = useState('');
  const [searchOrders, setSearchOrders] = useState('');
  const [searchLiveClasses, setSearchLiveClasses] = useState('');
  const [searchTestSeries, setSearchTestSeries] = useState('');
  const [searchDpps, setSearchDpps] = useState('');
  const [searchArticles, setSearchArticles] = useState('');

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Data
  const [courses, setCourses] = useState<any[]>([]);
  const [books, setBooks] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [liveClasses, setLiveClasses] = useState<any[]>([]);
  const [testSeries, setTestSeries] = useState<any[]>([]);
  const [dpps, setDpps] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    users: 0, courses: 0, books: 0, materials: 0, quizzes: 0,
    orders: 0, enrollments: 0, bookRevenue: 0, courseRevenue: 0,
  });

  // Sell Requests & Payouts
  const [sellRequests, setSellRequests] = useState<any[]>([]);
  const [requestFilter, setRequestFilter] = useState('pending');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectBookId, setRejectBookId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [sellerPayouts, setSellerPayouts] = useState<any[]>([]);
  const [payoutFilter, setPayoutFilter] = useState('pending');
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutBookId, setPayoutBookId] = useState<string | null>(null);
  const [payoutDetails, setPayoutDetails] = useState({ transactionId: '', paymentMethod: 'UPI' });
  const [payoutSellerFinancial, setPayoutSellerFinancial] = useState<any>(null);
  const [payoutSellerInfo, setPayoutSellerInfo] = useState<any>(null);
  const [loadingFinancial, setLoadingFinancial] = useState(false);

  // Admin Notifications
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [notificationCounts, setNotificationCounts] = useState<Record<string, number>>({});
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [showTeacherPasswordModal, setShowTeacherPasswordModal] = useState(false);
  const [showAdminPasswordModal, setShowAdminPasswordModal] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Forms
  const [courseForm, setCourseForm] = useState({
    title: '', description: '', price: '', originalPrice: '',
    instructor: '', category: 'JEE', level: 'Beginner', duration: '', image: '',
    tags: '', syllabus: '',
  });
  const [bookForm, setBookForm] = useState({
    title: '', author: '', price: '', originalPrice: '',
    category: 'Competitive', condition: 'New', seller: '', image: '',
    standard: 'Other', quantity: '1', description: '',
  });
  const [materialForm, setMaterialForm] = useState({
    title: '', description: '', subject: '', class: '',
    type: 'PDF', thumbnail: '', category: '', isPremium: false,
    board: '', exam: '', medium: '', standard: '', stream: '', resourceType: '',
  });
  const [quizForm, setQuizForm] = useState({
    title: '', subject: 'Physics', duration: '', totalMarks: '',
    difficulty: 'Medium', description: '',
  });
  const [questions, setQuestions] = useState<QuestionForm[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCoverImage, setSelectedCoverImage] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [selectedBookImage, setSelectedBookImage] = useState<File | null>(null);
  const [bookImagePreview, setBookImagePreview] = useState<string | null>(null);

  // New feature forms
  const [liveClassForm, setLiveClassForm] = useState({
    title: '', description: '', instructor: '', subject: 'Physics',
    level: 'JEE', youtubeUrl: '', scheduledTime: '', duration: '60', thumbnail: '',
  });
  const [testSeriesForm, setTestSeriesForm] = useState({
    title: '', description: '', exam: 'JEE', subject: '',
    duration: '', totalMarks: '', difficulty: 'Medium',
  });
  const [testSeriesQuestions, setTestSeriesQuestions] = useState<QuestionForm[]>([]);
  const [dppForm, setDppForm] = useState({
    title: '', subject: 'Physics', level: 'JEE', date: '',
    difficulty: 'Medium', solutionVideoUrl: '',
  });
  const [dppQuestions, setDppQuestions] = useState<QuestionForm[]>([]);
  const [articleForm, setArticleForm] = useState({
    title: '', content: '', excerpt: '', category: 'JEE Preparation',
    tags: '', featuredImage: '', readTime: '5',
  });

  // Teacher management forms
  const [teacherForm, setTeacherForm] = useState({
    name: '', email: '', password: '', specialty: '',
  });
  const [teacherPasswordForm, setTeacherPasswordForm] = useState({
    newPassword: '', confirmPassword: '',
  });
  const [adminPasswordForm, setAdminPasswordForm] = useState({
    currentPassword: '', newPassword: '', confirmPassword: '',
  });

  // Quiz question editor
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuestionForm[]>([]);
  const [savingQuestions, setSavingQuestions] = useState(false);

  const authHeaders = () => ({
    Authorization: `Bearer ${token}`,
  });

  // Fetchers
  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL}/stats`);
      if (res.ok) setStats(await res.json());
    } catch { /* ignore */ }
  };

  const fetchData = async (endpoint: string, setter: (d: any[]) => void) => {
    setLoading(true);
    try {
      // For books, include out of stock items in admin view
      const url = endpoint === 'books' 
        ? `${API_URL}/${endpoint}?includeOutOfStock=true`
        : `${API_URL}/${endpoint}`;
      const res = await fetch(url);
      if (res.ok) setter(await res.json());
    } catch { /* ignore */ }
    setLoading(false);
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/orders/all`, { headers: authHeaders() });
      if (res.ok) setOrders(await res.json());
    } catch { /* ignore */ }
    setLoading(false);
  };

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/teachers`, { headers: authHeaders() });
      if (res.ok) setTeachers(await res.json());
    } catch { /* ignore */ }
    setLoading(false);
  };

  const fetchSellRequests = async (status?: string) => {
    try {
      const s = status || requestFilter;
      const res = await fetch(`${API_URL}/admin/sell-requests?status=${s}`, { headers: authHeaders() });
      if (res.ok) setSellRequests(await res.json());
    } catch { /* ignore */ }
  };

  const fetchSellerPayouts = async (status?: string) => {
    try {
      const s = status || payoutFilter;
      const res = await fetch(`${API_URL}/admin/seller-payouts?status=${s}`, { headers: authHeaders() });
      if (res.ok) setSellerPayouts(await res.json());
    } catch { /* ignore */ }
  };

  // Fetch admin notifications
  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/notifications?limit=20`, { headers: authHeaders() });
      if (res.ok) setNotifications(await res.json());
    } catch { /* ignore */ }
  };

  // Fetch notification counts for badges
  const fetchNotificationCounts = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/notifications/counts`, { headers: authHeaders() });
      if (res.ok) setNotificationCounts(await res.json());
    } catch { /* ignore */ }
  };

  // Mark notification as read
  const markNotificationRead = async (id: string) => {
    try {
      await fetch(`${API_URL}/admin/notifications/${id}/read`, {
        method: 'PUT', headers: authHeaders(),
      });
      fetchNotifications();
      fetchNotificationCounts();
    } catch { /* ignore */ }
  };

  // Mark all notifications as read
  const markAllNotificationsRead = async () => {
    try {
      await fetch(`${API_URL}/admin/notifications/mark-all-read`, {
        method: 'PUT', headers: authHeaders(),
        body: JSON.stringify({}),
      });
      fetchNotifications();
      fetchNotificationCounts();
      showToast('All notifications marked as read');
    } catch { /* ignore */ }
  };

  const handleApproveBook = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/admin/books/${id}/approve`, {
        method: 'PUT', headers: authHeaders(),
      });
      if (res.ok) {
        showToast('Book approved successfully!');
        fetchSellRequests();
        fetchStats();
      } else showToast('Failed to approve book', 'error');
    } catch { showToast('Server error', 'error'); }
  };

  const handleRejectBook = async () => {
    if (!rejectBookId || !rejectionReason.trim()) return;
    try {
      const res = await fetch(`${API_URL}/admin/books/${rejectBookId}/reject`, {
        method: 'PUT',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ rejectionReason: rejectionReason.trim() }),
      });
      if (res.ok) {
        showToast('Book rejected');
        setShowRejectModal(false);
        setRejectBookId(null);
        setRejectionReason('');
        fetchSellRequests();
      } else showToast('Failed to reject book', 'error');
    } catch { showToast('Server error', 'error'); }
  };

  const handleMarkPaid = async () => {
    if (!payoutBookId || !payoutDetails.transactionId.trim()) return;
    try {
      const res = await fetch(`${API_URL}/admin/seller-payouts/${payoutBookId}/mark-paid`, {
        method: 'PUT',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(payoutDetails),
      });
      if (res.ok) {
        showToast('Payment marked as complete!');
        setShowPayoutModal(false);
        setPayoutBookId(null);
        setPayoutDetails({ transactionId: '', paymentMethod: 'UPI' });
        setPayoutSellerFinancial(null);
        fetchSellerPayouts();
      } else showToast('Failed to mark payment', 'error');
    } catch { showToast('Server error', 'error'); }
  };

  const fetchSellerFinancialDetails = async (sellerId: string) => {
    setLoadingFinancial(true);
    setPayoutSellerFinancial(null);
    setPayoutSellerInfo(null);
    try {
      const res = await fetch(`${API_URL}/admin/seller-financial/${sellerId}`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setPayoutSellerInfo({ name: data.name, email: data.email, phone: data.phone, sellerActivated: data.sellerActivated });
        const fd = data.financialDetails;
        const hasData = fd && (fd.upiId || fd.qrCode || fd.bankAccountNo);
        setPayoutSellerFinancial(hasData ? fd : null);
      } else {
        console.error('Failed to fetch seller financial details:', res.status);
      }
    } catch (err) {
      console.error('Error fetching seller financial details:', err);
    }
    setLoadingFinancial(false);
  };

  const openPayoutModal = (payout: any) => {
    setPayoutBookId(payout._id);
    setShowPayoutModal(true);
    // sellerId can be a populated object {_id, name, email} or a raw ObjectId string or null
    const sid = payout.sellerId?._id || payout.sellerId;
    if (sid) {
      fetchSellerFinancialDetails(String(sid));
    } else {
      // No seller linked to this book
      setLoadingFinancial(false);
      setPayoutSellerFinancial(null);
      setPayoutSellerInfo(null);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchNotificationCounts(); // Fetch notification counts on mount and tab change
    if (activeTab === 'courses') fetchData('courses', setCourses);
    if (activeTab === 'store') fetchData('books', setBooks);
    if (activeTab === 'materials') fetchData('materials', setMaterials);
    if (activeTab === 'quizzes') fetchData('quizzes', setQuizzes);
    if (activeTab === 'users') fetchData('users', setUsers);
    if (activeTab === 'orders') fetchOrders();
    if (activeTab === 'live-classes') fetchData('live-classes', setLiveClasses);
    if (activeTab === 'test-series') fetchData('test-series', setTestSeries);
    if (activeTab === 'dpp') fetchData('dpp', setDpps);
    if (activeTab === 'blog') fetchData('articles', setArticles);
    if (activeTab === 'teachers') fetchTeachers();
    if (activeTab === 'sell-requests') fetchSellRequests();
    if (activeTab === 'seller-payouts') fetchSellerPayouts();
  }, [activeTab]);

  // Periodically refresh notification counts (every 30 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchNotificationCounts();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // CRUD
  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = {
      ...courseForm,
      price: Number(courseForm.price),
      originalPrice: courseForm.originalPrice ? Number(courseForm.originalPrice) : undefined,
      tags: courseForm.tags ? courseForm.tags.split(',').map((t) => t.trim()) : [],
      syllabus: courseForm.syllabus ? courseForm.syllabus.split(',').map((s) => s.trim()) : [],
    };
    try {
      const url = editingId ? `${API_URL}/courses/${editingId}` : `${API_URL}/courses`;
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        closeModal();
        fetchData('courses', setCourses);
        fetchStats();
        showToast(editingId ? 'Course updated successfully!' : 'Course added successfully!');
      } else {
        showToast('Failed to save course', 'error');
      }
    } catch { showToast('Server error. Try again.', 'error'); }
  };

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', bookForm.title);
    formData.append('author', bookForm.author);
    formData.append('price', bookForm.price);
    if (bookForm.originalPrice) formData.append('originalPrice', bookForm.originalPrice);
    formData.append('category', bookForm.category);
    formData.append('condition', bookForm.condition);
    formData.append('standard', bookForm.standard);
    formData.append('quantity', bookForm.quantity || '1');
    if (bookForm.description) formData.append('description', bookForm.description);
    if (bookForm.seller) formData.append('seller', bookForm.seller);
    if (bookForm.image) formData.append('image', bookForm.image);
    if (selectedBookImage) formData.append('bookImage', selectedBookImage);
    try {
      const url = editingId ? `${API_URL}/books/${editingId}` : `${API_URL}/books`;
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, { method, body: formData });
      if (res.ok) {
        closeModal();
        fetchData('books', setBooks);
        fetchStats();
        showToast(editingId ? 'Book updated successfully!' : 'Book added successfully!');
      } else {
        showToast('Failed to save book', 'error');
      }
    } catch { showToast('Server error. Try again.', 'error'); }
  };

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', materialForm.title);
    formData.append('description', materialForm.description);
    formData.append('subject', materialForm.subject);
    formData.append('class', materialForm.standard ? `Class ${materialForm.standard}` : materialForm.class);
    formData.append('type', materialForm.type);
    formData.append('thumbnail', materialForm.thumbnail);
    formData.append('category', materialForm.board || materialForm.category);
    formData.append('isPremium', String(materialForm.isPremium));
    formData.append('board', materialForm.board);
    formData.append('exam', materialForm.exam);
    formData.append('medium', materialForm.medium);
    formData.append('standard', materialForm.standard);
    formData.append('stream', materialForm.stream);
    formData.append('resourceType', materialForm.resourceType);
    if (selectedFile) formData.append('file', selectedFile);
    if (selectedCoverImage) formData.append('coverImage', selectedCoverImage);
    try {
      const res = await fetch(`${API_URL}/materials`, { method: 'POST', body: formData });
      if (res.ok) {
        closeModal();
        fetchData('materials', setMaterials);
        fetchStats();
        setSelectedCoverImage(null);
        setCoverPreview(null);
        showToast('Material uploaded successfully!');
      } else {
        showToast('Failed to upload material', 'error');
      }
    } catch { showToast('Server error. Try again.', 'error'); }
  };

  const handleAddQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = {
      ...quizForm,
      duration: Number(quizForm.duration),
      totalMarks: Number(quizForm.totalMarks),
      questions: questions.map((q) => ({
        text: q.text,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        marks: q.marks || 1,
      })),
    };
    try {
      const url = editingId ? `${API_URL}/quizzes/${editingId}` : `${API_URL}/quizzes`;
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        closeModal();
        fetchData('quizzes', setQuizzes);
        fetchStats();
        showToast(editingId ? 'Quiz updated!' : 'Quiz created!');
      } else {
        showToast('Failed to save quiz', 'error');
      }
    } catch { showToast('Server error. Try again.', 'error'); }
  };

  const handleDelete = async (endpoint: string, id: string, refetch: () => void) => {
    if (!confirm('Are you sure you want to delete this?')) return;
    try {
      await fetch(`${API_URL}/${endpoint}/${id}`, { method: 'DELETE', headers: authHeaders() });
      refetch();
      fetchStats();
      showToast('Deleted successfully!');
    } catch { showToast('Failed to delete', 'error'); }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ status }),
      });
      fetchOrders();
    } catch { /* ignore */ }
  };

  // New feature CRUD handlers
  const handleAddLiveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = {
      ...liveClassForm,
      duration: Number(liveClassForm.duration),
      scheduledTime: new Date(liveClassForm.scheduledTime).toISOString(),
    };
    try {
      const url = editingId ? `${API_URL}/live-classes/${editingId}` : `${API_URL}/live-classes`;
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        closeModal();
        fetchData('live-classes', setLiveClasses);
      }
    } catch { /* ignore */ }
  };

  const handleAddTestSeries = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = {
      ...testSeriesForm,
      duration: Number(testSeriesForm.duration),
      totalMarks: Number(testSeriesForm.totalMarks),
      questions: testSeriesQuestions.map((q) => ({
        text: q.text,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        marks: q.marks || 1,
      })),
    };
    try {
      const url = editingId ? `${API_URL}/test-series/${editingId}` : `${API_URL}/test-series`;
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        closeModal();
        fetchData('test-series', setTestSeries);
      }
    } catch { /* ignore */ }
  };

  const handleAddDPP = async (e: React.FormEvent) => {
    e.preventDefault();
    const totalMarks = dppQuestions.reduce((sum, q) => sum + (q.marks || 1), 0);
    const body = {
      ...dppForm,
      date: new Date(dppForm.date).toISOString(),
      totalMarks,
      questions: dppQuestions.map((q) => ({
        text: q.text,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        marks: q.marks || 1,
      })),
    };
    try {
      const url = editingId ? `${API_URL}/dpp/${editingId}` : `${API_URL}/dpp`;
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        closeModal();
        fetchData('dpp', setDpps);
      }
    } catch { /* ignore */ }
  };

  const handleAddArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = {
      ...articleForm,
      readTime: Number(articleForm.readTime),
      tags: articleForm.tags ? articleForm.tags.split(',').map((t) => t.trim()) : [],
    };
    try {
      const url = editingId ? `${API_URL}/articles/${editingId}` : `${API_URL}/articles`;
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        closeModal();
        fetchData('articles', setArticles);
      }
    } catch { /* ignore */ }
  };

  // Teacher Management Handlers
  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherForm.name || !teacherForm.email || !teacherForm.password) {
      showToast('Name, email and password are required', 'error');
      return;
    }
    if (teacherForm.password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    try {
      const url = editingTeacherId ? `${API_URL}/teachers/${editingTeacherId}` : `${API_URL}/teachers`;
      const method = editingTeacherId ? 'PUT' : 'POST';
      const body = editingTeacherId 
        ? { name: teacherForm.name, email: teacherForm.email, specialty: teacherForm.specialty }
        : teacherForm;
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setShowTeacherModal(false);
        setEditingTeacherId(null);
        setTeacherForm({ name: '', email: '', password: '', specialty: '' });
        fetchTeachers();
        showToast(editingTeacherId ? 'Teacher updated successfully!' : 'Teacher created successfully!');
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to save teacher', 'error');
      }
    } catch { showToast('Server error. Try again.', 'error'); }
  };

  const handleDeleteTeacher = async (id: string) => {
    if (!confirm('Are you sure you want to delete this teacher?')) return;
    try {
      const res = await fetch(`${API_URL}/teachers/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (res.ok) {
        fetchTeachers();
        showToast('Teacher deleted successfully!');
      } else {
        showToast('Failed to delete teacher', 'error');
      }
    } catch { showToast('Server error. Try again.', 'error'); }
  };

  const handleChangeTeacherPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (teacherPasswordForm.newPassword !== teacherPasswordForm.confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    if (teacherPasswordForm.newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    try {
      const res = await fetch(`${API_URL}/teachers/${editingTeacherId}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ newPassword: teacherPasswordForm.newPassword }),
      });
      if (res.ok) {
        setShowTeacherPasswordModal(false);
        setEditingTeacherId(null);
        setTeacherPasswordForm({ newPassword: '', confirmPassword: '' });
        showToast('Teacher password updated successfully!');
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to update password', 'error');
      }
    } catch { showToast('Server error. Try again.', 'error'); }
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPasswordForm.newPassword !== adminPasswordForm.confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    if (adminPasswordForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    try {
      const res = await fetch(`${API_URL}/auth/change-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ 
          currentPassword: adminPasswordForm.currentPassword,
          newPassword: adminPasswordForm.newPassword 
        }),
      });
      if (res.ok) {
        setShowAdminPasswordModal(false);
        setAdminPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        showToast('Password changed successfully!');
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to change password', 'error');
      }
    } catch { showToast('Server error. Try again.', 'error'); }
  };

  const openEditTeacher = (teacher: any) => {
    setTeacherForm({
      name: teacher.name,
      email: teacher.email,
      password: '',
      specialty: teacher.specialty || '',
    });
    setEditingTeacherId(teacher._id);
    setShowTeacherModal(true);
  };

  const openTeacherPasswordModal = (teacherId: string) => {
    setEditingTeacherId(teacherId);
    setTeacherPasswordForm({ newPassword: '', confirmPassword: '' });
    setShowTeacherPasswordModal(true);
  };

  // Quiz question editor
  const openQuestionEditor = async (quizId: string) => {
    try {
      const res = await fetch(`${API_URL}/quizzes/${quizId}/admin`);
      if (res.ok) {
        const quiz = await res.json();
        setQuizQuestions(
          (quiz.questions || []).map((q: any) => ({
            text: q.text || '',
            options: q.options || ['', '', '', ''],
            correctAnswer: q.correctAnswer ?? 0,
            explanation: q.explanation || '',
            marks: q.marks || 1,
          }))
        );
        setEditingQuizId(quizId);
      }
    } catch { /* ignore */ }
  };

  const saveQuizQuestions = async () => {
    if (!editingQuizId) return;
    setSavingQuestions(true);
    try {
      const res = await fetch(`${API_URL}/quizzes/${editingQuizId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questions: quizQuestions }),
      });
      if (res.ok) {
        setEditingQuizId(null);
        fetchData('quizzes', setQuizzes);
      }
    } catch { /* ignore */ }
    setSavingQuestions(false);
  };

  const addQuestion = (list: QuestionForm[], setter: (q: QuestionForm[]) => void) => {
    setter([...list, { text: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '', marks: 1 }]);
  };

  const updateQuestion = (
    list: QuestionForm[], setter: (q: QuestionForm[]) => void,
    idx: number, field: string, value: any
  ) => {
    const copy = [...list];
    (copy[idx] as any)[field] = value;
    setter(copy);
  };

  const updateOption = (
    list: QuestionForm[], setter: (q: QuestionForm[]) => void,
    qIdx: number, oIdx: number, value: string
  ) => {
    const copy = [...list];
    copy[qIdx].options[oIdx] = value;
    setter(copy);
  };

  const removeQuestion = (list: QuestionForm[], setter: (q: QuestionForm[]) => void, idx: number) => {
    setter(list.filter((_, i) => i !== idx));
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setSelectedFile(null);
    setSelectedCoverImage(null);
    setCoverPreview(null);
    setSelectedBookImage(null);
    setBookImagePreview(null);
    setQuestions([]);
    setTestSeriesQuestions([]);
    setDppQuestions([]);
    setMaterialForm({ title: '', description: '', subject: '', class: '', type: 'PDF', thumbnail: '', category: '', isPremium: false, board: '', exam: '', medium: '', standard: '', stream: '', resourceType: '' });
    setLiveClassForm({ title: '', description: '', instructor: '', subject: 'Physics', level: 'JEE', youtubeUrl: '', scheduledTime: '', duration: '60', thumbnail: '' });
    setTestSeriesForm({ title: '', description: '', exam: 'JEE', subject: '', duration: '', totalMarks: '', difficulty: 'Medium' });
    setDppForm({ title: '', subject: 'Physics', level: 'JEE', date: '', difficulty: 'Medium', solutionVideoUrl: '' });
    setArticleForm({ title: '', content: '', excerpt: '', category: 'JEE Preparation', tags: '', featuredImage: '', readTime: '5' });
  };

  const openAddModal = (type: string) => {
    setModalType(type);
    setEditingId(null);
    setQuestions([]);
    setShowModal(true);
  };

  const openEditCourse = (course: any) => {
    setCourseForm({
      title: course.title, description: course.description,
      price: String(course.price), originalPrice: course.originalPrice ? String(course.originalPrice) : '',
      instructor: course.instructor, category: course.category, level: course.level,
      duration: course.duration || '', image: course.image || '',
      tags: (course.tags || []).join(', '), syllabus: (course.syllabus || []).join(', '),
    });
    setEditingId(course._id);
    setModalType('course');
    setShowModal(true);
  };

  const openEditBook = (book: any) => {
    setBookForm({
      title: book.title, author: book.author, price: String(book.price),
      originalPrice: book.originalPrice ? String(book.originalPrice) : '',
      category: book.category || 'Competitive', condition: book.condition || 'New',
      seller: book.seller || '', image: book.image || '',
      standard: book.standard || 'Other', quantity: String(book.quantity ?? 1),
      description: book.description || '',
    });
    setEditingId(book._id);
    setModalType('book');
    setShowModal(true);
  };

  const openEditLiveClass = (lc: any) => {
    setLiveClassForm({
      title: lc.title, description: lc.description || '', instructor: lc.instructor || '',
      subject: lc.subject || 'Physics', level: lc.level || 'JEE',
      youtubeUrl: lc.youtubeUrl || '', scheduledTime: lc.scheduledTime ? new Date(lc.scheduledTime).toISOString().slice(0, 16) : '',
      duration: String(lc.duration || 60), thumbnail: lc.thumbnail || '',
    });
    setEditingId(lc._id);
    setModalType('live-class');
    setShowModal(true);
  };

  const openEditTestSeries = (ts: any) => {
    setTestSeriesForm({
      title: ts.title, description: ts.description || '', exam: ts.exam || 'JEE',
      subject: ts.subject || '', duration: String(ts.duration || ''),
      totalMarks: String(ts.totalMarks || ''), difficulty: ts.difficulty || 'Medium',
    });
    setTestSeriesQuestions(
      (ts.questions || []).map((q: any) => ({
        text: q.text || '', options: q.options || ['', '', '', ''],
        correctAnswer: q.correctAnswer ?? 0, explanation: q.explanation || '', marks: q.marks || 1,
      }))
    );
    setEditingId(ts._id);
    setModalType('test-series');
    setShowModal(true);
  };

  const openEditDPP = (dpp: any) => {
    setDppForm({
      title: dpp.title || '', subject: dpp.subject || 'Physics', level: dpp.level || 'JEE',
      date: dpp.date ? new Date(dpp.date).toISOString().slice(0, 10) : '',
      difficulty: dpp.difficulty || 'Medium', solutionVideoUrl: dpp.solutionVideoUrl || '',
    });
    setDppQuestions(
      (dpp.questions || []).map((q: any) => ({
        text: q.text || '', options: q.options || ['', '', '', ''],
        correctAnswer: q.correctAnswer ?? 0, explanation: q.explanation || '', marks: q.marks || 1,
      }))
    );
    setEditingId(dpp._id);
    setModalType('dpp');
    setShowModal(true);
  };

  const openEditArticle = (article: any) => {
    setArticleForm({
      title: article.title, content: article.content || '', excerpt: article.excerpt || '',
      category: article.category || 'JEE Preparation', tags: (article.tags || []).join(', '),
      featuredImage: article.featuredImage || '', readTime: String(article.readTime || 5),
    });
    setEditingId(article._id);
    setModalType('article');
    setShowModal(true);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'courses', label: 'Courses', icon: GraduationCap, notifySection: 'courses' },
    { id: 'store', label: 'Books', icon: ShoppingBag, notifySection: 'books' },
    { id: 'sell-requests', label: 'Sell Requests', icon: Tag, notifySection: 'sell-requests' },
    { id: 'seller-payouts', label: 'Seller Payouts', icon: CreditCard },
    { id: 'materials', label: 'Materials', icon: FileText },
    { id: 'quizzes', label: 'Quizzes', icon: Trophy },
    { id: 'live-classes', label: 'Live Classes', icon: Video },
    { id: 'test-series', label: 'Test Series', icon: Brain },
    { id: 'dpp', label: 'DPP', icon: Flame },
    { id: 'blog', label: 'Blog', icon: PenTool },
    { id: 'teachers', label: 'Teachers', icon: UserPlus },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, notifySection: 'orders' },
    { id: 'users', label: 'Users', icon: Users, notifySection: 'users' },
    { id: 'settings', label: 'Settings', icon: Key },
  ];

  // Get notification count for a section
  const getNotifyCount = (section?: string) => {
    if (!section) return 0;
    return notificationCounts[section] || 0;
  };

  // Render question editor block
  const renderQuestionEditor = (
    list: QuestionForm[],
    setter: (q: QuestionForm[]) => void,
    label: string
  ) => (
    <div className="mt-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-700">{label} ({list.length})</h3>
        <button type="button" onClick={() => addQuestion(list, setter)} className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
          <Plus className="w-4 h-4" /> Add Question
        </button>
      </div>
      {list.map((q, qi) => (
        <div key={qi} className="bg-gray-50 rounded-xl p-4 border">
          <div className="flex items-start justify-between mb-2">
            <span className="text-sm font-semibold text-emerald-600">Q{qi + 1}</span>
            <button type="button" onClick={() => removeQuestion(list, setter, qi)} className="text-red-400 hover:text-red-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <input
            type="text" placeholder="Question text" value={q.text}
            onChange={(e) => updateQuestion(list, setter, qi, 'text', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg mb-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2 mb-2">
            {q.options.map((opt, oi) => (
              <div key={oi} className="flex items-center gap-2">
                <input
                  type="radio" name={`correct-${label}-${qi}`}
                  checked={q.correctAnswer === oi}
                  onChange={() => updateQuestion(list, setter, qi, 'correctAnswer', oi)}
                  className="text-emerald-600"
                />
                <input
                  type="text" placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                  value={opt}
                  onChange={(e) => updateOption(list, setter, qi, oi, e.target.value)}
                  className="flex-1 px-3 py-1.5 border rounded-lg text-sm"
                />
              </div>
            ))}
          </div>
          <input
            type="text" placeholder="Explanation (optional)" value={q.explanation}
            onChange={(e) => updateQuestion(list, setter, qi, 'explanation', e.target.value)}
            className="w-full px-3 py-1.5 border rounded-lg text-sm mb-1"
          />
          <input
            type="number" placeholder="Marks" value={q.marks} min={1}
            onChange={(e) => updateQuestion(list, setter, qi, 'marks', Number(e.target.value))}
            className="w-20 px-3 py-1.5 border rounded-lg text-sm"
          />
        </div>
      ))}
    </div>
  );

  // ========== FILTERED DATA ==========
  const filteredCourses = courses.filter(c =>
    (c.title || '').toLowerCase().includes(searchCourses.toLowerCase()) ||
    (c.instructor || '').toLowerCase().includes(searchCourses.toLowerCase())
  );
  const filteredBooks = books.filter(b =>
    (b.title || '').toLowerCase().includes(searchBooks.toLowerCase()) ||
    (b.author || '').toLowerCase().includes(searchBooks.toLowerCase())
  );
  const filteredMaterials = materials.filter(m =>
    (m.title || '').toLowerCase().includes(searchMaterials.toLowerCase()) ||
    (m.subject || '').toLowerCase().includes(searchMaterials.toLowerCase())
  );
  const filteredUsers = users.filter(u =>
    (u.name || '').toLowerCase().includes(searchUsers.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchUsers.toLowerCase())
  );
  const filteredOrders = orders.filter(o =>
    (o.userId?.name || '').toLowerCase().includes(searchOrders.toLowerCase()) ||
    (o._id || '').toLowerCase().includes(searchOrders.toLowerCase())
  );
  const filteredLiveClasses = liveClasses.filter(lc =>
    (lc.title || '').toLowerCase().includes(searchLiveClasses.toLowerCase()) ||
    (lc.instructor || '').toLowerCase().includes(searchLiveClasses.toLowerCase())
  );
  const filteredTestSeries = testSeries.filter(ts =>
    (ts.title || '').toLowerCase().includes(searchTestSeries.toLowerCase()) ||
    (ts.subject || '').toLowerCase().includes(searchTestSeries.toLowerCase())
  );
  const filteredDpps = dpps.filter(d =>
    (d.title || '').toLowerCase().includes(searchDpps.toLowerCase()) ||
    (d.subject || '').toLowerCase().includes(searchDpps.toLowerCase())
  );
  const filteredArticles = articles.filter(a =>
    (a.title || '').toLowerCase().includes(searchArticles.toLowerCase()) ||
    (a.category || '').toLowerCase().includes(searchArticles.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className={`fixed top-6 left-1/2 z-[100] px-6 py-3 rounded-xl shadow-lg text-white font-medium flex items-center gap-2 ${
              toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
            }`}
          >
            {toast.type === 'success' ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            )}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40 border-b border-gray-200">
        <div className="flex items-center justify-between px-4 md:px-6 py-3">
          {/* Left: Logo + Branding + Mobile menu toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="Grow Educators" className="w-9 h-9 rounded-lg object-contain" />
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold text-gray-900 leading-tight">Grow Educators</h1>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center px-1.5 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-semibold rounded-md uppercase tracking-wide">
                    Admin
                  </span>
                  <span className="text-[10px] text-gray-400 hidden lg:inline">
                    {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>
            {/* Breadcrumb - current section */}
            <div className="hidden md:flex items-center gap-1.5 ml-4 pl-4 border-l border-gray-200">
              <LayoutDashboard className="w-3.5 h-3.5 text-gray-400" />
              <ChevronRight className="w-3 h-3 text-gray-300" />
              <span className="text-sm font-medium text-emerald-600 capitalize">
                {sidebarItems.find(item => item.id === activeTab)?.label || 'Dashboard'}
              </span>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Visit Site</span>
            </button>
            <button
              onClick={() => {
                fetchStats();
                if (activeTab === 'courses') fetchData('courses', setCourses);
                if (activeTab === 'store') fetchData('books', setBooks);
                if (activeTab === 'materials') fetchData('materials', setMaterials);
                if (activeTab === 'quizzes') fetchData('quizzes', setQuizzes);
                if (activeTab === 'users') fetchData('users', setUsers);
                if (activeTab === 'orders') fetchOrders();
                if (activeTab === 'sell-requests') fetchSellRequests();
                if (activeTab === 'seller-payouts') fetchSellerPayouts();
                if (activeTab === 'live-classes') fetchData('live-classes', setLiveClasses);
                if (activeTab === 'test-series') fetchData('test-series', setTestSeries);
                if (activeTab === 'dpp') fetchData('dpp', setDpps);
                if (activeTab === 'blog') fetchData('articles', setArticles);
                if (activeTab === 'teachers') fetchTeachers();
                showToast('Data refreshed!');
              }}
              className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
              title="Refresh data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => { setShowNotificationPanel(!showNotificationPanel); if (!showNotificationPanel) fetchNotifications(); }}
                className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors relative"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {(notificationCounts.total || 0) > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                    {notificationCounts.total > 99 ? '99+' : notificationCounts.total}
                  </span>
                )}
              </button>
              
              {/* Notification Panel Dropdown */}
              <AnimatePresence>
                {showNotificationPanel && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 max-h-[500px] overflow-hidden"
                  >
                    <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
                      <h3 className="font-semibold text-gray-800">Notifications</h3>
                      <div className="flex items-center gap-2">
                        {notifications.length > 0 && (
                          <button
                            onClick={markAllNotificationsRead}
                            className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                          >
                            Mark all read
                          </button>
                        )}
                        <button
                          onClick={() => setShowNotificationPanel(false)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="overflow-y-auto max-h-[400px]">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                          <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                          <p className="font-medium">No notifications</p>
                          <p className="text-sm">You're all caught up!</p>
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif._id}
                            onClick={() => { markNotificationRead(notif._id); setShowNotificationPanel(false); }}
                            className={`px-4 py-3 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                              !notif.isRead ? 'bg-emerald-50/50' : ''
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                                notif.type === 'new_order' ? 'bg-blue-100 text-blue-600' :
                                notif.type === 'new_book_submission' ? 'bg-purple-100 text-purple-600' :
                                notif.type === 'low_stock' ? 'bg-amber-100 text-amber-600' :
                                'bg-gray-100 text-gray-600'
                              }`}>
                                {notif.type === 'new_order' ? <ShoppingCart className="w-5 h-5" /> :
                                 notif.type === 'new_book_submission' ? <Tag className="w-5 h-5" /> :
                                 notif.type === 'low_stock' ? <AlertTriangle className="w-5 h-5" /> :
                                 <Bell className="w-5 h-5" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`text-sm ${!notif.isRead ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                                  {notif.title}
                                </p>
                                <p className="text-xs text-gray-500 truncate">{notif.message}</p>
                                <p className="text-[10px] text-gray-400 mt-1">
                                  {new Date(notif.createdAt).toLocaleString()}
                                </p>
                              </div>
                              {!notif.isRead && (
                                <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2"></div>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="h-6 w-px bg-gray-200 hidden sm:block" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm">
                {(user?.name || 'A').charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block text-right">
                <p className="text-sm font-semibold text-gray-800 leading-tight">{user?.name || 'Admin'}</p>
                <p className="text-[10px] text-gray-400 capitalize">{user?.role || 'super-admin'}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="md:hidden fixed inset-0 bg-black/40 z-40"
                onClick={() => setSidebarOpen(false)}
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: 'tween', duration: 0.25 }}
                className="md:hidden fixed top-0 left-0 w-72 h-full bg-white z-50 shadow-2xl flex flex-col"
              >
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <img src="/logo.png" alt="Grow Educators" className="w-8 h-8 rounded-lg object-contain" />
                    <div>
                      <p className="font-bold text-gray-900 text-sm">Grow Educators</p>
                      <p className="text-[10px] text-emerald-600 font-medium">Admin Panel</p>
                    </div>
                  </div>
                  <button onClick={() => setSidebarOpen(false)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
                  {sidebarItems.map((item) => {
                    const count = getNotifyCount((item as any).notifySection);
                    return (
                      <button
                        key={item.id}
                        onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition-all ${
                          activeTab === item.id ? 'bg-emerald-50 text-emerald-600 font-semibold' : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium text-sm">{item.label}</span>
                        </div>
                        {count > 0 && (
                          <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center">
                            {count > 99 ? '99+' : count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
                <div className="p-4 border-t border-gray-100">
                  <button
                    onClick={() => { navigate('/'); }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Visit Website
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Desktop Sidebar */}
        <aside className="w-64 bg-white shadow-sm min-h-screen sticky top-[57px] hidden md:block">
          <nav className="p-4 space-y-1">
            {sidebarItems.map((item) => {
              const count = getNotifyCount((item as any).notifySection);
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition-all ${
                    activeTab === item.id ? 'bg-emerald-50 text-emerald-600' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {count > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center animate-pulse">
                      {count > 99 ? '99+' : count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 pb-20 md:pb-6">
          {loading && (
            <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
              <div className="bg-white p-4 rounded-xl flex items-center space-x-3">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
                <span>Loading...</span>
              </div>
            </div>
          )}

          {/* ===== DASHBOARD ===== */}
          {activeTab === 'dashboard' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Users', value: stats.users, icon: Users, gradient: 'from-blue-500 to-blue-600', tabId: 'users' as string | null },
                  { label: 'Courses', value: stats.courses, icon: BookOpen, gradient: 'from-orange-500 to-amber-600', tabId: 'courses' as string | null },
                  { label: 'Books', value: stats.books, icon: Package, gradient: 'from-purple-500 to-violet-600', tabId: 'store' as string | null },
                  { label: 'Materials', value: stats.materials, icon: FileText, gradient: 'from-green-500 to-emerald-600', tabId: 'materials' as string | null },
                  { label: 'Quizzes', value: stats.quizzes, icon: Trophy, gradient: 'from-pink-500 to-rose-600', tabId: 'quizzes' as string | null },
                  { label: 'Orders', value: stats.orders, icon: ShoppingCart, gradient: 'from-indigo-500 to-blue-600', tabId: 'orders' as string | null },
                  { label: 'Enrollments', value: stats.enrollments, icon: GraduationCap, gradient: 'from-teal-500 to-cyan-600', tabId: 'courses' as string | null },
                  { label: 'Revenue', value: `₹${((stats.bookRevenue || 0) + (stats.courseRevenue || 0)).toLocaleString()}`, icon: DollarSign, gradient: 'from-yellow-500 to-orange-500', tabId: null },
                ].map((stat, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08, type: 'spring', stiffness: 300, damping: 24 }}
                    whileHover={{ scale: 1.04, y: -4 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => stat.tabId && setActiveTab(stat.tabId)}
                    className={`bg-white rounded-2xl p-5 shadow-sm hover:shadow-xl transition-shadow text-left group ${stat.tabId ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-11 h-11 bg-gradient-to-br ${stat.gradient} rounded-xl flex items-center justify-center shadow-lg`}>
                        <stat.icon className="w-5 h-5 text-white" />
                      </div>
                      {stat.tabId && <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />}
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-sm text-gray-500 mt-0.5">{stat.label}</p>
                  </motion.button>
                ))}
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-emerald-500" /> Revenue Breakdown
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                      <span className="text-sm text-gray-700">Course Revenue</span>
                      <span className="font-bold text-emerald-600">₹{(stats.courseRevenue || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm text-gray-700">Book Revenue</span>
                      <span className="font-bold text-blue-600">₹{(stats.bookRevenue || 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-emerald-500" /> Quick Actions
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Add Course', action: () => { setActiveTab('courses'); setTimeout(() => openAddModal('course'), 100); } },
                      { label: 'Add Book', action: () => { setActiveTab('store'); setTimeout(() => openAddModal('book'), 100); } },
                      { label: 'Upload Material', action: () => { setActiveTab('materials'); setTimeout(() => openAddModal('material'), 100); } },
                      { label: 'Create Quiz', action: () => { setActiveTab('quizzes'); setTimeout(() => openAddModal('quiz'), 100); } },
                    ].map((btn, i) => (
                      <button key={i} onClick={btn.action} className="p-3 bg-gray-50 rounded-lg text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ===== COURSES ===== */}
          {activeTab === 'courses' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Courses ({courses.length})</h2>
                <div className="flex items-center gap-3">
                  <input type="text" placeholder="Search courses..." value={searchCourses}
                    onChange={(e) => setSearchCourses(e.target.value)}
                    className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
                  <button onClick={() => openAddModal('course')} className="px-4 py-2 bg-emerald-600 text-white rounded-lg flex items-center gap-2 hover:bg-emerald-700">
                    <Plus className="w-5 h-5" /> Add Course
                  </button>
                </div>
              </div>
              {filteredCourses.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">{searchCourses ? 'No courses match your search' : 'No courses yet'}</p>
                  {!searchCourses && <p className="text-gray-400 text-sm mt-1">Click "Add Course" to create your first course</p>}
                </div>
              ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCourses.map((c: any) => (
                  <div key={c._id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                    {c.image && <img src={c.image} alt={c.title} className="w-full h-36 object-cover" />}
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-800">{c.title}</h3>
                      <p className="text-sm text-gray-500">{c.instructor} | {c.level}</p>
                      <p className="text-emerald-600 font-bold mt-1">₹{c.price} {c.originalPrice && <span className="text-gray-400 line-through text-sm ml-1">₹{c.originalPrice}</span>}</p>
                      <p className="text-xs text-gray-400 mt-1">{c.students || 0} students</p>
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => openEditCourse(c)} className="flex-1 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm flex items-center justify-center gap-1">
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button onClick={() => handleDelete('courses', c._id, () => fetchData('courses', setCourses))} className="flex-1 py-2 bg-red-100 text-red-700 rounded-lg text-sm">Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </div>
          )}
          {activeTab === 'store' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Books ({books.length})</h2>
                <div className="flex items-center gap-3">
                  <input type="text" placeholder="Search books..." value={searchBooks}
                    onChange={(e) => setSearchBooks(e.target.value)}
                    className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
                  <button onClick={() => openAddModal('book')} className="px-4 py-2 bg-emerald-600 text-white rounded-lg flex items-center gap-2 hover:bg-emerald-700">
                    <Plus className="w-5 h-5" /> Add Book
                  </button>
                </div>
              </div>
              {filteredBooks.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">{searchBooks ? 'No books match your search' : 'No books yet'}</p>
                  {!searchBooks && <p className="text-gray-400 text-sm mt-1">Click "Add Book" to list your first book</p>}
                </div>
              ) : (
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm">Title</th>
                      <th className="px-4 py-3 text-left text-sm">Author</th>
                      <th className="px-4 py-3 text-left text-sm">Price</th>
                      <th className="px-4 py-3 text-left text-sm">Category</th>
                      <th className="px-4 py-3 text-left text-sm">Stock</th>
                      <th className="px-4 py-3 text-left text-sm">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredBooks.map((b: any) => {
                      const qty = b.quantity ?? 1;
                      const isOutOfStock = qty <= 0;
                      const isLowStock = qty > 0 && qty <= 5;
                      return (
                      <tr key={b._id} className={`hover:bg-gray-50 ${isOutOfStock ? 'bg-gray-50 opacity-60' : ''}`}>
                        <td className="px-4 py-3 font-medium text-sm">{b.title}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{b.author}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className="font-semibold text-emerald-600">₹{b.price}</span>
                          {b.originalPrice && b.originalPrice > b.price && (
                            <span className="text-gray-400 line-through ml-2 text-xs">₹{b.originalPrice}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className="text-gray-700">{b.category}</span>
                          {b.standard && b.standard !== 'Other' && (
                            <span className="text-gray-400 ml-1 text-xs">• {b.standard}</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            isOutOfStock ? 'bg-red-100 text-red-700' : 
                            isLowStock ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                          }`}>
                            {isOutOfStock ? 'Out of Stock' : isLowStock ? `Low (${qty})` : `In Stock (${qty})`}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => openEditBook(b)} className="text-blue-500 hover:text-blue-700" title="Edit">
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete('books', b._id, () => fetchData('books', setBooks))} className="text-red-500 hover:text-red-700" title="Delete">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )})}
                  </tbody>
                </table>
              </div>
              )}
            </div>
          )}

          {/* ===== MATERIALS ===== */}
          {activeTab === 'materials' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Materials ({materials.length})</h2>
                <div className="flex items-center gap-3">
                  <input type="text" placeholder="Search materials..." value={searchMaterials}
                    onChange={(e) => setSearchMaterials(e.target.value)}
                    className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
                  <button onClick={() => openAddModal('material')} className="px-4 py-2 bg-emerald-600 text-white rounded-lg flex items-center gap-2 hover:bg-emerald-700">
                    <Upload className="w-5 h-5" /> Upload
                  </button>
                </div>
              </div>
              {filteredMaterials.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">{searchMaterials ? 'No materials match your search' : 'No materials yet'}</p>
                  {!searchMaterials && <p className="text-gray-400 text-sm mt-1">Click "Upload" to add study materials</p>}
                </div>
              ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredMaterials.map((m: any) => (
                  <div key={m._id} className="bg-white rounded-2xl shadow-sm p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        m.type === 'PDF' ? 'bg-red-100 text-red-700' :
                        m.type === 'Video' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                      }`}>{m.type}</span>
                      <div className="flex items-center gap-1">
                        {m.isPremium && <span className="text-xs px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full">Premium</span>}
                        {m.board && <span className="text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full">{m.board === 'Competitive Exams' ? m.exam || 'Comp.' : m.board}</span>}
                      </div>
                    </div>
                    <h3 className="font-semibold text-gray-800">{m.title}</h3>
                    <p className="text-sm text-gray-500">{m.subject} {m.standard ? `| ${m.standard} Std` : `| ${m.class}`}</p>
                    {m.resourceType && <p className="text-xs text-indigo-600 mt-0.5">{m.resourceType}</p>}
                    {m.medium && <p className="text-xs text-gray-400">{m.medium}</p>}
                    <p className="text-xs text-gray-400 mt-1">{m.downloads || 0} downloads</p>
                    {m.fileUrl && (
                      <a href={`${API_URL.replace('/api', '')}${m.fileUrl}`} target="_blank" rel="noopener noreferrer" className="text-sm text-emerald-600 hover:underline mt-2 inline-block">
                        View File
                      </a>
                    )}
                    <button onClick={() => handleDelete('materials', m._id, () => fetchData('materials', setMaterials))} className="mt-3 w-full py-2 bg-red-100 text-red-700 rounded-lg text-sm">Delete</button>
                  </div>
                ))}
              </div>
              )}
            </div>
          )}

          {/* ===== QUIZZES ===== */}
          {activeTab === 'quizzes' && !editingQuizId && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Quizzes ({quizzes.length})</h2>
                <button onClick={() => openAddModal('quiz')} className="px-4 py-2 bg-emerald-600 text-white rounded-lg flex items-center gap-2 hover:bg-emerald-700">
                  <Plus className="w-5 h-5" /> Create Quiz
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {quizzes.map((q: any) => (
                  <div key={q._id} className="bg-white rounded-2xl shadow-sm p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800">{q.title}</h3>
                        <p className="text-sm text-gray-500">{q.subject} | {q.difficulty}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        q.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                        q.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                      }`}>{q.difficulty}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                      <span>{q.duration}m</span>
                      <span>{q.totalMarks} marks</span>
                      <span>{q.questions?.length || 0} questions</span>
                      <span>{q.participants || 0} taken</span>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button onClick={() => openQuestionEditor(q._id)} className="flex-1 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm flex items-center justify-center gap-1">
                        <ClipboardList className="w-3.5 h-3.5" /> Edit Questions
                      </button>
                      <button onClick={() => handleDelete('quizzes', q._id, () => fetchData('quizzes', setQuizzes))} className="flex-1 py-2 bg-red-100 text-red-700 rounded-lg text-sm">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quiz Question Editor */}
          {activeTab === 'quizzes' && editingQuizId && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <button onClick={() => setEditingQuizId(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                    <X className="w-5 h-5" />
                  </button>
                  <h2 className="text-2xl font-bold">Edit Questions</h2>
                  <span className="text-sm text-gray-500">({quizQuestions.length} questions)</span>
                </div>
                <button onClick={saveQuizQuestions} disabled={savingQuestions} className="px-5 py-2 bg-emerald-600 text-white rounded-lg flex items-center gap-2 hover:bg-emerald-700 disabled:opacity-50">
                  <Save className="w-4 h-4" /> {savingQuestions ? 'Saving...' : 'Save Questions'}
                </button>
              </div>
              {renderQuestionEditor(quizQuestions, setQuizQuestions, 'questions')}
            </div>
          )}

          {/* ===== ORDERS ===== */}
          {activeTab === 'orders' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Orders ({orders.length})</h2>
                <input type="text" placeholder="Search orders..." value={searchOrders}
                  onChange={(e) => setSearchOrders(e.target.value)}
                  className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
              </div>
              {filteredOrders.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
                  <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">{searchOrders ? 'No orders match your search' : 'No orders yet'}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order: any) => (
                    <div key={order._id} className="bg-white rounded-2xl shadow-sm p-5">
                      <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                        <div>
                          <p className="text-sm text-gray-500">Order #{order._id.slice(-8)}</p>
                          <p className="font-medium">{order.userId?.name || 'Unknown User'}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-emerald-600">₹{order.total?.toLocaleString()}</p>
                          <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-sm text-gray-500 mb-3">
                        {order.items?.map((item: any, i: number) => (
                          <span key={i}>{item.title} x{item.quantity}{i < order.items.length - 1 ? ', ' : ''}</span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                          order.status === 'paid' ? 'bg-green-100 text-green-700' :
                          order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {order.status}
                        </span>
                        <div className="flex items-center gap-3">
                          <select
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                            className="text-sm border rounded-lg px-3 py-1.5"
                          >
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          <button onClick={() => handleDelete('orders', order._id, fetchOrders)}
                            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete order">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===== USERS ===== */}
          {activeTab === 'users' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Users ({users.length})</h2>
                <input type="text" placeholder="Search users..." value={searchUsers}
                  onChange={(e) => setSearchUsers(e.target.value)}
                  className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" />
              </div>
              {filteredUsers.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">{searchUsers ? 'No users match your search' : 'No users yet'}</p>
                </div>
              ) : (
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm">Name</th>
                      <th className="px-4 py-3 text-left text-sm">Email</th>
                      <th className="px-4 py-3 text-left text-sm">Role</th>
                      <th className="px-4 py-3 text-left text-sm">Joined</th>
                      <th className="px-4 py-3 text-left text-sm">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredUsers.map((u: any) => (
                      <tr key={u._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-sm">{u.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            u.role === 'super-admin' ? 'bg-red-100 text-red-700' :
                            u.role === 'admin' ? 'bg-orange-100 text-orange-700' :
                            u.role === 'teacher' ? 'bg-purple-100 text-purple-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>{u.role}</span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-400">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={() => handleDelete('users', u._id, () => fetchData('users', setUsers))} className="text-red-500 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              )}
            </div>
          )}

          {/* ===== LIVE CLASSES ===== */}
          {activeTab === 'live-classes' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Live Classes ({liveClasses.length})</h2>
                <div className="flex items-center gap-3">
                  <input type="text" placeholder="Search classes..." value={searchLiveClasses}
                    onChange={(e) => setSearchLiveClasses(e.target.value)}
                    className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500" />
                  <button onClick={() => openAddModal('live-class')} className="px-4 py-2 bg-red-600 text-white rounded-lg flex items-center gap-2 hover:bg-red-700">
                    <Plus className="w-5 h-5" /> Schedule Class
                  </button>
                </div>
              </div>
              {filteredLiveClasses.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <Video className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">{searchLiveClasses ? 'No classes match your search' : 'No live classes scheduled'}</p>
                  {!searchLiveClasses && <p className="text-gray-400 text-sm mt-1">Click "Schedule Class" to create one</p>}
                </div>
              ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredLiveClasses.map((lc: any) => (
                  <div key={lc._id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                    <div className={`h-2 ${lc.isLive ? 'bg-red-500' : 'bg-gray-300'}`} />
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          lc.level === 'JEE' ? 'bg-blue-100 text-blue-700' :
                          lc.level === 'NEET' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                        }`}>{lc.level}</span>
                        {lc.isLive && <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full animate-pulse">LIVE</span>}
                      </div>
                      <h3 className="font-semibold text-gray-800">{lc.title}</h3>
                      <p className="text-sm text-gray-500">{lc.instructor} | {lc.subject}</p>
                      <p className="text-xs text-gray-400 mt-1">{new Date(lc.scheduledTime).toLocaleString()}</p>
                      <p className="text-xs text-gray-400">{lc.duration} mins | {lc.viewCount || 0} views</p>
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => openEditLiveClass(lc)} className="flex-1 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm flex items-center justify-center gap-1">
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button onClick={() => handleDelete('live-classes', lc._id, () => fetchData('live-classes', setLiveClasses))} className="flex-1 py-2 bg-red-100 text-red-700 rounded-lg text-sm">Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </div>
          )}

          {/* ===== TEST SERIES ===== */}
          {activeTab === 'test-series' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Test Series ({testSeries.length})</h2>
                <div className="flex items-center gap-3">
                  <input type="text" placeholder="Search tests..." value={searchTestSeries}
                    onChange={(e) => setSearchTestSeries(e.target.value)}
                    className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                  <button onClick={() => openAddModal('test-series')} className="px-4 py-2 bg-indigo-600 text-white rounded-lg flex items-center gap-2 hover:bg-indigo-700">
                    <Plus className="w-5 h-5" /> Create Test
                  </button>
                </div>
              </div>
              {filteredTestSeries.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <Brain className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">{searchTestSeries ? 'No tests match your search' : 'No test series yet'}</p>
                  {!searchTestSeries && <p className="text-gray-400 text-sm mt-1">Click "Create Test" to add one</p>}
                </div>
              ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filteredTestSeries.map((ts: any) => (
                  <div key={ts._id} className="bg-white rounded-2xl shadow-sm p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          ts.exam === 'JEE' ? 'bg-blue-100 text-blue-700' :
                          ts.exam === 'NEET' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                        }`}>{ts.exam}</span>
                        <h3 className="font-semibold text-gray-800 mt-2">{ts.title}</h3>
                        <p className="text-sm text-gray-500">{ts.subject || 'All Subjects'} | {ts.difficulty}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                      <span>{ts.duration}m</span>
                      <span>{ts.totalMarks} marks</span>
                      <span>{ts.questions?.length || 0} Qs</span>
                      <span>{ts.participants || 0} taken</span>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button onClick={() => openEditTestSeries(ts)} className="flex-1 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm flex items-center justify-center gap-1">
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button onClick={() => handleDelete('test-series', ts._id, () => fetchData('test-series', setTestSeries))} className="flex-1 py-2 bg-red-100 text-red-700 rounded-lg text-sm">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </div>
          )}

          {/* ===== DPP ===== */}
          {activeTab === 'dpp' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Daily Practice Problems ({dpps.length})</h2>
                <div className="flex items-center gap-3">
                  <input type="text" placeholder="Search DPPs..." value={searchDpps}
                    onChange={(e) => setSearchDpps(e.target.value)}
                    className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500" />
                  <button onClick={() => openAddModal('dpp')} className="px-4 py-2 bg-orange-600 text-white rounded-lg flex items-center gap-2 hover:bg-orange-700">
                    <Plus className="w-5 h-5" /> Create DPP
                  </button>
                </div>
              </div>
              {filteredDpps.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <Flame className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">{searchDpps ? 'No DPPs match your search' : 'No daily practice problems yet'}</p>
                  {!searchDpps && <p className="text-gray-400 text-sm mt-1">Click "Create DPP" to add one</p>}
                </div>
              ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDpps.map((dpp: any) => (
                  <div key={dpp._id} className="bg-white rounded-2xl shadow-sm p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        dpp.subject === 'Physics' ? 'bg-blue-100 text-blue-700' :
                        dpp.subject === 'Chemistry' ? 'bg-green-100 text-green-700' :
                        dpp.subject === 'Mathematics' ? 'bg-purple-100 text-purple-700' :
                        'bg-pink-100 text-pink-700'
                      }`}>{dpp.subject}</span>
                      <span className="text-xs text-gray-400">{new Date(dpp.date).toLocaleDateString()}</span>
                    </div>
                    <h3 className="font-semibold text-gray-800">{dpp.title || `${dpp.subject} DPP`}</h3>
                    <p className="text-sm text-gray-500">{dpp.level} | {dpp.difficulty}</p>
                    <p className="text-xs text-gray-400 mt-1">{dpp.questions?.length || 0} questions | {dpp.totalMarks} marks</p>
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => openEditDPP(dpp)} className="flex-1 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm flex items-center justify-center gap-1">
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button onClick={() => handleDelete('dpp', dpp._id, () => fetchData('dpp', setDpps))} className="flex-1 py-2 bg-red-100 text-red-700 rounded-lg text-sm">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </div>
          )}

          {/* ===== BLOG ===== */}
          {activeTab === 'blog' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Blog Articles ({articles.length})</h2>
                <div className="flex items-center gap-3">
                  <input type="text" placeholder="Search articles..." value={searchArticles}
                    onChange={(e) => setSearchArticles(e.target.value)}
                    className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500" />
                  <button onClick={() => openAddModal('article')} className="px-4 py-2 bg-teal-600 text-white rounded-lg flex items-center gap-2 hover:bg-teal-700">
                    <Plus className="w-5 h-5" /> Write Article
                  </button>
                </div>
              </div>
              {filteredArticles.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <PenTool className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">{searchArticles ? 'No articles match your search' : 'No blog articles yet'}</p>
                  {!searchArticles && <p className="text-gray-400 text-sm mt-1">Click "Write Article" to publish one</p>}
                </div>
              ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filteredArticles.map((article: any) => (
                  <div key={article._id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                    {article.featuredImage && <img src={article.featuredImage} alt={article.title} className="w-full h-36 object-cover" />}
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs px-2 py-1 bg-teal-100 text-teal-700 rounded-full">{article.category}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${article.isPublished ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {article.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-800">{article.title}</h3>
                      <p className="text-sm text-gray-500 line-clamp-2">{article.excerpt}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                        <span>{article.readTime} min read</span>
                        <span>{article.views || 0} views</span>
                        <span>{article.likes || 0} likes</span>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => openEditArticle(article)} className="flex-1 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm flex items-center justify-center gap-1">
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button onClick={() => handleDelete('articles', article._id, () => fetchData('articles', setArticles))} className="flex-1 py-2 bg-red-100 text-red-700 rounded-lg text-sm">Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </div>
          )}

          {/* ===== TEACHERS ===== */}
          {activeTab === 'teachers' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Teachers ({teachers.length})</h2>
                <button 
                  onClick={() => {
                    setTeacherForm({ name: '', email: '', password: '', specialty: '' });
                    setEditingTeacherId(null);
                    setShowTeacherModal(true);
                  }} 
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg flex items-center gap-2 hover:bg-purple-700"
                >
                  <Plus className="w-5 h-5" /> Add Teacher
                </button>
              </div>
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Name</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Email</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Specialty</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Joined</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {teachers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                          No teachers found. Click "Add Teacher" to create one.
                        </td>
                      </tr>
                    ) : (
                      teachers.map((teacher: any) => (
                        <tr key={teacher._id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold text-sm">
                                {teacher.name?.charAt(0).toUpperCase()}
                              </div>
                              <span className="font-medium text-sm">{teacher.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">{teacher.email}</td>
                          <td className="px-4 py-3">
                            {teacher.specialty ? (
                              <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full">{teacher.specialty}</span>
                            ) : (
                              <span className="text-xs text-gray-400">Not assigned</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-400">
                            {new Date(teacher.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => openEditTeacher(teacher)} 
                                className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Edit Teacher"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => openTeacherPasswordModal(teacher._id)} 
                                className="p-1.5 text-orange-500 hover:bg-orange-50 rounded-lg transition-colors"
                                title="Change Password"
                              >
                                <Key className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteTeacher(teacher._id)} 
                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete Teacher"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== SELL REQUESTS ===== */}
          {activeTab === 'sell-requests' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Sell Requests</h2>
                <button onClick={() => fetchSellRequests()} className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                  <RefreshCw className="w-4 h-4" /> Refresh
                </button>
              </div>

              {/* Filter Tabs */}
              <div className="flex gap-2 mb-6 flex-wrap">
                {['pending', 'approved', 'rejected', 'all'].map(f => (
                  <button key={f} onClick={() => { setRequestFilter(f); fetchSellRequests(f); }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                      requestFilter === f ? 'bg-emerald-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border'
                    }`}>
                    {f}
                  </button>
                ))}
              </div>

              {sellRequests.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl">
                  <Tag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No {requestFilter} sell requests</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {sellRequests.map((book: any) => (
                    <motion.div key={book._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                      <div className="flex flex-col lg:flex-row gap-6">
                        {/* Images */}
                        <div className="flex gap-3 flex-shrink-0 flex-wrap">
                          {[
                            { src: book.images?.front, label: 'Front' },
                            { src: book.images?.back, label: 'Back' },
                            { src: book.images?.mrpPage, label: 'MRP' },
                          ].map((img, i) => (
                            <div key={i} className="relative w-20 h-28 rounded-lg overflow-hidden bg-gray-100 border flex-shrink-0">
                              {img.src ? (
                                <img src={`${API_URL.replace('/api', '')}${img.src}`} alt={img.label} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center"><Image className="w-6 h-6 text-gray-300" /></div>
                              )}
                              <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] py-0.5 text-center">{img.label}</div>
                            </div>
                          ))}
                          {book.images?.extra && book.images.extra.length > 0 && book.images.extra.map((src: string, i: number) => (
                            <div key={`extra-${i}`} className="relative w-20 h-28 rounded-lg overflow-hidden bg-gray-100 border flex-shrink-0">
                              <img src={`${API_URL.replace('/api', '')}${src}`} alt={`Extra ${i + 1}`} className="w-full h-full object-cover" />
                              <div className="absolute bottom-0 left-0 right-0 bg-blue-600/70 text-white text-[10px] py-0.5 text-center">Extra {i + 1}</div>
                            </div>
                          ))}
                        </div>

                        {/* Book Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3 className="font-semibold text-gray-900 text-lg">{book.title}</h3>
                              <p className="text-gray-500 text-sm">by {book.author}</p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium flex-shrink-0 ${
                              book.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                              book.status === 'approved' ? 'bg-green-100 text-green-700' :
                              book.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                            }`}>
                              {book.status}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2 mt-3">
                            <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium">{book.condition}</span>
                            <span className="px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs font-medium">{book.category}</span>
                            {book.standard && <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">{book.standard}</span>}
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-sm">
                            <div><span className="text-gray-400">MRP:</span> <span className="font-semibold">₹{book.mrp || book.originalPrice}</span></div>
                            <div><span className="text-gray-400">Listing:</span> <span className="font-semibold text-emerald-600">₹{book.price}</span></div>
                            <div><span className="text-gray-400">Seller Gets:</span> <span className="font-semibold">₹{Math.round(book.price * 0.75)}</span></div>
                            <div><span className="text-gray-400">Platform:</span> <span className="font-semibold">₹{Math.round(book.price * 0.25)}</span></div>
                          </div>

                          {/* Seller Info */}
                          <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
                            <span>Seller: <strong className="text-gray-700">{book.sellerId?.name || book.seller || 'Unknown'}</strong></span>
                            {book.sellerId?.email && <span>{book.sellerId.email}</span>}
                            {book.submittedAt && <span>{new Date(book.submittedAt).toLocaleDateString()}</span>}
                          </div>

                          {book.description && (
                            <p className="mt-2 text-sm text-gray-500 line-clamp-2">{book.description}</p>
                          )}

                          {book.rejectionReason && (
                            <div className="mt-2 bg-red-50 border border-red-100 rounded-lg p-3 text-sm text-red-700">
                              <strong>Rejection Reason:</strong> {book.rejectionReason}
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex gap-3 mt-4">
                            {book.status === 'pending' && (
                              <>
                                <button onClick={() => handleApproveBook(book._id)}
                                  className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-all flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4" /> Approve
                                </button>
                                <button onClick={() => { setRejectBookId(book._id); setShowRejectModal(true); }}
                                  className="px-5 py-2.5 bg-red-50 text-red-600 rounded-xl text-sm font-medium hover:bg-red-100 transition-all flex items-center gap-2 border border-red-200">
                                  <XCircle className="w-4 h-4" /> Reject
                                </button>
                              </>
                            )}
                            <button onClick={() => handleDelete('books', book._id, () => fetchSellRequests(requestFilter))}
                              className="px-4 py-2.5 bg-gray-50 text-red-500 rounded-xl text-sm font-medium hover:bg-red-50 transition-all flex items-center gap-2 border border-red-200">
                              <Trash2 className="w-4 h-4" /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Reject Modal */}
              <AnimatePresence>
                {showRejectModal && (
                  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-white rounded-2xl p-6 max-w-md w-full">
                      <h3 className="text-lg font-bold text-gray-900 mb-4">Reject Book</h3>
                      <p className="text-sm text-gray-500 mb-4">Please provide a reason for rejecting this book submission.</p>
                      <textarea rows={4} value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Enter rejection reason (required)..."
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-400 mb-4" />
                      <div className="flex gap-3 justify-end">
                        <button onClick={() => { setShowRejectModal(false); setRejectBookId(null); setRejectionReason(''); }}
                          className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200">Cancel</button>
                        <button onClick={handleRejectBook} disabled={!rejectionReason.trim()}
                          className="px-5 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed">
                          Confirm Reject
                        </button>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* ===== SELLER PAYOUTS ===== */}
          {activeTab === 'seller-payouts' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Seller Payouts</h2>
                <button onClick={() => fetchSellerPayouts()} className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                  <RefreshCw className="w-4 h-4" /> Refresh
                </button>
              </div>

              {/* Summary */}
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white mb-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-emerald-100 text-sm">Pending Payouts</p>
                    <p className="text-2xl font-bold">
                      ₹{sellerPayouts.filter(p => p.paymentStatus === 'pending').reduce((sum: number, p: any) => sum + (p.sellerEarnings || 0), 0).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-emerald-100 text-sm">Pending Books</p>
                    <p className="text-2xl font-bold">{sellerPayouts.filter(p => p.paymentStatus === 'pending').length}</p>
                  </div>
                  <div>
                    <p className="text-emerald-100 text-sm">Completed</p>
                    <p className="text-2xl font-bold">{sellerPayouts.filter(p => p.paymentStatus === 'paid').length}</p>
                  </div>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex gap-2 mb-6">
                {['pending', 'paid', 'all'].map(f => (
                  <button key={f} onClick={() => { setPayoutFilter(f); fetchSellerPayouts(f); }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                      payoutFilter === f ? 'bg-emerald-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border'
                    }`}>
                    {f}
                  </button>
                ))}
              </div>

              {sellerPayouts.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl">
                  <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No {payoutFilter} payouts</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="text-left px-6 py-3 text-gray-500 font-medium">Seller</th>
                          <th className="text-left px-6 py-3 text-gray-500 font-medium">Book</th>
                          <th className="text-right px-6 py-3 text-gray-500 font-medium">Sale Price</th>
                          <th className="text-right px-6 py-3 text-gray-500 font-medium">Seller Earnings</th>
                          <th className="text-left px-6 py-3 text-gray-500 font-medium">Sold Date</th>
                          <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
                          <th className="text-right px-6 py-3 text-gray-500 font-medium">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {sellerPayouts.map((payout: any) => (
                          <tr key={payout._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div className="font-medium text-gray-900">{payout.sellerId?.name || 'Unknown'}</div>
                              <div className="text-gray-400 text-xs">{payout.sellerId?.email}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="font-medium text-gray-900">{payout.title}</div>
                              <div className="text-gray-400 text-xs">{payout.author}</div>
                            </td>
                            <td className="px-6 py-4 text-right font-medium">₹{payout.price}</td>
                            <td className="px-6 py-4 text-right font-bold text-emerald-600">₹{payout.sellerEarnings}</td>
                            <td className="px-6 py-4 text-gray-500">{payout.soldAt ? new Date(payout.soldAt).toLocaleDateString() : '-'}</td>
                            <td className="px-6 py-4">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                payout.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {payout.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                              </span>
                              {payout.paymentStatus === 'paid' && payout.transactionId && (
                                <div className="text-[10px] text-gray-400 mt-1">ID: {payout.transactionId}</div>
                              )}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {payout.paymentStatus === 'pending' && (
                                  <button onClick={() => openPayoutModal(payout)}
                                    className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 transition-all">
                                    Pay Now
                                  </button>
                                )}
                                <button onClick={() => handleDelete('books', payout._id, () => fetchSellerPayouts(payoutFilter))}
                                  className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Mark Paid Modal with Seller Financial Details */}
              <AnimatePresence>
                {showPayoutModal && (
                  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
                      <h3 className="text-lg font-bold text-gray-900 mb-4">Pay Seller</h3>

                      {/* Seller Info */}
                      {payoutSellerInfo && (
                        <div className="flex items-center gap-3 mb-4 p-3 bg-blue-50 rounded-xl">
                          <div className="w-10 h-10 bg-blue-200 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm">
                            {payoutSellerInfo.name?.charAt(0)?.toUpperCase() || '?'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 text-sm">{payoutSellerInfo.name}</p>
                            <p className="text-xs text-gray-500 truncate">{payoutSellerInfo.email}</p>
                          </div>
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${payoutSellerInfo.sellerActivated ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                            {payoutSellerInfo.sellerActivated ? 'Activated' : 'Not Activated'}
                          </span>
                        </div>
                      )}

                      {/* Seller Financial Details */}
                      <div className="mb-5">
                        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-emerald-600" /> Seller Payment Details
                        </h4>
                        {loadingFinancial ? (
                          <div className="flex items-center gap-2 text-gray-400 text-sm py-4 justify-center">
                            <div className="w-4 h-4 border-2 border-gray-300 border-t-emerald-500 rounded-full animate-spin"></div>
                            Loading financial details...
                          </div>
                        ) : payoutSellerFinancial ? (
                          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                            {payoutSellerFinancial.preferredMethod && (
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs font-medium px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full">
                                  Preferred: {payoutSellerFinancial.preferredMethod === 'upi' ? 'UPI' : 'Bank Transfer'}
                                </span>
                              </div>
                            )}
                            {payoutSellerFinancial.upiId && (
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-500">UPI ID</span>
                                <span className="text-sm font-semibold text-gray-900 bg-white px-3 py-1 rounded-lg border">{payoutSellerFinancial.upiId}</span>
                              </div>
                            )}
                            {payoutSellerFinancial.qrCode && (
                              <div>
                                <span className="text-sm text-gray-500 block mb-2">QR Code</span>
                                <img src={payoutSellerFinancial.qrCode.startsWith('/uploads/') ? `${API_URL.replace('/api', '')}${payoutSellerFinancial.qrCode}` : payoutSellerFinancial.qrCode}
                                  alt="QR Code" className="w-40 h-40 object-contain rounded-xl border bg-white mx-auto" />
                              </div>
                            )}
                            {payoutSellerFinancial.bankAccountNo && (
                              <>
                                <div className="border-t pt-3 mt-2">
                                  <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Bank Details</span>
                                </div>
                                {payoutSellerFinancial.accountHolderName && (
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-500">Account Holder</span>
                                    <span className="text-sm font-semibold text-gray-900">{payoutSellerFinancial.accountHolderName}</span>
                                  </div>
                                )}
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-gray-500">Account No.</span>
                                  <span className="text-sm font-semibold text-gray-900 bg-white px-3 py-1 rounded-lg border font-mono">{payoutSellerFinancial.bankAccountNo}</span>
                                </div>
                                {payoutSellerFinancial.ifscCode && (
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-500">IFSC Code</span>
                                    <span className="text-sm font-semibold text-gray-900 bg-white px-3 py-1 rounded-lg border font-mono">{payoutSellerFinancial.ifscCode}</span>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                            <p className="text-sm text-amber-700 font-medium">Seller has not provided financial details yet.</p>
                            <p className="text-xs text-amber-600 mt-1">Ask the seller to activate selling from their Dashboard to add UPI/Bank details.</p>
                          </div>
                        )}
                      </div>

                      <div className="border-t pt-5 space-y-4">
                        <h4 className="text-sm font-semibold text-gray-700">Confirm Payment Completion</h4>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Transaction ID *</label>
                          <input type="text" value={payoutDetails.transactionId}
                            onChange={(e) => setPayoutDetails({ ...payoutDetails, transactionId: e.target.value })}
                            placeholder="Enter UPI/Bank transaction ID"
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                          <select value={payoutDetails.paymentMethod}
                            onChange={(e) => setPayoutDetails({ ...payoutDetails, paymentMethod: e.target.value })}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500">
                            <option value="UPI">UPI</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex gap-3 justify-end mt-6">
                        <button onClick={() => { setShowPayoutModal(false); setPayoutBookId(null); setPayoutDetails({ transactionId: '', paymentMethod: 'UPI' }); setPayoutSellerFinancial(null); setPayoutSellerInfo(null); }}
                          className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200">Cancel</button>
                        <button onClick={handleMarkPaid} disabled={!payoutDetails.transactionId.trim()}
                          className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed">
                          Confirm Payment
                        </button>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* ===== SETTINGS ===== */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold mb-6">Settings</h2>
              
              {/* Change Admin Password */}
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Key className="w-5 h-5 text-emerald-500" />
                  Change Your Password
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  Update your admin account password. Make sure to use a strong password.
                </p>
                <button
                  onClick={() => {
                    setAdminPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                    setShowAdminPasswordModal(true);
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                >
                  <Key className="w-4 h-4" />
                  Change Password
                </button>
              </div>

              {/* Account Info */}
              <div className="bg-white rounded-2xl shadow-sm p-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Account Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-500">Name</span>
                    <span className="text-sm font-medium text-gray-800">{user?.name || 'Administrator'}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-500">Email</span>
                    <span className="text-sm font-medium text-gray-800">{user?.email || 'admin@groweducators.com'}</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-500">Role</span>
                    <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full font-medium">{user?.role || 'super-admin'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ===== MODALS ===== */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between mb-6">
                <h2 className="text-xl font-bold">{editingId ? 'Edit' : 'Add'} {modalType}</h2>
                <button onClick={closeModal}><X className="w-6 h-6" /></button>
              </div>

              {modalType === 'course' && (
                <form onSubmit={handleAddCourse} className="space-y-4">
                  <input type="text" placeholder="Title *" required value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <textarea placeholder="Description *" required value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} className="w-full px-4 py-3 border rounded-xl" rows={3} />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Price *" required value={courseForm.price} onChange={(e) => setCourseForm({ ...courseForm, price: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                    <input type="number" placeholder="Original Price" value={courseForm.originalPrice} onChange={(e) => setCourseForm({ ...courseForm, originalPrice: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Instructor *" required value={courseForm.instructor} onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                    <select value={courseForm.category} onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option>JEE</option><option>NEET</option><option>Board Exams</option><option>Language</option><option>Competitive</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <select value={courseForm.level} onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                    </select>
                    <input type="text" placeholder="Duration (e.g. 80 hours)" value={courseForm.duration} onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  </div>
                  <input type="text" placeholder="Image URL" value={courseForm.image} onChange={(e) => setCourseForm({ ...courseForm, image: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <input type="text" placeholder="Tags (comma-separated)" value={courseForm.tags} onChange={(e) => setCourseForm({ ...courseForm, tags: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <input type="text" placeholder="Syllabus topics (comma-separated)" value={courseForm.syllabus} onChange={(e) => setCourseForm({ ...courseForm, syllabus: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <button type="submit" className="w-full py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700">{editingId ? 'Update' : 'Add'} Course</button>
                </form>
              )}

              {modalType === 'book' && (
                <form onSubmit={handleAddBook} className="space-y-4">
                  <input type="text" placeholder="Title *" required value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <input type="text" placeholder="Author *" required value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <div className="grid grid-cols-3 gap-4">
                    <input type="number" placeholder="Price *" required value={bookForm.price} onChange={(e) => setBookForm({ ...bookForm, price: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                    <input type="number" placeholder="Original Price" value={bookForm.originalPrice} onChange={(e) => setBookForm({ ...bookForm, originalPrice: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                    <input type="number" placeholder="Quantity *" required min="0" value={bookForm.quantity} onChange={(e) => setBookForm({ ...bookForm, quantity: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <select value={bookForm.category} onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option value="Competitive">Competitive</option>
                      <option value="Boards">Boards</option>
                      <option value="Reference">Reference</option>
                      <option value="Guide">Guide</option>
                    </select>
                    <select value={bookForm.standard} onChange={(e) => setBookForm({ ...bookForm, standard: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option value="Other">Select Standard</option>
                      <option value="1st">1st</option><option value="2nd">2nd</option><option value="3rd">3rd</option>
                      <option value="4th">4th</option><option value="5th">5th</option><option value="6th">6th</option>
                      <option value="7th">7th</option><option value="8th">8th</option><option value="9th">9th</option>
                      <option value="10th">10th</option><option value="11th">11th</option><option value="12th">12th</option>
                      <option value="JEE">JEE</option><option value="NEET">NEET</option><option value="UPSC">UPSC</option>
                    </select>
                    <select value={bookForm.condition} onChange={(e) => setBookForm({ ...bookForm, condition: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option value="New">New</option>
                      <option value="Like New">Like New</option>
                      <option value="Good">Good</option>
                      <option value="Old">Old</option>
                    </select>
                  </div>
                  <textarea placeholder="Description" value={bookForm.description} onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })} className="w-full px-4 py-3 border rounded-xl" rows={2} />

                  {/* Book Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Book Cover Image *</label>
                    <div className={`border-2 border-dashed rounded-xl p-4 text-center transition-colors ${bookImagePreview ? 'border-emerald-400 bg-emerald-50' : 'border-gray-300 hover:border-emerald-400'}`}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setSelectedBookImage(file);
                            const reader = new FileReader();
                            reader.onloadend = () => setBookImagePreview(reader.result as string);
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                        id="book-image-upload"
                      />
                      <label htmlFor="book-image-upload" className="cursor-pointer block">
                        {bookImagePreview ? (
                          <div className="relative">
                            <img src={bookImagePreview} alt="Book cover preview" className="max-h-48 mx-auto rounded-lg object-cover" />
                            <p className="text-sm text-emerald-600 font-medium mt-2">{selectedBookImage?.name}</p>
                            <button
                              type="button"
                              onClick={(ev) => { ev.preventDefault(); ev.stopPropagation(); setSelectedBookImage(null); setBookImagePreview(null); }}
                              className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="py-4">
                            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                            <p className="text-sm text-gray-600 font-medium">Click to upload book cover photo</p>
                            <p className="text-xs text-gray-400 mt-1">JPG, PNG or WebP</p>
                          </div>
                        )}
                      </label>
                    </div>
                  </div>

                  <button type="submit" className="w-full py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700">{editingId ? 'Update' : 'Add'} Book</button>
                </form>
              )}

              {modalType === 'material' && (
                <form onSubmit={handleAddMaterial} className="space-y-4">
                  <input type="text" placeholder="Title *" required value={materialForm.title} onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <textarea placeholder="Description *" required value={materialForm.description} onChange={(e) => setMaterialForm({ ...materialForm, description: e.target.value })} className="w-full px-4 py-3 border rounded-xl" rows={3} />

                  {/* Board Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Board / Section *</label>
                    <select required value={materialForm.board} onChange={(e) => setMaterialForm({ ...materialForm, board: e.target.value, exam: '', medium: '', standard: '', stream: '', subject: '', resourceType: '' })} className="w-full px-4 py-3 border rounded-xl">
                      <option value="">Select Board</option>
                      <option value="Competitive Exams">Competitive Exams</option>
                      <option value="Maharashtra Board">Maharashtra Board</option>
                      <option value="CBSE">CBSE</option>
                      <option value="ICSE">ICSE / ISC</option>
                    </select>
                  </div>

                  {/* Competitive: Exam Selection */}
                  {materialForm.board === 'Competitive Exams' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Exam *</label>
                      <select required value={materialForm.exam} onChange={(e) => setMaterialForm({ ...materialForm, exam: e.target.value, subject: '' })} className="w-full px-4 py-3 border rounded-xl">
                        <option value="">Select Exam</option>
                        <option value="JEE">IIT-JEE</option>
                        <option value="NEET">NEET</option>
                        <option value="MHT-CET">MHT-CET</option>
                      </select>
                    </div>
                  )}

                  {/* Maharashtra: Medium Selection */}
                  {materialForm.board === 'Maharashtra Board' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Medium *</label>
                      <select required value={materialForm.medium} onChange={(e) => setMaterialForm({ ...materialForm, medium: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                        <option value="">Select Medium</option>
                        <option value="English">English Medium</option>
                        <option value="Semi-English (Hindi)">Semi-English (Hindi)</option>
                        <option value="Semi-Marathi">Semi-Marathi Medium</option>
                      </select>
                    </div>
                  )}

                  {/* Standard Selection (for board exams) */}
                  {materialForm.board && materialForm.board !== 'Competitive Exams' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Standard *</label>
                      <select required value={materialForm.standard} onChange={(e) => setMaterialForm({ ...materialForm, standard: e.target.value, stream: '', subject: '' })} className="w-full px-4 py-3 border rounded-xl">
                        <option value="">Select Standard</option>
                        {['6th','7th','8th','9th','10th','11th','12th'].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  )}

                  {/* Stream (for 11th/12th) */}
                  {materialForm.board !== 'Competitive Exams' && (materialForm.standard === '11th' || materialForm.standard === '12th') && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Stream *</label>
                      <select required value={materialForm.stream} onChange={(e) => setMaterialForm({ ...materialForm, stream: e.target.value, subject: '' })} className="w-full px-4 py-3 border rounded-xl">
                        <option value="">Select Stream</option>
                        <option value="Science">Science</option>
                        <option value="Commerce">Commerce</option>
                        <option value="Arts">Arts</option>
                      </select>
                    </div>
                  )}

                  {/* Subject Selection */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
                      <select required value={materialForm.subject} onChange={(e) => setMaterialForm({ ...materialForm, subject: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                        <option value="">Select Subject</option>
                        {(() => {
                          if (materialForm.board === 'Competitive Exams') {
                            if (materialForm.exam === 'JEE') return ['Physics','Chemistry','Mathematics'];
                            if (materialForm.exam === 'NEET') return ['Physics','Chemistry','Biology'];
                            if (materialForm.exam === 'MHT-CET') return ['Physics','Chemistry','Mathematics','Biology'];
                            return [];
                          }
                          const std = parseInt(materialForm.standard);
                          if (std >= 6 && std <= 10) return ['Maths','Science','English','Marathi','History','Geography','Hindi'];
                          if (std >= 11) {
                            if (materialForm.stream === 'Science') return ['Maths 1','Maths 2','Physics','Chemistry','Biology','English','Hindi','Marathi','IT','CS-1','CS-2'];
                            if (materialForm.stream === 'Commerce') return ['Accountancy','Economics','Business Studies','OCM','SP','English','Hindi','Marathi'];
                            if (materialForm.stream === 'Arts') return ['Political Science','Sociology','Psychology','Philosophy','English','Hindi','Marathi','History','Geography'];
                          }
                          return [];
                        })().map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">File Type *</label>
                      <select value={materialForm.type} onChange={(e) => setMaterialForm({ ...materialForm, type: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                        <option>PDF</option><option>Video</option><option>MCQ</option>
                      </select>
                    </div>
                  </div>

                  {/* Resource Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Resource Type *</label>
                    <select required value={materialForm.resourceType} onChange={(e) => setMaterialForm({ ...materialForm, resourceType: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option value="">Select Resource Type</option>
                      {(() => {
                        if (materialForm.board === 'Competitive Exams') {
                          return ['PYQ & Solutions','Quick Revision Notes','Video Lectures','Formula Sheets'];
                        }
                        const std = parseInt(materialForm.standard);
                        if (std >= 6 && std <= 9) return ['Textbook PDF','Textbook Solutions'];
                        if (std === 10) return ['Textbook PDF','Textbook Solutions','PYQ Papers','Questions for Practice'];
                        if (std === 11) return ['Textbook PDF','Textbook Solutions'];
                        if (std === 12) return ['Textbook PDF','Textbook Solutions','PYQ Papers','Questions for Practice','Personal Notes'];
                        return ['Textbook PDF','Textbook Solutions','PYQ Papers','Questions for Practice'];
                      })().map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={materialForm.isPremium} onChange={(e) => setMaterialForm({ ...materialForm, isPremium: e.target.checked })} className="w-4 h-4 text-emerald-600 rounded" />
                    <span className="text-sm text-gray-700">Premium content</span>
                  </label>

                  {/* Cover Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Cover Photo (for identification)</label>
                    <div className={`border-2 border-dashed rounded-xl p-4 text-center transition-colors ${coverPreview ? 'border-emerald-400 bg-emerald-50' : 'border-gray-300 hover:border-emerald-400'}`}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setSelectedCoverImage(file);
                            const reader = new FileReader();
                            reader.onloadend = () => setCoverPreview(reader.result as string);
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                        id="cover-upload"
                      />
                      <label htmlFor="cover-upload" className="cursor-pointer block">
                        {coverPreview ? (
                          <div className="relative">
                            <img src={coverPreview} alt="Cover preview" className="max-h-40 mx-auto rounded-lg object-cover" />
                            <p className="text-sm text-emerald-600 font-medium mt-2">{selectedCoverImage?.name}</p>
                            <button
                              type="button"
                              onClick={(ev) => { ev.preventDefault(); ev.stopPropagation(); setSelectedCoverImage(null); setCoverPreview(null); }}
                              className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="py-4">
                            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                              <FileText className="w-6 h-6 text-gray-400" />
                            </div>
                            <p className="text-sm text-gray-600 font-medium">Click to upload cover photo</p>
                            <p className="text-xs text-gray-400 mt-1">JPG, PNG or WebP (recommended: 400x300)</p>
                          </div>
                        )}
                      </label>
                    </div>
                  </div>

                  {/* Main File Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Study Material File *</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center">
                      <input type="file" accept=".pdf,.mp4,.mov,.avi,.doc,.docx" onChange={(e) => e.target.files?.[0] && setSelectedFile(e.target.files[0])} className="hidden" id="file-upload" />
                      <label htmlFor="file-upload" className="cursor-pointer">
                        {selectedFile ? (
                          <div><p className="font-medium">{selectedFile.name}</p><p className="text-sm text-gray-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p></div>
                        ) : (
                          <div><Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" /><p className="text-sm text-gray-500">Click to upload PDF, Video or Document</p></div>
                        )}
                      </label>
                    </div>
                  </div>

                  <button type="submit" className="w-full py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700">Upload Material</button>
                </form>
              )}

              {modalType === 'quiz' && (
                <form onSubmit={handleAddQuiz} className="space-y-4">
                  <input type="text" placeholder="Quiz Title *" required value={quizForm.title} onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <textarea placeholder="Description" value={quizForm.description} onChange={(e) => setQuizForm({ ...quizForm, description: e.target.value })} className="w-full px-4 py-3 border rounded-xl" rows={2} />
                  <div className="grid grid-cols-2 gap-4">
                    <select value={quizForm.subject} onChange={(e) => setQuizForm({ ...quizForm, subject: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option>Physics</option><option>Chemistry</option><option>Mathematics</option><option>Biology</option><option>English</option><option>General Knowledge</option>
                    </select>
                    <select value={quizForm.difficulty} onChange={(e) => setQuizForm({ ...quizForm, difficulty: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option>Easy</option><option>Medium</option><option>Hard</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Duration (minutes) *" required value={quizForm.duration} onChange={(e) => setQuizForm({ ...quizForm, duration: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                    <input type="number" placeholder="Total Marks *" required value={quizForm.totalMarks} onChange={(e) => setQuizForm({ ...quizForm, totalMarks: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  </div>
                  {renderQuestionEditor(questions, setQuestions, 'new-questions')}
                  <button type="submit" className="w-full py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700">
                    {editingId ? 'Update' : 'Create'} Quiz
                  </button>
                </form>
              )}

              {modalType === 'live-class' && (
                <form onSubmit={handleAddLiveClass} className="space-y-4">
                  <input type="text" placeholder="Class Title *" required value={liveClassForm.title} onChange={(e) => setLiveClassForm({ ...liveClassForm, title: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <textarea placeholder="Description" value={liveClassForm.description} onChange={(e) => setLiveClassForm({ ...liveClassForm, description: e.target.value })} className="w-full px-4 py-3 border rounded-xl" rows={2} />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Instructor *" required value={liveClassForm.instructor} onChange={(e) => setLiveClassForm({ ...liveClassForm, instructor: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                    <select value={liveClassForm.subject} onChange={(e) => setLiveClassForm({ ...liveClassForm, subject: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option>Physics</option><option>Chemistry</option><option>Mathematics</option><option>Biology</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <select value={liveClassForm.level} onChange={(e) => setLiveClassForm({ ...liveClassForm, level: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option>JEE</option><option>NEET</option><option>Board</option><option>Other</option>
                    </select>
                    <input type="number" placeholder="Duration (minutes)" value={liveClassForm.duration} onChange={(e) => setLiveClassForm({ ...liveClassForm, duration: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  </div>
                  <input type="text" placeholder="YouTube URL *" required value={liveClassForm.youtubeUrl} onChange={(e) => setLiveClassForm({ ...liveClassForm, youtubeUrl: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <input type="datetime-local" required value={liveClassForm.scheduledTime} onChange={(e) => setLiveClassForm({ ...liveClassForm, scheduledTime: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <input type="text" placeholder="Thumbnail URL" value={liveClassForm.thumbnail} onChange={(e) => setLiveClassForm({ ...liveClassForm, thumbnail: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <button type="submit" className="w-full py-3 bg-red-600 text-white rounded-xl hover:bg-red-700">
                    {editingId ? 'Update' : 'Schedule'} Live Class
                  </button>
                </form>
              )}

              {modalType === 'test-series' && (
                <form onSubmit={handleAddTestSeries} className="space-y-4">
                  <input type="text" placeholder="Test Title *" required value={testSeriesForm.title} onChange={(e) => setTestSeriesForm({ ...testSeriesForm, title: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <textarea placeholder="Description" value={testSeriesForm.description} onChange={(e) => setTestSeriesForm({ ...testSeriesForm, description: e.target.value })} className="w-full px-4 py-3 border rounded-xl" rows={2} />
                  <div className="grid grid-cols-2 gap-4">
                    <select value={testSeriesForm.exam} onChange={(e) => setTestSeriesForm({ ...testSeriesForm, exam: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option>JEE</option><option>NEET</option><option>MHT-CET</option>
                    </select>
                    <input type="text" placeholder="Subject (optional)" value={testSeriesForm.subject} onChange={(e) => setTestSeriesForm({ ...testSeriesForm, subject: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <input type="number" placeholder="Duration (mins) *" required value={testSeriesForm.duration} onChange={(e) => setTestSeriesForm({ ...testSeriesForm, duration: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                    <input type="number" placeholder="Total Marks *" required value={testSeriesForm.totalMarks} onChange={(e) => setTestSeriesForm({ ...testSeriesForm, totalMarks: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                    <select value={testSeriesForm.difficulty} onChange={(e) => setTestSeriesForm({ ...testSeriesForm, difficulty: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option>Easy</option><option>Medium</option><option>Hard</option>
                    </select>
                  </div>
                  {renderQuestionEditor(testSeriesQuestions, setTestSeriesQuestions, 'test-questions')}
                  <button type="submit" className="w-full py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700">
                    {editingId ? 'Update' : 'Create'} Test Series
                  </button>
                </form>
              )}

              {modalType === 'dpp' && (
                <form onSubmit={handleAddDPP} className="space-y-4">
                  <input type="text" placeholder="DPP Title (optional)" value={dppForm.title} onChange={(e) => setDppForm({ ...dppForm, title: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <div className="grid grid-cols-2 gap-4">
                    <select value={dppForm.subject} onChange={(e) => setDppForm({ ...dppForm, subject: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option>Physics</option><option>Chemistry</option><option>Mathematics</option><option>Biology</option>
                    </select>
                    <select value={dppForm.level} onChange={(e) => setDppForm({ ...dppForm, level: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option>JEE</option><option>NEET</option><option>Board</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="date" required value={dppForm.date} onChange={(e) => setDppForm({ ...dppForm, date: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                    <select value={dppForm.difficulty} onChange={(e) => setDppForm({ ...dppForm, difficulty: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option>Easy</option><option>Medium</option><option>Hard</option>
                    </select>
                  </div>
                  <input type="text" placeholder="Solution Video URL (optional)" value={dppForm.solutionVideoUrl} onChange={(e) => setDppForm({ ...dppForm, solutionVideoUrl: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  {renderQuestionEditor(dppQuestions, setDppQuestions, 'dpp-questions')}
                  <button type="submit" className="w-full py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700">
                    {editingId ? 'Update' : 'Create'} DPP
                  </button>
                </form>
              )}

              {modalType === 'article' && (
                <form onSubmit={handleAddArticle} className="space-y-4">
                  <input type="text" placeholder="Article Title *" required value={articleForm.title} onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <textarea placeholder="Excerpt / Summary *" required value={articleForm.excerpt} onChange={(e) => setArticleForm({ ...articleForm, excerpt: e.target.value })} className="w-full px-4 py-3 border rounded-xl" rows={2} />
                  <textarea placeholder="Content (HTML supported) *" required value={articleForm.content} onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })} className="w-full px-4 py-3 border rounded-xl font-mono text-sm" rows={8} />
                  <div className="grid grid-cols-2 gap-4">
                    <select value={articleForm.category} onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })} className="w-full px-4 py-3 border rounded-xl">
                      <option>JEE Preparation</option><option>NEET Preparation</option><option>Study Tips</option><option>Career Guidance</option><option>News & Updates</option><option>Success Stories</option>
                    </select>
                    <input type="number" placeholder="Read Time (mins)" value={articleForm.readTime} onChange={(e) => setArticleForm({ ...articleForm, readTime: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  </div>
                  <input type="text" placeholder="Tags (comma-separated)" value={articleForm.tags} onChange={(e) => setArticleForm({ ...articleForm, tags: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <input type="text" placeholder="Featured Image URL" value={articleForm.featuredImage} onChange={(e) => setArticleForm({ ...articleForm, featuredImage: e.target.value })} className="w-full px-4 py-3 border rounded-xl" />
                  <button type="submit" className="w-full py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700">
                    {editingId ? 'Update' : 'Publish'} Article
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}

        {/* Teacher Add/Edit Modal */}
        {showTeacherModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-2xl p-6 max-w-md w-full">
              <div className="flex justify-between mb-6">
                <h2 className="text-xl font-bold">{editingTeacherId ? 'Edit Teacher' : 'Add Teacher'}</h2>
                <button onClick={() => { setShowTeacherModal(false); setEditingTeacherId(null); }}><X className="w-6 h-6" /></button>
              </div>
              <form onSubmit={handleAddTeacher} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input 
                    type="text" 
                    placeholder="Teacher's full name" 
                    required 
                    value={teacherForm.name} 
                    onChange={(e) => setTeacherForm({ ...teacherForm, name: e.target.value })} 
                    className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input 
                    type="email" 
                    placeholder="teacher@example.com" 
                    required 
                    value={teacherForm.email} 
                    onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })} 
                    className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500" 
                  />
                </div>
                {!editingTeacherId && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                    <div className="relative">
                      <input 
                        type={showPassword ? 'text' : 'password'} 
                        placeholder="Minimum 6 characters" 
                        required 
                        value={teacherForm.password} 
                        onChange={(e) => setTeacherForm({ ...teacherForm, password: e.target.value })} 
                        className="w-full px-4 py-3 border rounded-xl pr-12 focus:ring-2 focus:ring-purple-500 focus:border-purple-500" 
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)} 
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Specialty / Subject</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Mathematics, Physics, Chemistry" 
                    value={teacherForm.specialty} 
                    onChange={(e) => setTeacherForm({ ...teacherForm, specialty: e.target.value })} 
                    className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500" 
                  />
                  <p className="text-xs text-gray-400 mt-1">Enter the subject this teacher will handle</p>
                </div>
                <button type="submit" className="w-full py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors font-medium">
                  {editingTeacherId ? 'Update Teacher' : 'Create Teacher'}
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Teacher Password Change Modal */}
        {showTeacherPasswordModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-2xl p-6 max-w-md w-full">
              <div className="flex justify-between mb-6">
                <h2 className="text-xl font-bold">Change Teacher Password</h2>
                <button onClick={() => { setShowTeacherPasswordModal(false); setEditingTeacherId(null); }}><X className="w-6 h-6" /></button>
              </div>
              <form onSubmit={handleChangeTeacherPassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">New Password *</label>
                  <div className="relative">
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      placeholder="Minimum 6 characters" 
                      required 
                      value={teacherPasswordForm.newPassword} 
                      onChange={(e) => setTeacherPasswordForm({ ...teacherPasswordForm, newPassword: e.target.value })} 
                      className="w-full px-4 py-3 border rounded-xl pr-12 focus:ring-2 focus:ring-orange-500 focus:border-orange-500" 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)} 
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password *</label>
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    placeholder="Re-enter new password" 
                    required 
                    value={teacherPasswordForm.confirmPassword} 
                    onChange={(e) => setTeacherPasswordForm({ ...teacherPasswordForm, confirmPassword: e.target.value })} 
                    className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500" 
                  />
                </div>
                <button type="submit" className="w-full py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-colors font-medium">
                  Update Password
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Admin Password Change Modal */}
        {showAdminPasswordModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-2xl p-6 max-w-md w-full">
              <div className="flex justify-between mb-6">
                <h2 className="text-xl font-bold">Change Your Password</h2>
                <button onClick={() => setShowAdminPasswordModal(false)}><X className="w-6 h-6" /></button>
              </div>
              <form onSubmit={handleChangeAdminPassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current Password *</label>
                  <div className="relative">
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      placeholder="Enter your current password" 
                      required 
                      value={adminPasswordForm.currentPassword} 
                      onChange={(e) => setAdminPasswordForm({ ...adminPasswordForm, currentPassword: e.target.value })} 
                      className="w-full px-4 py-3 border rounded-xl pr-12 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)} 
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">New Password *</label>
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    placeholder="Minimum 6 characters" 
                    required 
                    value={adminPasswordForm.newPassword} 
                    onChange={(e) => setAdminPasswordForm({ ...adminPasswordForm, newPassword: e.target.value })} 
                    className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password *</label>
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    placeholder="Re-enter new password" 
                    required 
                    value={adminPasswordForm.confirmPassword} 
                    onChange={(e) => setAdminPasswordForm({ ...adminPasswordForm, confirmPassword: e.target.value })} 
                    className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" 
                  />
                </div>
                <button type="submit" className="w-full py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium">
                  Change Password
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
