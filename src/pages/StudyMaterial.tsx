import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, FileText, Video, Brain, Download, Search,
  ChevronRight, ArrowLeft, Eye, Lock, GraduationCap,
  Layers, FolderOpen, BookMarked, Atom, FlaskConical,
  Calculator, Stethoscope, Globe2, Languages, Landmark,
  Monitor, Beaker, PenTool, Scale, Library,
  ScrollText, Lightbulb, PlayCircle, FileQuestion,
  ClipboardList, StickyNote, X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';

// ==================== DATA CONFIGURATION ====================

interface BoardConfig {
  id: string;
  label: string;
  icon: typeof GraduationCap;
  gradient: string;
  description: string;
  color: string;
}

const BOARDS: BoardConfig[] = [
  { id: 'Competitive Exams', label: 'Competitive Exams', icon: GraduationCap, gradient: 'from-purple-500 to-indigo-600', description: 'JEE, NEET & MHT-CET Preparation', color: 'purple' },
  { id: 'Maharashtra Board', label: 'Maharashtra Board', icon: BookOpen, gradient: 'from-emerald-500 to-teal-600', description: 'SSC & HSC (English, Hindi & Marathi Medium)', color: 'emerald' },
  { id: 'CBSE', label: 'CBSE', icon: Layers, gradient: 'from-blue-500 to-cyan-600', description: 'CBSE Board with NCERT Solutions', color: 'blue' },
  { id: 'ICSE', label: 'ICSE / ISC', icon: FolderOpen, gradient: 'from-orange-500 to-red-500', description: 'ICSE & ISC Board Materials', color: 'orange' },
];

const COMPETITIVE_EXAMS = [
  { id: 'JEE', label: 'IIT-JEE', icon: Atom, gradient: 'from-blue-600 to-indigo-700', subjects: ['Physics', 'Chemistry', 'Mathematics'], description: 'Joint Entrance Examination' },
  { id: 'NEET', label: 'NEET', icon: Stethoscope, gradient: 'from-green-600 to-emerald-700', subjects: ['Physics', 'Chemistry', 'Biology'], description: 'National Eligibility cum Entrance Test' },
  { id: 'MHT-CET', label: 'MHT-CET', icon: FlaskConical, gradient: 'from-orange-600 to-red-600', subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology'], description: 'Maharashtra Common Entrance Test' },
];

const COMPETITIVE_RESOURCE_TYPES = [
  { id: 'PYQ & Solutions', label: 'PYQ & Solutions', icon: FileQuestion, color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
  { id: 'Quick Revision Notes', label: 'Quick Revision Notes', icon: Lightbulb, color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  { id: 'Video Lectures', label: 'Video Lectures', icon: PlayCircle, color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  { id: 'Formula Sheets', label: 'Formula Sheets', icon: ScrollText, color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
];

const MAHARASHTRA_MEDIUMS = [
  { id: 'English', label: 'English Medium', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'Semi-English (Hindi)', label: 'Semi-English (Hindi)', gradient: 'from-amber-500 to-orange-600' },
  { id: 'Semi-Marathi', label: 'Semi-Marathi Medium', gradient: 'from-rose-500 to-pink-600' },
];

const STANDARDS = ['6th', '7th', '8th', '9th', '10th', '11th', '12th'];

const STREAMS = [
  { id: 'Science', label: 'Science', icon: Beaker, gradient: 'from-blue-500 to-cyan-600' },
  { id: 'Commerce', label: 'Commerce', icon: Scale, gradient: 'from-amber-500 to-orange-600' },
  { id: 'Arts', label: 'Arts', icon: PenTool, gradient: 'from-pink-500 to-rose-600' },
];

function getSubjects(standard: string, stream?: string, exam?: string): string[] {
  if (exam) {
    const e = COMPETITIVE_EXAMS.find(x => x.id === exam);
    return e?.subjects || [];
  }
  const std = parseInt(standard);
  if (std >= 6 && std <= 9) {
    return ['Maths', 'Science', 'English', 'Marathi', 'History', 'Geography', 'Hindi'];
  }
  if (std === 10) {
    return ['Maths', 'Science', 'English', 'Marathi', 'History', 'Geography', 'Hindi'];
  }
  if (std === 11 || std === 12) {
    if (stream === 'Science') {
      return ['Maths 1', 'Maths 2', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi', 'Marathi', 'IT', 'CS-1', 'CS-2'];
    }
    if (stream === 'Commerce') {
      return ['Accountancy', 'Economics', 'Business Studies', 'OCM', 'SP', 'English', 'Hindi', 'Marathi'];
    }
    if (stream === 'Arts') {
      return ['Political Science', 'Sociology', 'Psychology', 'Philosophy', 'English', 'Hindi', 'Marathi', 'History', 'Geography'];
    }
    return ['Maths 1', 'Maths 2', 'Physics', 'Chemistry', 'Biology', 'English'];
  }
  return [];
}

function getResourceTypes(standard: string): { id: string; label: string; icon: typeof FileText; color: string }[] {
  const std = parseInt(standard);
  const base = [
    { id: 'Textbook PDF', label: 'Textbook PDF', icon: FileText, color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    { id: 'Textbook Solutions', label: 'Textbook Solutions', icon: ClipboardList, color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  ];
  if (std === 10) {
    return [
      ...base,
      { id: 'PYQ Papers', label: 'PYQ Papers', icon: FileQuestion, color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
      { id: 'Questions for Practice', label: 'Questions for Practice', icon: Brain, color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    ];
  }
  if (std === 12) {
    return [
      ...base,
      { id: 'PYQ Papers', label: 'PYQ Papers', icon: FileQuestion, color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
      { id: 'Questions for Practice', label: 'Questions for Practice', icon: Brain, color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
      { id: 'Personal Notes', label: 'Personal Notes', icon: StickyNote, color: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400' },
    ];
  }
  return base;
}

function getSubjectIcon(subject: string) {
  const map: Record<string, typeof Calculator> = {
    'Maths': Calculator, 'Maths 1': Calculator, 'Maths 2': Calculator, 'Mathematics': Calculator,
    'Physics': Atom, 'Chemistry': FlaskConical, 'Biology': Stethoscope, 'Science': Beaker,
    'English': Languages, 'Hindi': Languages, 'Marathi': Languages,
    'History': Landmark, 'Geography': Globe2, 'Political Science': Landmark,
    'IT': Monitor, 'CS-1': Monitor, 'CS-2': Monitor, 'Computer Science': Monitor,
    'Accountancy': Library, 'Economics': Scale, 'Business Studies': BookMarked,
    'OCM': BookMarked, 'SP': BookMarked, 'Sociology': Globe2, 'Psychology': Brain,
    'Philosophy': Lightbulb,
  };
  return map[subject] || BookOpen;
}

const SUBJECT_COLORS = [
  'from-blue-500 to-cyan-600', 'from-emerald-500 to-teal-600', 'from-purple-500 to-indigo-600',
  'from-orange-500 to-red-500', 'from-pink-500 to-rose-600', 'from-amber-500 to-yellow-600',
  'from-cyan-500 to-blue-600', 'from-teal-500 to-emerald-600', 'from-indigo-500 to-purple-600',
  'from-red-500 to-pink-600', 'from-rose-500 to-orange-500',
];

// ==================== COMPONENT ====================

export default function StudyMaterial() {
  const { materials, fetchMaterials, isAuthenticated, apiUrl } = useApp();
  const { isDark } = useTheme();

  // Navigation state
  const [activeBoard, setActiveBoard] = useState<string | null>(null);
  const [activeExam, setActiveExam] = useState<string | null>(null);
  const [activeMedium, setActiveMedium] = useState<string | null>(null);
  const [activeStandard, setActiveStandard] = useState<string | null>(null);
  const [activeStream, setActiveStream] = useState<string | null>(null);
  const [activeSubject, setActiveSubject] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [downloading, setDownloading] = useState<string | null>(null);

  // Fetch materials when filters change
  useEffect(() => {
    const filters: Record<string, string> = {};
    if (activeBoard) filters.board = activeBoard;
    if (activeExam) filters.exam = activeExam;
    if (activeMedium) filters.medium = activeMedium;
    if (activeStandard) filters.standard = activeStandard;
    if (activeStream) filters.stream = activeStream;
    if (activeSubject) filters.subject = activeSubject;
    fetchMaterials(Object.keys(filters).length > 0 ? filters : undefined);
  }, [activeBoard, activeExam, activeMedium, activeStandard, activeStream, activeSubject]);

  const filteredMaterials = materials.filter((m) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return m.title.toLowerCase().includes(q) || m.subject.toLowerCase().includes(q) || m.description.toLowerCase().includes(q);
  });

  const handleDownload = async (materialId: string) => {
    if (!isAuthenticated) {
      alert('Please login to download materials');
      return;
    }
    setDownloading(materialId);
    try {
      window.open(`${apiUrl}/materials/${materialId}/download`, '_blank');
    } catch {
      alert('Download failed. Try again.');
    }
    setTimeout(() => setDownloading(null), 2000);
  };

  // Determine current navigation level
  const needsStream = activeStandard && (parseInt(activeStandard) >= 11);
  const needsMedium = activeBoard === 'Maharashtra Board' && !activeMedium;
  const needsExam = activeBoard === 'Competitive Exams' && !activeExam;
  const needsStandard = activeBoard && !needsExam && !needsMedium && activeBoard !== 'Competitive Exams' && !activeStandard;
  const needsStreamPick = needsStream && !activeStream && activeBoard !== 'Competitive Exams';
  const needsSubject = activeBoard && !needsExam && !needsMedium && !needsStandard && !needsStreamPick && !activeSubject;

  // For competitive: after picking exam, we need subject
  const competitiveNeedsSubject = activeBoard === 'Competitive Exams' && activeExam && !activeSubject;

  const showMaterials = activeSubject !== null;

  // Breadcrumb
  const breadcrumbs: { label: string; action: () => void }[] = [
    { label: 'All Boards', action: () => resetAll() },
  ];
  if (activeBoard) {
    breadcrumbs.push({ label: activeBoard === 'Competitive Exams' ? 'Competitive' : activeBoard, action: () => resetTo('board') });
  }
  if (activeExam) breadcrumbs.push({ label: activeExam, action: () => resetTo('exam') });
  if (activeMedium) breadcrumbs.push({ label: activeMedium, action: () => resetTo('medium') });
  if (activeStandard) breadcrumbs.push({ label: `${activeStandard} Std`, action: () => resetTo('standard') });
  if (activeStream) breadcrumbs.push({ label: activeStream, action: () => resetTo('stream') });
  if (activeSubject) breadcrumbs.push({ label: activeSubject, action: () => {} });

  function resetAll() {
    setActiveBoard(null); setActiveExam(null); setActiveMedium(null);
    setActiveStandard(null); setActiveStream(null); setActiveSubject(null);
    setSearchQuery('');
  }

  function resetTo(level: string) {
    if (level === 'board') {
      setActiveExam(null); setActiveMedium(null); setActiveStandard(null); setActiveStream(null); setActiveSubject(null);
    } else if (level === 'exam') {
      setActiveSubject(null);
    } else if (level === 'medium') {
      setActiveStandard(null); setActiveStream(null); setActiveSubject(null);
    } else if (level === 'standard') {
      setActiveStream(null); setActiveSubject(null);
    } else if (level === 'stream') {
      setActiveSubject(null);
    }
  }

  function goBack() {
    if (activeSubject) { setActiveSubject(null); return; }
    if (activeStream) { setActiveStream(null); return; }
    if (activeStandard) { setActiveStandard(null); return; }
    if (activeMedium) { setActiveMedium(null); return; }
    if (activeExam) { setActiveExam(null); return; }
    if (activeBoard) { setActiveBoard(null); return; }
  }

  const stats = {
    total: materials.length,
    pdfs: materials.filter(m => m.type === 'PDF').length,
    videos: materials.filter(m => m.type === 'Video').length,
    mcqs: materials.filter(m => m.type === 'MCQ').length,
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'PDF': return <FileText className="w-4 h-4" />;
      case 'Video': return <Video className="w-4 h-4" />;
      case 'MCQ': return <Brain className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'PDF': return 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400';
      case 'Video': return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
      case 'MCQ': return 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  // Group materials by resource type when showing subject materials
  const groupedMaterials: Record<string, typeof materials> = {};
  if (showMaterials) {
    filteredMaterials.forEach(m => {
      const rt = m.resourceType || 'Other';
      if (!groupedMaterials[rt]) groupedMaterials[rt] = [];
      groupedMaterials[rt].push(m);
    });
  }

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gradient-to-br from-slate-50 via-white to-blue-50'}`}>
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white py-10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold mb-3">Study Materials</h1>
              <p className="text-indigo-100 text-lg mb-6">
                Comprehensive study resources for Competitive Exams, Maharashtra Board, CBSE & ICSE.
              </p>
              <div className="relative max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-300" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search materials..."
                  className="w-full pl-12 pr-4 py-3 bg-white/15 backdrop-blur-sm rounded-xl border border-white/20 text-white placeholder-indigo-200 focus:outline-none focus:ring-2 focus:ring-white/30"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-200 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 text-center">
                <FileText className="w-6 h-6 mx-auto mb-1" />
                <p className="text-2xl font-bold">{stats.pdfs}</p>
                <p className="text-xs text-indigo-200">PDFs</p>
              </div>
              <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 text-center">
                <Video className="w-6 h-6 mx-auto mb-1" />
                <p className="text-2xl font-bold">{stats.videos}</p>
                <p className="text-xs text-indigo-200">Videos</p>
              </div>
              <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 text-center">
                <Brain className="w-6 h-6 mx-auto mb-1" />
                <p className="text-2xl font-bold">{stats.mcqs}</p>
                <p className="text-xs text-indigo-200">MCQs</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        {activeBoard && (
          <div className="mb-6 flex items-center gap-2 flex-wrap">
            <button
              onClick={goBack}
              className={`flex items-center gap-1 text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
                isDark ? 'bg-gray-800 text-indigo-400 hover:bg-gray-700' : 'bg-white text-indigo-600 hover:bg-indigo-50 shadow-sm'
              }`}
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            {breadcrumbs.map((bc, i) => (
              <div key={i} className="flex items-center gap-2">
                {i > 0 && <ChevronRight className={`w-4 h-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />}
                <button
                  onClick={bc.action}
                  className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
                    i === breadcrumbs.length - 1
                      ? isDark ? 'bg-indigo-900/30 text-indigo-400' : 'bg-indigo-100 text-indigo-700'
                      : isDark ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {bc.label}
                </button>
              </div>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* ==================== LEVEL 1: BOARD SELECTION ==================== */}
          {!activeBoard && (
            <motion.div key="boards" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>Choose Your Board / Exam</h2>
              <div className="grid md:grid-cols-2 gap-5">
                {BOARDS.map((board) => {
                  const Icon = board.icon;
                  return (
                    <motion.button
                      key={board.id}
                      onClick={() => setActiveBoard(board.id)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`text-left rounded-2xl p-6 transition-all hover:shadow-xl ${
                        isDark ? 'bg-gray-800 hover:bg-gray-750 border border-gray-700' : 'bg-white shadow-lg border border-gray-100'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-16 h-16 bg-gradient-to-br ${board.gradient} rounded-2xl flex items-center justify-center text-white shrink-0`}>
                          <Icon className="w-8 h-8" />
                        </div>
                        <div>
                          <h3 className={`text-xl font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{board.label}</h3>
                          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{board.description}</p>
                        </div>
                        <ChevronRight className={`w-6 h-6 ml-auto shrink-0 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ==================== COMPETITIVE: EXAM SELECTION ==================== */}
          {needsExam && (
            <motion.div key="exams" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>Select Exam</h2>
              <div className="grid md:grid-cols-3 gap-5">
                {COMPETITIVE_EXAMS.map((exam) => {
                  const Icon = exam.icon;
                  return (
                    <motion.button
                      key={exam.id}
                      onClick={() => setActiveExam(exam.id)}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className={`text-center rounded-2xl p-8 transition-all hover:shadow-xl ${
                        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-lg'
                      }`}
                    >
                      <div className={`w-20 h-20 bg-gradient-to-br ${exam.gradient} rounded-2xl flex items-center justify-center text-white mx-auto mb-4`}>
                        <Icon className="w-10 h-10" />
                      </div>
                      <h3 className={`text-xl font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{exam.label}</h3>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{exam.description}</p>
                      <div className="flex flex-wrap gap-1.5 justify-center mt-3">
                        {exam.subjects.map(s => (
                          <span key={s} className={`text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>{s}</span>
                        ))}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ==================== COMPETITIVE: SUBJECT SELECTION ==================== */}
          {competitiveNeedsSubject && (
            <motion.div key="comp-subjects" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{activeExam} - Choose Subject</h2>
              <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Select a subject to access study materials</p>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {getSubjects('', undefined, activeExam).map((subject, i) => {
                  const SubIcon = getSubjectIcon(subject);
                  return (
                    <motion.button
                      key={subject}
                      onClick={() => setActiveSubject(subject)}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className={`text-left rounded-xl p-5 transition-all hover:shadow-lg ${
                        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-md'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 bg-gradient-to-br ${SUBJECT_COLORS[i % SUBJECT_COLORS.length]} rounded-xl flex items-center justify-center text-white`}>
                          <SubIcon className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{subject}</h3>
                          <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            {COMPETITIVE_RESOURCE_TYPES.length} resource types
                          </p>
                        </div>
                        <ChevronRight className={`w-5 h-5 ml-auto ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ==================== MAHARASHTRA: MEDIUM SELECTION ==================== */}
          {needsMedium && (
            <motion.div key="mediums" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Maharashtra Board</h2>
              <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Select your medium of instruction</p>
              <div className="grid md:grid-cols-3 gap-5">
                {MAHARASHTRA_MEDIUMS.map((med) => (
                  <motion.button
                    key={med.id}
                    onClick={() => setActiveMedium(med.id)}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className={`text-center rounded-2xl p-8 transition-all hover:shadow-xl ${
                      isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-lg'
                    }`}
                  >
                    <div className={`w-16 h-16 bg-gradient-to-br ${med.gradient} rounded-2xl flex items-center justify-center text-white mx-auto mb-4`}>
                      <Languages className="w-8 h-8" />
                    </div>
                    <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{med.label}</h3>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Std 6th to 12th</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* ==================== STANDARD SELECTION ==================== */}
          {(needsStandard || (activeBoard === 'Maharashtra Board' && activeMedium && !activeStandard)) && (
            <motion.div key="standards" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {activeBoard}{activeMedium ? ` - ${activeMedium}` : ''}
              </h2>
              <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Select your class/standard</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
                {STANDARDS.map((std) => (
                  <motion.button
                    key={std}
                    onClick={() => setActiveStandard(std)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`rounded-2xl p-6 text-center transition-all hover:shadow-lg ${
                      isDark ? 'bg-gray-800 border border-gray-700 hover:border-indigo-500' : 'bg-white shadow-md hover:shadow-xl'
                    }`}
                  >
                    <div className={`text-3xl font-bold mb-1 bg-gradient-to-br from-indigo-500 to-purple-600 bg-clip-text text-transparent`}>
                      {std}
                    </div>
                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Standard</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* ==================== STREAM SELECTION (11th/12th) ==================== */}
          {needsStreamPick && (
            <motion.div key="streams" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {activeStandard} Standard - Choose Stream
              </h2>
              <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Select your stream</p>
              <div className="grid md:grid-cols-3 gap-5">
                {STREAMS.map((stream) => {
                  const Icon = stream.icon;
                  return (
                    <motion.button
                      key={stream.id}
                      onClick={() => setActiveStream(stream.id)}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className={`text-center rounded-2xl p-8 transition-all hover:shadow-xl ${
                        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-lg'
                      }`}
                    >
                      <div className={`w-16 h-16 bg-gradient-to-br ${stream.gradient} rounded-2xl flex items-center justify-center text-white mx-auto mb-4`}>
                        <Icon className="w-8 h-8" />
                      </div>
                      <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{stream.label}</h3>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ==================== SUBJECT SELECTION (Board Exams) ==================== */}
          {needsSubject && activeStandard && activeBoard !== 'Competitive Exams' && (
            <motion.div key="subjects" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {activeStandard} Std {activeStream ? `(${activeStream})` : ''} - Choose Subject
              </h2>
              <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Select a subject to access materials</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {getSubjects(activeStandard, activeStream || undefined).map((subject, i) => {
                  const SubIcon = getSubjectIcon(subject);
                  return (
                    <motion.button
                      key={subject}
                      onClick={() => setActiveSubject(subject)}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className={`text-left rounded-xl p-4 transition-all hover:shadow-lg ${
                        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-md'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-11 h-11 bg-gradient-to-br ${SUBJECT_COLORS[i % SUBJECT_COLORS.length]} rounded-xl flex items-center justify-center text-white`}>
                          <SubIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className={`font-semibold truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{subject}</h3>
                          <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            {getResourceTypes(activeStandard).length} resource types
                          </p>
                        </div>
                        <ChevronRight className={`w-5 h-5 shrink-0 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ==================== MATERIALS VIEW ==================== */}
          {showMaterials && (
            <motion.div key="materials" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <h2 className={`text-2xl font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {activeSubject}
              </h2>
              <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {filteredMaterials.length} material{filteredMaterials.length !== 1 ? 's' : ''} available
              </p>

              {/* Resource Type Quick Links */}
              {activeBoard === 'Competitive Exams' ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
                  {COMPETITIVE_RESOURCE_TYPES.map((rt) => {
                    const count = filteredMaterials.filter(m => m.resourceType === rt.id).length;
                    const Icon = rt.icon;
                    return (
                      <div key={rt.id} className={`rounded-xl p-4 flex items-center gap-3 ${
                        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-sm'
                      }`}>
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${rt.color}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{rt.label}</p>
                          <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{count} files</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : activeStandard && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
                  {getResourceTypes(activeStandard).map((rt) => {
                    const count = filteredMaterials.filter(m => m.resourceType === rt.id).length;
                    const Icon = rt.icon;
                    return (
                      <div key={rt.id} className={`rounded-xl p-4 flex items-center gap-3 ${
                        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-sm'
                      }`}>
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${rt.color}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{rt.label}</p>
                          <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{count} files</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Materials Grid - Grouped by Resource Type */}
              {filteredMaterials.length === 0 ? (
                <div className={`text-center py-16 rounded-2xl ${isDark ? 'bg-gray-800' : 'bg-white shadow-lg'}`}>
                  <BookOpen className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
                  <h3 className={`text-xl font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>No Materials Yet</h3>
                  <p className={isDark ? 'text-gray-500' : 'text-gray-400'}>
                    Materials for this section will be uploaded soon. Check back later!
                  </p>
                </div>
              ) : Object.keys(groupedMaterials).length > 0 ? (
                <div className="space-y-8">
                  {Object.entries(groupedMaterials).map(([resourceType, mats]) => (
                    <div key={resourceType}>
                      <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
                        <span className={`w-2 h-2 rounded-full bg-indigo-500`} />
                        {resourceType}
                        <span className={`text-sm font-normal ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>({mats.length})</span>
                      </h3>
                      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {mats.map((material) => (
                          <motion.div
                            key={material.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`rounded-xl overflow-hidden transition-shadow hover:shadow-lg ${
                              isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-md border border-gray-100'
                            }`}
                          >
                            {/* Thumbnail */}
                            <div className="relative h-36 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 overflow-hidden">
                              {material.thumbnail ? (
                                <img
                                  src={material.thumbnail.startsWith('/') ? `${apiUrl.replace('/api', '')}${material.thumbnail}` : material.thumbnail}
                                  alt={material.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <div className={`w-14 h-14 rounded-2xl ${getTypeColor(material.type)} flex items-center justify-center`}>
                                    {getTypeIcon(material.type)}
                                  </div>
                                </div>
                              )}
                              <span className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${getTypeColor(material.type)} flex items-center gap-1`}>
                                {getTypeIcon(material.type)} {material.type}
                              </span>
                              {material.isPremium && (
                                <span className="absolute top-3 right-3 bg-yellow-400 text-yellow-900 text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <Lock className="w-3 h-3" /> Premium
                                </span>
                              )}
                            </div>

                            <div className="p-4">
                              <h4 className={`font-semibold mb-1 line-clamp-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>{material.title}</h4>
                              <p className={`text-sm mb-3 line-clamp-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{material.description}</p>
                              <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                                <span className={`text-xs flex items-center gap-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                  <Download className="w-3.5 h-3.5" /> {material.downloads.toLocaleString()}
                                </span>
                                <button
                                  onClick={() => handleDownload(material.id || material._id || '')}
                                  disabled={downloading === material.id}
                                  className="flex items-center gap-1.5 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 disabled:opacity-50 transition-colors text-sm font-medium"
                                >
                                  {downloading === material.id ? (
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                  ) : material.type === 'Video' ? (
                                    <Eye className="w-4 h-4" />
                                  ) : (
                                    <Download className="w-4 h-4" />
                                  )}
                                  {material.type === 'Video' ? 'Watch' : 'Download'}
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredMaterials.map((material) => (
                    <motion.div
                      key={material.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`rounded-xl p-4 flex items-center gap-4 transition-shadow hover:shadow-lg ${
                        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-md'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-xl ${getTypeColor(material.type)} flex items-center justify-center shrink-0`}>
                        {getTypeIcon(material.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className={`font-semibold truncate ${isDark ? 'text-white' : 'text-gray-800'}`}>{material.title}</h4>
                        <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{material.downloads} downloads</p>
                      </div>
                      <button
                        onClick={() => handleDownload(material.id || material._id || '')}
                        className="p-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors shrink-0"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
