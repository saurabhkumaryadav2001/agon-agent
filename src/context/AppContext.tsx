import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'super-admin' | 'admin';
  avatar?: string;
  phone?: string;
  joinedAt: string;
  sellerActivated?: boolean;
}

export interface Course {
  id: string;
  _id?: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  instructor: string;
  rating: number;
  students: number;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  tags: string[];
  syllabus: string[];
  enrolled?: boolean;
  progress?: number;
}

export interface Book {
  id: string;
  _id?: string;
  title: string;
  author: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: {
    front?: string;
    back?: string;
    mrpPage?: string;
    extra?: string[];
  };
  category: string;
  condition?: 'New' | 'Like New' | 'Good' | 'Old';
  standard?: string;
  seller?: string;
  sellerId?: any;
  rating: number;
  inStock?: boolean;
  quantity?: number;
  type: 'buy' | 'sell';
  status?: 'pending' | 'approved' | 'rejected' | 'sold';
  productId?: string;
  mrp?: number;
  description?: string;
  soldCount?: number;
}

export interface StudyMaterial {
  id: string;
  _id?: string;
  title: string;
  description: string;
  subject: string;
  class: string;
  category?: string;
  type: 'PDF' | 'Video' | 'MCQ';
  thumbnail: string;
  fileUrl?: string;
  isPremium: boolean;
  downloads: number;
  board?: string;
  exam?: string;
  medium?: string;
  standard?: string;
  stream?: string;
  resourceType?: string;
}

export interface Quiz {
  id: string;
  _id?: string;
  title: string;
  subject: string;
  description?: string;
  duration: number;
  totalMarks: number;
  questions: Question[];
  participants: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  isPublished?: boolean;
}

export interface Question {
  id?: string;
  _id?: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  marks?: number;
}

export interface ForumReply {
  _id: string;
  content: string;
  author: string;
  authorId?: string;
  createdAt: string;
}

export interface ForumPost {
  id: string;
  _id?: string;
  title: string;
  content: string;
  author: string;
  authorId?: string;
  authorAvatar?: string;
  category: string;
  replies: ForumReply[];
  upvotes: number;
  upvotedBy?: string[];
  createdAt: string;
  isExpertAnswer?: boolean;
  aiResponse?: string;
  aiResponseAt?: string;
  isResolved?: boolean;
}

export interface Order {
  id: string;
  _id?: string;
  items: { title: string; price: number; quantity: number }[];
  total: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: string;
  address?: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  createdAt: string;
}

export interface QuizAttempt {
  quizId: string;
  score: number;
  totalMarks: number;
  percentage: number;
  completedAt: string;
}

export interface CartItem {
  book: Book;
  quantity: number;
}

// ==================== NEW FEATURE INTERFACES ====================

export interface LiveClass {
  id: string;
  _id?: string;
  title: string;
  description?: string;
  instructor: string;
  subject: string;
  level: 'JEE' | 'NEET' | 'Board' | 'Other';
  youtubeUrl: string;
  scheduledTime: string;
  duration: number;
  isLive: boolean;
  viewCount: number;
  thumbnail?: string;
  createdAt: string;
}

export interface TestSeries {
  id: string;
  _id?: string;
  title: string;
  exam: 'JEE' | 'NEET' | 'MHT-CET';
  subject?: string;
  description?: string;
  duration: number;
  totalMarks: number;
  questions: Question[];
  participants: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  isPublished: boolean;
  createdAt: string;
}

export interface TestAttempt {
  id: string;
  _id?: string;
  testId: string;
  score: number;
  totalMarks: number;
  percentage: number;
  rank?: number;
  percentile?: number;
  timeTaken?: number;
  completedAt: string;
}

export interface DPP {
  id: string;
  _id?: string;
  date: string;
  subject: string;
  level: 'JEE' | 'NEET' | 'Board';
  title?: string;
  questions: Question[];
  totalMarks: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  solutionVideoUrl?: string;
  createdAt: string;
}

export interface UserStreak {
  currentStreak: number;
  longestStreak: number;
  lastAttemptDate?: string;
  totalCompleted: number;
}

export interface Article {
  id: string;
  _id?: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  author: string;
  category: string;
  tags: string[];
  featuredImage?: string;
  readTime: number;
  views: number;
  likes: number;
  isPublished: boolean;
  publishedAt?: string;
  createdAt: string;
}

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  adminLogin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  teacherLogin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  cart: CartItem[];
  addToCart: (book: Book) => void;
  removeFromCart: (bookId: string) => void;
  updateCartQuantity: (bookId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  courses: Course[];
  books: Book[];
  materials: StudyMaterial[];
  quizzes: Quiz[];
  forumPosts: ForumPost[];
  orders: Order[];
  quizAttempts: QuizAttempt[];
  enrolledCourses: string[];
  enrollInCourse: (courseId: string) => void;
  fetchCourses: () => Promise<void>;
  fetchBooks: () => Promise<void>;
  fetchMaterials: (filters?: Record<string, string>) => Promise<void>;
  fetchQuizzes: () => Promise<void>;
  fetchForumPosts: (sort?: string) => Promise<void>;
  fetchOrders: () => Promise<void>;
  fetchQuizAttempts: () => Promise<void>;
  // New feature state and fetchers
  liveClasses: LiveClass[];
  testSeries: TestSeries[];
  testAttempts: TestAttempt[];
  todayDPPs: DPP[];
  userStreak: UserStreak | null;
  articles: Article[];
  fetchLiveClasses: () => Promise<void>;
  fetchTestSeries: (exam?: string) => Promise<void>;
  fetchTestAttempts: () => Promise<void>;
  fetchTodayDPPs: () => Promise<void>;
  fetchUserStreak: () => Promise<void>;
  fetchArticles: (category?: string) => Promise<void>;
  apiUrl: string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Normalize MongoDB _id to id
function normalize<T extends { _id?: string; id?: string }>(item: T): T & { id: string } {
  return { ...item, id: item._id || item.id || '' };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('growToken'));
  const [loading, setLoading] = useState(true);
  // Cart starts empty, will load user-specific cart after login
  const [cart, setCart] = useState<CartItem[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [forumPosts, setForumPosts] = useState<ForumPost[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<string[]>([]);

  // New feature state
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [testSeries, setTestSeries] = useState<TestSeries[]>([]);
  const [testAttempts, setTestAttempts] = useState<TestAttempt[]>([]);
  const [todayDPPs, setTodayDPPs] = useState<DPP[]>([]);
  const [userStreak, setUserStreak] = useState<UserStreak | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);

  const authHeaders = useCallback((): Record<string, string> => {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [token]);

  // Restore session on mount
  useEffect(() => {
    async function restoreSession() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUser({ ...data, joinedAt: data.joinedAt || data.createdAt });
        } else {
          localStorage.removeItem('growToken');
          setToken(null);
        }
      } catch {
        const cached = localStorage.getItem('growUser');
        if (cached) setUser(JSON.parse(cached));
      }
      setLoading(false);
    }
    restoreSession();
  }, [token]);

  // Cache user to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('growUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('growUser');
    }
  }, [user]);

  // Fetch data on mount
  useEffect(() => {
    fetchCourses();
    fetchBooks();
    fetchQuizzes();
    fetchForumPosts();
    fetchLiveClasses();
    fetchTestSeries();
    fetchTodayDPPs();
    fetchArticles();
  }, []);

  // Fetch user-specific data when authenticated
  useEffect(() => {
    if (token && user) {
      fetchOrders();
      fetchQuizAttempts();
      fetchEnrollments();
      fetchTestAttempts();
      fetchUserStreak();
    }
  }, [token, user]);

  // --- Auth ---
  const login = async (email: string, password: string) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error };
      setToken(data.token);
      localStorage.setItem('growToken', data.token);
      setUser({ ...data.user, joinedAt: data.user.joinedAt || data.user.createdAt });
      return { success: true };
    } catch {
      return { success: false, error: 'Server unavailable. Please try again.' };
    }
  };

  const adminLogin = async (email: string, password: string) => {
    const result = await login(email, password);
    if (result.success && user && user.role !== 'super-admin' && user.role !== 'admin') {
      logout();
      return { success: false, error: 'Not an admin account' };
    }
    return result;
  };

  const teacherLogin = async (email: string, password: string) => {
    const result = await login(email, password);
    if (result.success && user && user.role !== 'teacher') {
      logout();
      return { success: false, error: 'Not a teacher account' };
    }
    return result;
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error };
      setToken(data.token);
      localStorage.setItem('growToken', data.token);
      setUser({ ...data.user, joinedAt: data.user.joinedAt || data.user.createdAt });
      return { success: true };
    } catch {
      return { success: false, error: 'Server unavailable. Please try again.' };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setCart([]); // Clear cart on logout
    setOrders([]);
    setQuizAttempts([]);
    setEnrolledCourses([]);
    setTestAttempts([]);
    setUserStreak(null);
    localStorage.removeItem('growToken');
    localStorage.removeItem('growUser');
  };

  // --- Data Fetchers ---
  const fetchCourses = async () => {
    try {
      const res = await fetch(`${API_URL}/courses`);
      if (res.ok) {
        const data = await res.json();
        setCourses(data.map(normalize));
      }
    } catch { /* server offline */ }
  };

  const fetchBooks = async () => {
    try {
      const res = await fetch(`${API_URL}/books`);
      if (res.ok) {
        const data = await res.json();
        setBooks(data.map(normalize));
      }
    } catch { /* server offline */ }
  };

  const fetchMaterials = async (filters?: Record<string, string>) => {
    try {
      const params = new URLSearchParams(filters || {});
      const res = await fetch(`${API_URL}/materials?${params}`);
      if (res.ok) {
        const data = await res.json();
        setMaterials(data.map(normalize));
      }
    } catch { /* server offline */ }
  };

  const fetchQuizzes = async () => {
    try {
      const res = await fetch(`${API_URL}/quizzes`);
      if (res.ok) {
        const data = await res.json();
        setQuizzes(data.map(normalize));
      }
    } catch { /* server offline */ }
  };

  const fetchForumPosts = async (sort?: string) => {
    try {
      const url = sort ? `${API_URL}/forum?sort=${sort}` : `${API_URL}/forum`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setForumPosts(data.map(normalize));
      }
    } catch { /* server offline */ }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/orders`, {
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.map(normalize));
      }
    } catch { /* server offline */ }
  };

  const fetchQuizAttempts = async () => {
    try {
      const res = await fetch(`${API_URL}/quiz-attempts`, {
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setQuizAttempts(data);
      }
    } catch { /* server offline */ }
  };

  const fetchEnrollments = async () => {
    try {
      const res = await fetch(`${API_URL}/enrollments`, {
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setEnrolledCourses(data.map((e: { courseId: { _id: string } }) => e.courseId?._id || ''));
      }
    } catch { /* server offline */ }
  };

  // --- New Feature Fetchers ---
  const fetchLiveClasses = async () => {
    try {
      const res = await fetch(`${API_URL}/live-classes`);
      if (res.ok) {
        const data = await res.json();
        setLiveClasses(data.map(normalize));
      }
    } catch { /* server offline */ }
  };

  const fetchTestSeries = async (exam?: string) => {
    try {
      const url = exam ? `${API_URL}/test-series?exam=${exam}` : `${API_URL}/test-series`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setTestSeries(data.map(normalize));
      }
    } catch { /* server offline */ }
  };

  const fetchTestAttempts = async () => {
    try {
      const res = await fetch(`${API_URL}/test-attempts`, {
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setTestAttempts(data.map(normalize));
      }
    } catch { /* server offline */ }
  };

  const fetchTodayDPPs = async () => {
    try {
      const res = await fetch(`${API_URL}/dpp/today`);
      if (res.ok) {
        const data = await res.json();
        setTodayDPPs(data.map(normalize));
      }
    } catch { /* server offline */ }
  };

  const fetchUserStreak = async () => {
    try {
      const res = await fetch(`${API_URL}/dpp/streak`, {
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setUserStreak(data);
      }
    } catch { /* server offline */ }
  };

  const fetchArticles = async (category?: string) => {
    try {
      const url = category ? `${API_URL}/articles?category=${category}` : `${API_URL}/articles`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setArticles(data.map(normalize));
      }
    } catch { /* server offline */ }
  };

  // --- Cart ---
  const addToCart = (book: Book) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.book.id === book.id);
      if (existing) {
        return prev.map((item) =>
          item.book.id === book.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { book, quantity: 1 }];
    });
  };

  const removeFromCart = (bookId: string) => {
    setCart((prev) => prev.filter((item) => item.book.id !== bookId));
  };

  const updateCartQuantity = (bookId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(bookId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.book.id === bookId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
    // Remove user-specific cart from localStorage
    if (user?.id) {
      localStorage.removeItem(`growCart_${user.id}`);
    }
  };

  const cartTotal = cart.reduce((total, item) => total + item.book.price * item.quantity, 0);

  const enrollInCourse = (courseId: string) => {
    setEnrolledCourses((prev) => [...prev, courseId]);
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, enrolled: true, progress: 0 } : c))
    );
  };

  // Load user-specific cart when user logs in
  useEffect(() => {
    if (user?.id) {
      const savedCart = localStorage.getItem(`growCart_${user.id}`);
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
    }
  }, [user?.id]);

  // Save cart to user-specific localStorage key when cart changes
  useEffect(() => {
    if (user?.id) {
      localStorage.setItem(`growCart_${user.id}`, JSON.stringify(cart));
    }
  }, [cart, user?.id]);

  return (
    <AppContext.Provider
      value={{
        user, setUser, token, isAuthenticated: !!user, loading,
        login, adminLogin, teacherLogin, register, logout,
        cart, addToCart, removeFromCart, updateCartQuantity, clearCart, cartTotal,
        courses, books, materials, quizzes, forumPosts, orders, quizAttempts,
        enrolledCourses, enrollInCourse,
        fetchCourses, fetchBooks, fetchMaterials, fetchQuizzes,
        fetchForumPosts, fetchOrders, fetchQuizAttempts,
        // New features
        liveClasses, testSeries, testAttempts, todayDPPs, userStreak, articles,
        fetchLiveClasses, fetchTestSeries, fetchTestAttempts, fetchTodayDPPs, fetchUserStreak, fetchArticles,
        apiUrl: API_URL,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
