import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Users,
  BarChart3,
  FileText,
  Upload as UploadIcon,
  LogOut,
  Edit3,
  Trash2,
  Plus,
  Eye,
  Download,
  X,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  Save,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface QuestionForm {
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  marks: number;
}

const tabs = [
  { id: 'courses', label: 'My Courses', icon: Briefcase },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'quizzes', label: 'Quizzes', icon: FileText },
  { id: 'materials', label: 'Materials', icon: UploadIcon },
];

export default function TeacherDashboard() {
  const [activeTab, setActiveTab] = useState('courses');
  const [searchTerm, setSearchTerm] = useState('');
  const [courseSearch, setCourseSearch] = useState('');
  const [quizSearch, setQuizSearch] = useState('');
  const { user, token, logout } = useApp();
  const navigate = useNavigate();

  // Data State
  const [courses, setCourses] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});

  // Loading
  const [loading, setLoading] = useState(false);

  // Course Management State
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any>(null);
  const [courseFormData, setCourseFormData] = useState({
    title: '', description: '', price: '', instructor: user?.name || '',
    category: '', level: 'Beginner', duration: '', image: '',
  });

  // Quiz Management State
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [quizFormData, setQuizFormData] = useState({
    title: '', subject: '', duration: '', totalMarks: '', difficulty: 'Easy',
  });
  // Quiz question editor
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuestionForm[]>([]);
  const [savingQuestions, setSavingQuestions] = useState(false);

  // Material Management State
  const [showMaterialForm, setShowMaterialForm] = useState(false);
  const [materialFormData, setMaterialFormData] = useState({
    title: '', description: '', subject: '', class: '', type: 'PDF', isPremium: false,
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Student Details Modal
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  // UI State
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteConfirmType, setDeleteConfirmType] = useState<'course' | 'quiz' | 'material' | null>(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

  const authHeaders = () => ({
    Authorization: `Bearer ${token}`,
  });

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // ========== DATA FETCHING ==========
  useEffect(() => {
    fetchStats();
    if (activeTab === 'courses') fetchCourses();
    if (activeTab === 'students') fetchStudents();
    if (activeTab === 'quizzes') fetchQuizzes();
    if (activeTab === 'materials') fetchMaterials();
    if (activeTab === 'analytics') { fetchStudents(); fetchMaterials(); fetchStats(); }
  }, [activeTab]);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL}/api/stats`);
      if (res.ok) setStats(await res.json());
    } catch { /* ignore */ }
  };

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/courses`, { headers: authHeaders() });
      if (res.ok) setCourses(await res.json());
    } catch { /* ignore */ }
    setLoading(false);
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/users`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setStudents(data.filter((u: any) => u.role === 'student'));
      }
    } catch { /* ignore */ }
    setLoading(false);
  };

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      // Fetch teacher's own quizzes
      const res = await fetch(`${API_URL}/api/quizzes/my`, { headers: authHeaders() });
      if (res.ok) setQuizzes(await res.json());
    } catch { /* ignore */ }
    setLoading(false);
  };

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/materials`, { headers: authHeaders() });
      if (res.ok) setMaterials(await res.json());
    } catch { /* ignore */ }
    setLoading(false);
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  // ========== COURSE HANDLERS ==========
  const handleCourseFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setCourseFormData({ ...courseFormData, [e.target.name]: e.target.value });
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/courses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(courseFormData),
      });
      if (res.ok) {
        showNotification('success', 'Course created successfully!');
        setShowCourseForm(false);
        setCourseFormData({ title: '', description: '', price: '', instructor: user?.name || '', category: '', level: 'Beginner', duration: '', image: '' });
        fetchCourses();
      } else { showNotification('error', 'Failed to create course'); }
    } catch { showNotification('error', 'Server error. Try again.'); }
  };

  const handleEditCourse = (course: any) => {
    setEditingCourse(course);
    setCourseFormData({
      title: course.title, description: course.description || '', price: course.price,
      instructor: course.instructor, category: course.category || '', level: course.level,
      duration: course.duration || '', image: course.image || '',
    });
    setShowCourseForm(true);
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    try {
      const res = await fetch(`${API_URL}/api/courses/${editingCourse._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(courseFormData),
      });
      if (res.ok) {
        showNotification('success', 'Course updated successfully!');
        setShowCourseForm(false);
        setEditingCourse(null);
        fetchCourses();
      } else { showNotification('error', 'Failed to update course'); }
    } catch { showNotification('error', 'Server error. Try again.'); }
  };

  const handleDeleteCourse = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/api/courses/${id}`, { method: 'DELETE', headers: authHeaders() });
      if (res.ok) { fetchCourses(); showNotification('success', 'Course deleted!'); }
      else { showNotification('error', 'Failed to delete course'); }
    } catch { showNotification('error', 'Server error. Try again.'); }
    setDeleteConfirmId(null);
  };

  // ========== QUIZ HANDLERS ==========
  const handleQuizFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setQuizFormData({ ...quizFormData, [e.target.name]: e.target.value });
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const body = {
        ...quizFormData,
        duration: Number(quizFormData.duration),
        totalMarks: Number(quizFormData.totalMarks),
        questions: quizQuestions.map(q => ({
          text: q.text, options: q.options, correctAnswer: q.correctAnswer,
          explanation: q.explanation, marks: q.marks || 1,
        })),
      };
      const res = await fetch(`${API_URL}/api/quizzes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        showNotification('success', 'Quiz created successfully!');
        setShowQuizForm(false);
        setQuizFormData({ title: '', subject: '', duration: '', totalMarks: '', difficulty: 'Easy' });
        setQuizQuestions([]);
        fetchQuizzes();
      } else { showNotification('error', 'Failed to create quiz'); }
    } catch { showNotification('error', 'Server error. Try again.'); }
  };

  const handleDeleteQuiz = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/api/quizzes/${id}`, { method: 'DELETE', headers: authHeaders() });
      if (res.ok) { fetchQuizzes(); showNotification('success', 'Quiz deleted!'); }
      else { showNotification('error', 'Failed to delete quiz'); }
    } catch { showNotification('error', 'Server error. Try again.'); }
    setDeleteConfirmId(null);
  };

  // Quiz question editor
  const openQuestionEditor = async (quizId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/quizzes/${quizId}/admin`, { headers: authHeaders() });
      if (res.ok) {
        const quiz = await res.json();
        setQuizQuestions(
          (quiz.questions || []).map((q: any) => ({
            text: q.text || '', options: q.options || ['', '', '', ''],
            correctAnswer: q.correctAnswer ?? 0, explanation: q.explanation || '', marks: q.marks || 1,
          }))
        );
        setEditingQuizId(quizId);
      }
    } catch { showNotification('error', 'Failed to load quiz questions'); }
  };

  const saveQuizQuestions = async () => {
    if (!editingQuizId) return;
    setSavingQuestions(true);
    try {
      const res = await fetch(`${API_URL}/api/quizzes/${editingQuizId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ questions: quizQuestions }),
      });
      if (res.ok) {
        showNotification('success', 'Questions saved successfully!');
        setEditingQuizId(null);
        setQuizQuestions([]);
        fetchQuizzes();
      } else { showNotification('error', 'Failed to save questions'); }
    } catch { showNotification('error', 'Server error. Try again.'); }
    setSavingQuestions(false);
  };

  const addQuestion = (list: QuestionForm[], setter: (q: QuestionForm[]) => void) => {
    setter([...list, { text: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '', marks: 1 }]);
  };

  const removeQuestion = (list: QuestionForm[], setter: (q: QuestionForm[]) => void, index: number) => {
    setter(list.filter((_, i) => i !== index));
  };

  const updateQuestion = (list: QuestionForm[], setter: (q: QuestionForm[]) => void, index: number, field: string, value: any) => {
    const updated = [...list];
    (updated[index] as any)[field] = value;
    setter(updated);
  };

  const updateOption = (list: QuestionForm[], setter: (q: QuestionForm[]) => void, qi: number, oi: number, value: string) => {
    const updated = [...list];
    updated[qi].options[oi] = value;
    setter(updated);
  };

  // ========== MATERIAL HANDLERS ==========
  const handleMaterialFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    setMaterialFormData({ ...materialFormData, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value });
  };

  const handleUploadMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) { showNotification('error', 'Please select a file'); return; }
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', materialFormData.title);
      formData.append('description', materialFormData.description);
      formData.append('subject', materialFormData.subject);
      formData.append('class', materialFormData.class);
      formData.append('type', materialFormData.type);
      formData.append('isPremium', materialFormData.isPremium.toString());

      const res = await fetch(`${API_URL}/api/materials`, {
        method: 'POST',
        headers: authHeaders(),
        body: formData,
      });
      if (res.ok) {
        showNotification('success', 'Material uploaded successfully!');
        setShowMaterialForm(false);
        setMaterialFormData({ title: '', description: '', subject: '', class: '', type: 'PDF', isPremium: false });
        setSelectedFile(null);
        fetchMaterials();
      } else { showNotification('error', 'Failed to upload material'); }
    } catch { showNotification('error', 'Server error. Try again.'); }
  };

  const handleDeleteMaterial = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/api/materials/${id}`, { method: 'DELETE', headers: authHeaders() });
      if (res.ok) { fetchMaterials(); showNotification('success', 'Material deleted!'); }
      else { showNotification('error', 'Failed to delete material'); }
    } catch { showNotification('error', 'Server error. Try again.'); }
    setDeleteConfirmId(null);
  };

  // ========== FILTERS ==========
  const filteredStudents = students.filter(s =>
    (s.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCourses = courses.filter(c =>
    (c.title || '').toLowerCase().includes(courseSearch.toLowerCase())
  );

  const filteredQuizzes = quizzes.filter(q =>
    (q.title || '').toLowerCase().includes(quizSearch.toLowerCase()) ||
    (q.subject || '').toLowerCase().includes(quizSearch.toLowerCase())
  );

  // ========== QUESTION EDITOR COMPONENT ==========
  const renderQuestionEditor = (list: QuestionForm[], setter: (q: QuestionForm[]) => void, label: string) => (
    <div className="mt-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-700">{label} ({list.length})</h3>
        <button type="button" onClick={() => addQuestion(list, setter)} className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1">
          <Plus className="w-4 h-4" /> Add Question
        </button>
      </div>
      {list.length === 0 && (
        <div className="text-center py-8 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
          <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-500">No questions added yet. Click "Add Question" to start.</p>
        </div>
      )}
      {list.map((q, qi) => (
        <div key={qi} className="bg-gray-50 rounded-xl p-4 border">
          <div className="flex items-start justify-between mb-2">
            <span className="text-sm font-semibold text-purple-600">Q{qi + 1}</span>
            <button type="button" onClick={() => removeQuestion(list, setter, qi)} className="text-red-400 hover:text-red-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <input type="text" placeholder="Question text" value={q.text}
            onChange={(e) => updateQuestion(list, setter, qi, 'text', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg mb-2 text-sm" />
          <div className="grid grid-cols-2 gap-2 mb-2">
            {q.options.map((opt, oi) => (
              <div key={oi} className="flex items-center gap-2">
                <input type="radio" name={`correct-${label}-${qi}`}
                  checked={q.correctAnswer === oi}
                  onChange={() => updateQuestion(list, setter, qi, 'correctAnswer', oi)}
                  className="text-purple-600" />
                <input type="text" placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                  value={opt}
                  onChange={(e) => updateOption(list, setter, qi, oi, e.target.value)}
                  className="flex-1 px-3 py-1.5 border rounded-lg text-sm" />
              </div>
            ))}
          </div>
          <input type="text" placeholder="Explanation (optional)" value={q.explanation}
            onChange={(e) => updateQuestion(list, setter, qi, 'explanation', e.target.value)}
            className="w-full px-3 py-1.5 border rounded-lg text-sm mb-1" />
          <input type="number" placeholder="Marks" value={q.marks} min={1}
            onChange={(e) => updateQuestion(list, setter, qi, 'marks', Number(e.target.value))}
            className="w-20 px-3 py-1.5 border rounded-lg text-sm" />
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className={`fixed top-6 left-1/2 z-[100] px-6 py-3 rounded-xl shadow-lg text-white font-medium flex items-center gap-2 ${
              notification.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
            }`}
          >
            {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40 border-b border-gray-200">
        <div className="flex items-center justify-between px-4 md:px-6 py-3">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Grow Educators" className="w-9 h-9 rounded-lg object-contain" />
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-gray-900 leading-tight">Grow Educators</h1>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center px-1.5 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-semibold rounded-md uppercase tracking-wide">
                  Teacher
                </span>
                {(user as any)?.specialty && (
                  <span className="text-[10px] text-gray-400">{(user as any).specialty}</span>
                )}
              </div>
            </div>
            <div className="hidden md:flex items-center gap-1.5 ml-4 pl-4 border-l border-gray-200">
              <BookOpen className="w-3.5 h-3.5 text-gray-400" />
              <ChevronRight className="w-3 h-3 text-gray-300" />
              <span className="text-sm font-medium text-purple-600 capitalize">
                {tabs.find(t => t.id === activeTab)?.label || 'Dashboard'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200">
              <ExternalLink className="w-3.5 h-3.5" /> <span className="hidden lg:inline">Visit Site</span>
            </button>
            <div className="h-6 w-px bg-gray-200 hidden sm:block" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm">
                {(user?.name || 'T').charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block text-right">
                <p className="text-sm font-semibold text-gray-800 leading-tight">{user?.name || 'Teacher'}</p>
                <p className="text-[10px] text-gray-400">{user?.email}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-sm min-h-screen sticky top-[57px] hidden md:block">
          <nav className="p-4 space-y-1">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-left transition-all ${
                  activeTab === tab.id ? 'bg-purple-50 text-purple-600' : 'text-gray-600 hover:bg-gray-50'
                }`}>
                <tab.icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
          {/* Quick Stats */}
          <div className="mx-4 mt-2 p-4 bg-purple-50 rounded-xl">
            <h3 className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-3">Quick Stats</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-600">Courses</span><span className="font-bold text-purple-600">{courses.length}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">Students</span><span className="font-bold text-indigo-600">{students.length}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">Quizzes</span><span className="font-bold text-blue-600">{quizzes.length}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">Materials</span><span className="font-bold text-purple-600">{materials.length}</span></div>
            </div>
          </div>
        </aside>

        {/* Mobile bottom tabs */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-40 flex">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 text-center text-xs ${
                activeTab === tab.id ? 'text-purple-600 border-t-2 border-purple-600' : 'text-gray-500'
              }`}>
              <tab.icon className="w-4 h-4 mx-auto mb-1" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <main className="flex-1 p-6 pb-20 md:pb-6">
          {loading && (
            <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
              <div className="bg-white p-4 rounded-xl flex items-center space-x-3">
                <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
                <span>Loading...</span>
              </div>
            </div>
          )}

          {/* ===== COURSES ===== */}
          {activeTab === 'courses' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">My Courses ({courses.length})</h2>
                <div className="flex items-center gap-3">
                  <input type="text" placeholder="Search courses..." value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
                  <button onClick={() => { setEditingCourse(null); setCourseFormData({ title: '', description: '', price: '', instructor: user?.name || '', category: '', level: 'Beginner', duration: '', image: '' }); setShowCourseForm(true); }}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg flex items-center gap-2 hover:bg-purple-700 text-sm">
                    <Plus className="w-4 h-4" /> Create Course
                  </button>
                </div>
              </div>

              {filteredCourses.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">No courses yet</p>
                  <p className="text-gray-400 text-sm mt-1">Create your first course to get started</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {filteredCourses.map((course) => (
                    <div key={course._id || course.id} className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-800">{course.title}</h3>
                          <p className="text-sm text-gray-500 mt-0.5">{course.instructor} | {course.duration}</p>
                        </div>
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">{course.level}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{course.students || 0} students</span>
                        <span className="font-semibold text-purple-600">₹{course.price}</span>
                      </div>
                      {deleteConfirmId === (course._id || course.id) && deleteConfirmType === 'course' ? (
                        <div className="flex gap-2">
                          <button onClick={() => handleDeleteCourse(course._id)} className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm">Confirm Delete</button>
                          <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm">Cancel</button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button onClick={() => handleEditCourse(course)} className="flex-1 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm flex items-center justify-center gap-1 hover:bg-blue-100">
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button onClick={() => { setDeleteConfirmId(course._id || course.id); setDeleteConfirmType('course'); }}
                            className="flex-1 py-2 bg-red-50 text-red-600 rounded-lg text-sm flex items-center justify-center gap-1 hover:bg-red-100">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* ===== STUDENTS ===== */}
          {activeTab === 'students' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Students ({students.length})</h2>
                <input type="text" placeholder="Search students..." value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
              </div>

              {filteredStudents.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">No students found</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Name</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Email</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Enrolled Courses</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Joined</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {filteredStudents.map((student) => (
                        <tr key={student._id || student.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold text-sm">
                                {(student.name || 'S').charAt(0).toUpperCase()}
                              </div>
                              <span className="font-medium text-sm">{student.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">{student.email}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">{student.enrolledCourses?.length || 0}</td>
                          <td className="px-4 py-3 text-sm text-gray-400">{new Date(student.createdAt).toLocaleDateString()}</td>
                          <td className="px-4 py-3">
                            <button onClick={() => setSelectedStudent(student)}
                              className="text-purple-600 hover:text-purple-800 text-sm font-medium flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5" /> View Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {/* ===== ANALYTICS ===== */}
          {activeTab === 'analytics' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900">Analytics & Reports</h2>
              <div className="grid md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Students', value: stats.users || students.length, color: 'bg-purple-500' },
                  { label: 'Total Courses', value: stats.courses || courses.length, color: 'bg-indigo-500' },
                  { label: 'Total Quizzes', value: stats.quizzes || quizzes.length, color: 'bg-blue-500' },
                  { label: 'Total Materials', value: stats.materials || materials.length, color: 'bg-teal-500' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white rounded-2xl p-5 shadow-sm">
                    <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center mb-3`}>
                      <span className="text-white text-lg font-bold">{stat.value}</span>
                    </div>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Student Performance */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="font-semibold text-gray-800 mb-4">Student Overview</h3>
                {students.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">No student data available</p>
                ) : (
                  <div className="space-y-3">
                    {students.slice(0, 10).map((student) => (
                      <div key={student._id || student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold text-xs">
                            {(student.name || 'S').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-medium text-sm text-gray-800">{student.name}</span>
                            <p className="text-xs text-gray-400">{student.email}</p>
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">{student.enrolledCourses?.length || 0} courses</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ===== QUIZZES ===== */}
          {activeTab === 'quizzes' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Quizzes ({quizzes.length})</h2>
                <div className="flex items-center gap-3">
                  <input type="text" placeholder="Search quizzes..." value={quizSearch}
                    onChange={(e) => setQuizSearch(e.target.value)}
                    className="px-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500" />
                  <button onClick={() => { setShowQuizForm(true); setQuizQuestions([]); }}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg flex items-center gap-2 hover:bg-purple-700 text-sm">
                    <Plus className="w-4 h-4" /> Create Quiz
                  </button>
                </div>
              </div>

              {/* Quiz Question Editor */}
              {editingQuizId && (
                <div className="bg-white rounded-2xl shadow-sm p-6 border-2 border-purple-200">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-800">Edit Questions</h3>
                    <div className="flex items-center gap-2">
                      <button onClick={saveQuizQuestions} disabled={savingQuestions}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm flex items-center gap-2 hover:bg-purple-700 disabled:opacity-50">
                        <Save className="w-4 h-4" /> {savingQuestions ? 'Saving...' : 'Save Questions'}
                      </button>
                      <button onClick={() => { setEditingQuizId(null); setQuizQuestions([]); }}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-300">
                        Cancel
                      </button>
                    </div>
                  </div>
                  {renderQuestionEditor(quizQuestions, setQuizQuestions, 'Questions')}
                </div>
              )}

              {/* Quizzes List */}
              {filteredQuizzes.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">No quizzes yet</p>
                  <p className="text-gray-400 text-sm mt-1">Create your first quiz to get started</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredQuizzes.map((quiz) => (
                    <div key={quiz._id || quiz.id} className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold text-gray-800">{quiz.title}</h4>
                          <p className="text-sm text-gray-500 mt-0.5">{quiz.subject}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          quiz.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                          quiz.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                        }`}>{quiz.difficulty}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                        <span>{quiz.duration} mins</span>
                        <span>{quiz.totalMarks} marks</span>
                        <span>{quiz.questions?.length || 0} questions</span>
                        <span>{new Date(quiz.createdAt).toLocaleDateString()}</span>
                      </div>
                      {deleteConfirmId === (quiz._id || quiz.id) && deleteConfirmType === 'quiz' ? (
                        <div className="flex gap-2">
                          <button onClick={() => handleDeleteQuiz(quiz._id || quiz.id)} className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm">Confirm Delete</button>
                          <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm">Cancel</button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button onClick={() => openQuestionEditor(quiz._id || quiz.id)}
                            className="flex-1 py-2 bg-purple-50 text-purple-600 rounded-lg text-sm flex items-center justify-center gap-1 hover:bg-purple-100">
                            <Edit3 className="w-3.5 h-3.5" /> Edit Questions
                          </button>
                          <button onClick={() => { setDeleteConfirmId(quiz._id || quiz.id); setDeleteConfirmType('quiz'); }}
                            className="flex-1 py-2 bg-red-50 text-red-600 rounded-lg text-sm flex items-center justify-center gap-1 hover:bg-red-100">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* ===== MATERIALS ===== */}
          {activeTab === 'materials' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Materials ({materials.length})</h2>
                <button onClick={() => setShowMaterialForm(true)}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg flex items-center gap-2 hover:bg-purple-700 text-sm">
                  <Plus className="w-4 h-4" /> Upload Material
                </button>
              </div>

              {materials.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <UploadIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">No materials uploaded yet</p>
                  <p className="text-gray-400 text-sm mt-1">Upload study materials for your students</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {materials.map((material) => (
                    <div key={material._id || material.id} className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold text-gray-800">{material.title}</h4>
                          <p className="text-sm text-gray-500 mt-0.5">{material.subject} {material.class ? `- ${material.class}` : ''}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          material.type === 'PDF' ? 'bg-red-100 text-red-700' :
                          material.type === 'Video' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                        }`}>{material.type}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                        <span className="flex items-center gap-1"><Download className="w-3.5 h-3.5" /> {material.downloadCount || material.downloads || 0} downloads</span>
                      </div>
                      {deleteConfirmId === (material._id || material.id) && deleteConfirmType === 'material' ? (
                        <div className="flex gap-2">
                          <button onClick={() => handleDeleteMaterial(material._id || material.id)} className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm">Confirm Delete</button>
                          <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm">Cancel</button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          {material.fileUrl && (
                            <a href={`${API_URL}${material.fileUrl}`} target="_blank" rel="noopener noreferrer"
                              className="flex-1 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm flex items-center justify-center gap-1 hover:bg-blue-100">
                              <Download className="w-3.5 h-3.5" /> Download
                            </a>
                          )}
                          <button onClick={() => { setDeleteConfirmId(material._id || material.id); setDeleteConfirmType('material'); }}
                            className="flex-1 py-2 bg-red-50 text-red-600 rounded-lg text-sm flex items-center justify-center gap-1 hover:bg-red-100">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </main>
      </div>

      {/* ===== MODALS ===== */}
      <AnimatePresence>
        {/* Create Quiz Modal */}
        {showQuizForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between mb-6">
                <h2 className="text-xl font-bold">Create Quiz</h2>
                <button onClick={() => { setShowQuizForm(false); setQuizQuestions([]); }}><X className="w-6 h-6" /></button>
              </div>
              <form onSubmit={handleCreateQuiz} className="space-y-4">
                <input type="text" name="title" placeholder="Quiz Title *" required value={quizFormData.title}
                  onChange={handleQuizFormChange} className="w-full px-4 py-3 border rounded-xl" />
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" name="subject" placeholder="Subject" value={quizFormData.subject}
                    onChange={handleQuizFormChange} className="w-full px-4 py-3 border rounded-xl" />
                  <select name="difficulty" value={quizFormData.difficulty} onChange={handleQuizFormChange}
                    className="w-full px-4 py-3 border rounded-xl">
                    <option>Easy</option><option>Medium</option><option>Hard</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input type="number" name="duration" placeholder="Duration (mins) *" required value={quizFormData.duration}
                    onChange={handleQuizFormChange} className="w-full px-4 py-3 border rounded-xl" />
                  <input type="number" name="totalMarks" placeholder="Total Marks *" required value={quizFormData.totalMarks}
                    onChange={handleQuizFormChange} className="w-full px-4 py-3 border rounded-xl" />
                </div>
                {renderQuestionEditor(quizQuestions, setQuizQuestions, 'Quiz Questions')}
                <button type="submit" className="w-full py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 font-medium">
                  Create Quiz
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Upload Material Modal */}
        {showMaterialForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between mb-6">
                <h2 className="text-xl font-bold">Upload Material</h2>
                <button onClick={() => { setShowMaterialForm(false); setSelectedFile(null); }}><X className="w-6 h-6" /></button>
              </div>
              <form onSubmit={handleUploadMaterial} className="space-y-4">
                <input type="text" name="title" placeholder="Material Title *" required value={materialFormData.title}
                  onChange={handleMaterialFormChange} className="w-full px-4 py-3 border rounded-xl" />
                <textarea name="description" placeholder="Description" value={materialFormData.description}
                  onChange={handleMaterialFormChange} rows={2} className="w-full px-4 py-3 border rounded-xl" />
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" name="subject" placeholder="Subject" value={materialFormData.subject}
                    onChange={handleMaterialFormChange} className="w-full px-4 py-3 border rounded-xl" />
                  <input type="text" name="class" placeholder="Class/Grade" value={materialFormData.class}
                    onChange={handleMaterialFormChange} className="w-full px-4 py-3 border rounded-xl" />
                </div>
                <select name="type" value={materialFormData.type} onChange={handleMaterialFormChange}
                  className="w-full px-4 py-3 border rounded-xl">
                  <option>PDF</option><option>Video</option><option>MCQ</option>
                </select>
                <div className="border-2 border-dashed border-purple-300 rounded-xl p-6 text-center hover:border-purple-500 transition-colors cursor-pointer bg-purple-50"
                  onClick={() => fileInputRef.current?.click()}>
                  <UploadIcon className="w-10 h-10 text-purple-500 mx-auto mb-2" />
                  {selectedFile ? (
                    <p className="text-sm font-medium text-purple-700">{selectedFile.name}</p>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-gray-700">Click to upload file</p>
                      <p className="text-xs text-gray-500 mt-1">PDF, Video, or Document</p>
                    </>
                  )}
                  <input ref={fileInputRef} type="file" className="hidden"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
                </div>
                <button type="submit" className="w-full py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 font-medium">
                  Upload Material
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Course Form Modal */}
        {showCourseForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between mb-6">
                <h2 className="text-xl font-bold">{editingCourse ? 'Edit Course' : 'Create Course'}</h2>
                <button onClick={() => { setShowCourseForm(false); setEditingCourse(null); }}><X className="w-6 h-6" /></button>
              </div>
              <form onSubmit={editingCourse ? handleUpdateCourse : handleCreateCourse} className="space-y-4">
                <input type="text" name="title" placeholder="Course Title *" required value={courseFormData.title}
                  onChange={handleCourseFormChange} className="w-full px-4 py-3 border rounded-xl" />
                <textarea name="description" placeholder="Description" value={courseFormData.description}
                  onChange={handleCourseFormChange} rows={3} className="w-full px-4 py-3 border rounded-xl" />
                <div className="grid grid-cols-2 gap-4">
                  <input type="number" name="price" placeholder="Price *" required value={courseFormData.price}
                    onChange={handleCourseFormChange} className="w-full px-4 py-3 border rounded-xl" />
                  <input type="text" name="category" placeholder="Category" value={courseFormData.category}
                    onChange={handleCourseFormChange} className="w-full px-4 py-3 border rounded-xl" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <select name="level" value={courseFormData.level} onChange={handleCourseFormChange}
                    className="w-full px-4 py-3 border rounded-xl">
                    <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                  </select>
                  <input type="text" name="duration" placeholder="Duration (e.g. 40 hours)" value={courseFormData.duration}
                    onChange={handleCourseFormChange} className="w-full px-4 py-3 border rounded-xl" />
                </div>
                <input type="text" name="instructor" placeholder="Instructor" value={courseFormData.instructor}
                  onChange={handleCourseFormChange} className="w-full px-4 py-3 border rounded-xl" />
                <button type="submit" className="w-full py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 font-medium">
                  {editingCourse ? 'Update Course' : 'Create Course'}
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Student Details Modal */}
        {selectedStudent && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full">
              <div className="flex justify-between mb-6">
                <h2 className="text-xl font-bold">Student Details</h2>
                <button onClick={() => setSelectedStudent(null)}><X className="w-6 h-6" /></button>
              </div>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
                  {(selectedStudent.name || 'S').charAt(0).toUpperCase()}
                </div>
                <h3 className="text-lg font-semibold text-gray-800">{selectedStudent.name}</h3>
                <p className="text-sm text-gray-500">{selectedStudent.email}</p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-sm text-gray-500">Role</span>
                  <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">{selectedStudent.role}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-sm text-gray-500">Enrolled Courses</span>
                  <span className="text-sm font-semibold text-gray-800">{selectedStudent.enrolledCourses?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-sm text-gray-500">Joined</span>
                  <span className="text-sm text-gray-800">{new Date(selectedStudent.createdAt).toLocaleDateString()}</span>
                </div>
                {selectedStudent.phone && (
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-500">Phone</span>
                    <span className="text-sm text-gray-800">{selectedStudent.phone}</span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
