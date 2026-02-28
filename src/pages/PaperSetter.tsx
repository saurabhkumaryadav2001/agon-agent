import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, BookOpen, FileText, FolderOpen,
  LayoutTemplate, Settings, Menu, X, Plus, Trash2,
  Download, Eye, Search, ChevronDown, Printer,
  Sparkles, RefreshCw, CheckCircle, GripVertical,
  ChevronUp, Hash, Clock, TrendingUp,
  PenTool, Save, Copy, AlertCircle, Upload, Image, Palette,
  Edit2, UploadCloud, PieChart as PieChartIcon, BarChart2
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import {
  ALL_QUESTIONS, CHAPTERS_BY_SUBJECT, autoGeneratePaper,
  type BankQuestion, type QType, type Difficulty,
} from '../data/questionBank';

// ─── Types ────────────────────────────────────────────────────────────────────
type SidebarView = 'dashboard' | 'bank' | 'create' | 'mypapers' | 'templates' | 'settings';
type CreateMode = 'manual' | 'auto';

interface PaperItem {
  id: string;
  title: string;
  subject: string;
  exam: string;
  class: string;
  duration: number;
  date: string;
  school: string;
  instructions: string;
  showAnswerKey: boolean;
  negativeMarking: boolean;
  negativeValue: number;
  watermark: string;
  template: TemplateId;
  questions: BankQuestion[];
  createdAt: string;
  logoUrl?: string;
  customFont?: string;
  customHeaderBg?: string;
  customSectionStyle?: 'numbered' | 'lettered' | 'plain';
  customBorderStyle?: 'solid' | 'double' | 'none';
}

type TemplateId = 'cbse' | 'hsc' | 'jee' | 'college' | 'custom';

interface Settings {
  school: string;
  defaultSubject: string;
  defaultExam: string;
  defaultClass: string;
  defaultDuration: number;
  defaultInstructions: string;
  watermark: string;
  logoUrl: string;
}

// ─── Expanded Subjects from Various Boards ─────────────────────────────────
const ALL_SUBJECTS = [
  // Science
  'Physics', 'Chemistry', 'Mathematics', 'Biology', 'English',
  // CBSE / ICSE
  'Hindi', 'Sanskrit', 'Social Science', 'History', 'Geography', 'Political Science', 'Economics',
  'Computer Science', 'Informatics Practices', 'Physical Education', 'Environmental Science',
  'Accountancy', 'Business Studies', 'Home Science', 'Psychology', 'Sociology',
  // State Boards (Maharashtra, UP, etc.)
  'Marathi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Bengali', 'Urdu', 'Punjabi', 'Malayalam',
  'Science & Technology', 'General Knowledge',
  // Competitive
  'Reasoning', 'General Awareness', 'Quantitative Aptitude', 'English Language',
  // Others
  'Art & Drawing', 'Music', 'Commerce', 'Agriculture',
  'Philosophy', 'Legal Studies', 'Entrepreneurship', 'Mass Media',
];

const TEMPLATES: { id: TemplateId; name: string; desc: string; color: string; tags: string[] }[] = [
  { id: 'cbse', name: 'CBSE Format', desc: 'Central Board of Secondary Education standard format', color: 'from-blue-500 to-cyan-500', tags: ['Section-wise', 'Marks split', 'Standard header'] },
  { id: 'hsc', name: 'State Board (HSC)', desc: 'Maharashtra HSC / SSC board format', color: 'from-orange-500 to-amber-500', tags: ['Maharashtra Board', 'SSC/HSC style', 'Regional format'] },
  { id: 'jee', name: 'Competitive Exam', desc: 'JEE / NEET style with sections A, B, C', color: 'from-purple-500 to-indigo-500', tags: ['3 sections A/B/C', 'Negative marking', 'Competitive style'] },
  { id: 'college', name: 'College / University', desc: 'University semester examination format', color: 'from-green-500 to-teal-500', tags: ['University format', 'Internal/External', 'Semester style'] },
  { id: 'custom', name: 'Custom Template', desc: 'Design your own paper layout — custom fonts, colors, sections & header', color: 'from-pink-500 to-rose-500', tags: ['Full control', 'Custom header', 'Your branding'] },
];

const QTYPE_LABELS: Record<QType, string> = {
  MCQ: 'MCQ', Short: 'Short Answer', Long: 'Long Answer',
  TrueFalse: 'True/False', FillBlank: 'Fill in Blank',
  Numerical: 'Numerical', CaseStudy: 'Case Study',
};

const DIFF_COLORS: Record<Difficulty, string> = {
  Easy: 'bg-green-100 text-green-700', Medium: 'bg-yellow-100 text-yellow-700', Hard: 'bg-red-100 text-red-700',
};

function uid() { return Math.random().toString(36).slice(2, 9); }

const LS_KEY = 'ge_papers';
const LS_QS_KEY = 'ge_my_questions';
const loadPapers = (): PaperItem[] => { try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch { return []; } };
const savePapers = (p: PaperItem[]) => localStorage.setItem(LS_KEY, JSON.stringify(p));
const loadMyQs = (): BankQuestion[] => { try { return JSON.parse(localStorage.getItem(LS_QS_KEY) || '[]'); } catch { return []; } };
const saveMyQs = (q: BankQuestion[]) => localStorage.setItem(LS_QS_KEY, JSON.stringify(q));

// ─── Default Settings ─────────────────────────────────────────────────────────
const DEFAULT_SETTINGS: Settings = {
  school: 'Grow Educators', defaultSubject: 'Physics', defaultExam: 'JEE',
  defaultClass: '12', defaultDuration: 180,
  defaultInstructions: '1. All questions are compulsory.\n2. Write your name and roll number clearly.\n3. Use blue/black pen only.\n4. Mobile phones are strictly prohibited.',
  watermark: 'GROW EDUCATORS',
  logoUrl: '',
};

// ─── Print Preview ────────────────────────────────────────────────────────────
function PrintModal({ paper, onClose, logoUrl: defaultLogo }: { paper: PaperItem; onClose: () => void; logoUrl: string }) {
  const totalMarks = paper.questions.reduce((s, q) => s + q.marks, 0);
  const logoToUse = paper.logoUrl || defaultLogo;

  // Custom Styles
  const isCustomTemplate = paper.template === 'custom';
  const paperStyle = {
    fontFamily: isCustomTemplate ? paper.customFont || 'serif' : 'serif',
    border: isCustomTemplate && paper.customBorderStyle !== 'none'
      ? (paper.customBorderStyle === 'double' ? '6px double #1e293b' : '2px solid #1e293b')
      : 'none',
  };

  const headerStyle = isCustomTemplate ? {
    backgroundColor: paper.customHeaderBg + '10', // 10% opacity
    borderBottom: `2px solid ${paper.customHeaderBg || '#1e293b'}`,
  } : {};

  const sections: { label: string; type: QType }[] = [
    { label: 'Section A — Multiple Choice Questions', type: 'MCQ' },
    { label: 'Section B — True / False', type: 'TrueFalse' },
    { label: 'Section C — Fill in the Blanks', type: 'FillBlank' },
    { label: 'Section D — Numerical', type: 'Numerical' },
    { label: 'Section E — Short Answer', type: 'Short' },
    { label: 'Section F — Long Answer', type: 'Long' },
    { label: 'Section G — Case Study', type: 'CaseStudy' },
  ];

  const getSectionLabel = (index: number, label: string) => {
    if (!isCustomTemplate || paper.customSectionStyle === 'numbered') {
      return `Section ${index + 1} — ${label.split(' — ')[1] || label}`;
    }
    if (paper.customSectionStyle === 'lettered') {
      return `Section ${String.fromCharCode(65 + index)} — ${label.split(' — ')[1] || label}`;
    }
    return label.split(' — ')[1] || label; // plain
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 flex items-start justify-center p-4 overflow-y-auto">
      <style>{`@media print { .no-print { display:none!important; } }`}</style>
      <div className="no-print fixed top-4 right-4 flex gap-2 z-[110]">
        <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-lg">
          <Printer className="w-4 h-4" /> Print / Save PDF
        </button>
        <button onClick={onClose} className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-100 border shadow-md">
          <X className="w-4 h-4" /> Close
        </button>
      </div>
      <div className="bg-white text-gray-900 w-[794px] min-h-[1123px] mx-auto mt-16 shadow-2xl rounded-sm p-12 relative" style={paperStyle}>
        {paper.watermark && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] rotate-[-30deg]">
            <span className="text-8xl font-bold text-gray-900 tracking-widest uppercase">{paper.watermark}</span>
          </div>
        )}
        <div className="text-center pb-4 mb-6" style={headerStyle}>
          {logoToUse && (
            <div className="flex justify-center mb-2">
              <img src={logoToUse} alt="Logo" className="h-16 object-contain" />
            </div>
          )}
          <h1 className="text-2xl font-bold uppercase tracking-tight">{paper.school}</h1>
          <h2 className="text-lg font-semibold mt-1">{paper.title}</h2>
          <div className="flex justify-between text-[11px] mt-4 font-sans border-t border-gray-100 pt-2">
            <span>Subject: <strong>{paper.subject}</strong></span>
            <span>Exam: <strong>{paper.exam}</strong></span>
            <span>Class: <strong>{paper.class}</strong></span>
            <span>Date: <strong>{paper.date}</strong></span>
          </div>
          <div className="flex justify-between text-[11px] mt-1 font-sans">
            <span>Total Marks: <strong>{totalMarks}</strong></span>
            <span>Duration: <strong>{paper.duration} minutes</strong></span>
            {paper.negativeMarking && <span>Negative: <strong className="text-red-600">-{paper.negativeValue}</strong></span>}
          </div>
        </div>

        {paper.instructions && (
          <div className="mb-6 border border-gray-200 rounded-lg p-4 bg-gray-50/50">
            <p className="font-bold uppercase text-[10px] mb-2 font-sans text-gray-500 tracking-wider">General Instructions:</p>
            {paper.instructions.split('\n').map((l, i) => <p key={i} className="text-xs font-sans leading-5 text-gray-700">{l}</p>)}
          </div>
        )}

        <div className="space-y-8">
          {sections.filter(s => paper.questions.some(q => q.type === s.type)).map((sec, idx) => {
            const qs = paper.questions.filter(q => q.type === sec.type);
            return (
              <div key={sec.type}>
                <p className="font-bold text-xs uppercase font-sans border-b-2 border-gray-800 pb-1 mb-4 flex justify-between items-center">
                  <span>{getSectionLabel(idx, sec.label)}</span>
                  <span className="text-[10px] font-normal text-gray-500">({qs.reduce((s, q) => s + q.marks, 0)} Marks)</span>
                </p>
                <div className="space-y-6">
                  {qs.map((q) => (
                    <div key={q.id} className="relative group">
                      <div className="flex items-start gap-2">
                        <span className="font-bold text-sm min-w-[24px]">Q{paper.questions.indexOf(q) + 1}.</span>
                        <div className="flex-1">
                          <p className="text-sm leading-relaxed text-gray-800">{q.text}</p>
                          {(q.type === 'MCQ' || q.type === 'TrueFalse') && q.options.filter(Boolean).length > 0 && (
                            <div className="mt-3 grid grid-cols-2 gap-x-8 gap-y-2 ml-4">
                              {q.options.map((o, oi) => o && (
                                <p key={oi} className="text-xs flex gap-2">
                                  <span className="font-semibold text-gray-400">({String.fromCharCode(65 + oi)})</span>
                                  <span>{o}</span>
                                </p>
                              ))}
                            </div>
                          )}
                          {(q.type === 'Short') && [...Array(3)].map((_, li) => <div key={li} className="border-b border-gray-200 h-6 mt-1 ml-4 border-dotted" />)}
                          {(q.type === 'Long' || q.type === 'CaseStudy') && [...Array(6)].map((_, li) => <div key={li} className="border-b border-gray-200 h-6 mt-1 ml-4 border-dotted" />)}
                        </div>
                        <span className="text-[10px] font-bold font-sans bg-gray-100 px-1.5 py-0.5 rounded ml-2 self-start">{q.marks}M</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {paper.showAnswerKey && (
          <div className="mt-12 border-t-2 border-gray-800 pt-6 page-break-before">
            <p className="font-bold text-xs uppercase font-sans mb-4 text-center tracking-widest">Answer Key</p>
            <div className="grid grid-cols-4 gap-4 font-sans text-xs">
              {paper.questions.map((q, i) => q.answer && (
                <div key={q.id} className="flex items-center justify-between border-b border-gray-100 pb-1">
                  <span className="font-semibold text-gray-400">Q{i + 1}:</span>
                  <span className="text-indigo-600 font-bold uppercase">{q.answer}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-16 text-center text-[10px] text-gray-400 font-sans border-t border-gray-100 pt-4 flex justify-between items-center italic">
          <span>Printed on {new Date().toLocaleDateString()}</span>
          <span>Grow Educators · Paper Setter System</span>
          <span>Page 1 of 1</span>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function PaperSetter() {
  const { isDark } = useTheme();
  const { user } = useApp();
  const isAdmin = user?.role === 'super-admin';
  const [view, setView] = useState<SidebarView>('dashboard');
  const [sidebarOpen, setSidebar] = useState(false);
  const [createMode, setCreateMode] = useState<CreateMode>('manual');

  // Current paper being built
  const [draft, setDraft] = useState<BankQuestion[]>([]);
  const [paperMeta, setPaperMeta] = useState({
    title: 'Model Question Paper', subject: 'Physics', exam: 'JEE', class: '12',
    duration: 180, date: new Date().toISOString().split('T')[0], showAnswerKey: false,
    negativeMarking: false, negativeValue: 0.25, template: 'cbse' as TemplateId,
  });

  // Custom Template Settings (Design State)
  const [customFont, setCustomFont] = useState('serif');
  const [customHeaderBg, setCustomHeaderBg] = useState('#4f46e5');
  const [customSectionStyle, setCustomSectionStyle] = useState<'numbered' | 'lettered' | 'plain'>('numbered');
  const [customBorderStyle, setCustomBorderStyle] = useState<'solid' | 'double' | 'none'>('solid');

  // Question Bank Database (Built-in + Custom)
  const [myQs, setMyQs] = useState<BankQuestion[]>(loadMyQs);
  const combinedBank = [...ALL_QUESTIONS, ...myQs];

  // Question Bank filters
  const [bankSubject, setBankSubject] = useState('Physics');
  const [bankChapter, setBankChapter] = useState('All');
  const [bankDiff, setBankDiff] = useState<'All' | Difficulty>('All');
  const [bankType, setBankType] = useState<'All' | QType>('All');
  const [bankSearch, setBankSearch] = useState('');

  // Admin Add Question Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingQ, setEditingQ] = useState<BankQuestion | null>(null);
  const [newQ, setNewQ] = useState<Partial<BankQuestion>>({
    type: 'MCQ', difficulty: 'Medium', marks: 1, options: ['', '', '', ''],
  });
  const csvInputRef = useRef<HTMLInputElement>(null);

  // Auto-generate
  const [autoSubject, setAutoSubject] = useState('Physics');
  const [autoChapter, setAutoChapter] = useState('All');
  const [autoMarks, setAutoMarks] = useState(60);
  const [easyPct, setEasyPct] = useState(30);
  const [medPct, setMedPct] = useState(40);

  // My Papers
  const [papers, setPapers] = useState<PaperItem[]>(loadPapers);
  const [previewPaper, setPreview] = useState<PaperItem | null>(null);

  // Admin Paper Filters
  const [paperSearch, setPaperSearch] = useState('');
  const [paperSort, setPaperSort] = useState<'newest' | 'oldest' | 'marks' | 'questions'>('newest');
  const [paperFilterSub, setPaperFilterSub] = useState('All');

  // Settings
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  // Styles
  const bg = isDark ? 'bg-slate-900 text-white' : 'bg-gray-50 text-gray-900';
  const card = isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200';
  const input = isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300';

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const addToDraft = (q: BankQuestion) => {
    if (draft.find(d => d.id === q.id)) return;
    setDraft(d => [...d, q]);
  };
  const removeFromDraft = (id: string) => setDraft(d => d.filter(q => q.id !== id));
  const moveDraft = (id: string, dir: 'up' | 'down') => {
    setDraft(d => {
      const i = d.findIndex(q => q.id === id);
      if (dir === 'up' && i === 0) return d;
      if (dir === 'down' && i === d.length - 1) return d;
      const a = [...d]; const sw = dir === 'up' ? i - 1 : i + 1;
      [a[i], a[sw]] = [a[sw], a[i]]; return a;
    });
  };

  const savePaper = () => {
    const p: PaperItem = {
      id: uid(), ...paperMeta, school: settings.school,
      instructions: settings.defaultInstructions, watermark: settings.watermark,
      questions: draft, createdAt: new Date().toISOString(),
      logoUrl: settings.logoUrl,
      customFont: customFont,
      customHeaderBg: customHeaderBg,
      customSectionStyle: customSectionStyle,
      customBorderStyle: customBorderStyle,
    };
    const updated = [p, ...papers]; setPapers(updated); savePapers(updated);
    setSaved(true); setTimeout(() => setSaved(false), 2500);
  };

  const deletePaper = (id: string) => {
    const updated = papers.filter(p => p.id !== id); setPapers(updated); savePapers(updated);
  };

  const duplicatePaper = (p: PaperItem) => {
    const copy = { ...p, id: uid(), title: p.title + ' (Copy)', createdAt: new Date().toISOString() };
    const updated = [copy, ...papers]; setPapers(updated); savePapers(updated);
  };

  const loadPaperToDraft = (p: PaperItem) => {
    setDraft(p.questions);
    setPaperMeta({
      title: p.title, subject: p.subject, exam: p.exam, class: p.class,
      duration: p.duration, date: p.date, showAnswerKey: p.showAnswerKey, negativeMarking: p.negativeMarking,
      negativeValue: p.negativeValue, template: p.template
    });
    if (p.customFont) setCustomFont(p.customFont);
    if (p.customHeaderBg) setCustomHeaderBg(p.customHeaderBg);
    if (p.customSectionStyle) setCustomSectionStyle(p.customSectionStyle);
    if (p.customBorderStyle) setCustomBorderStyle(p.customBorderStyle);
    if (p.logoUrl) setSettings(s => ({ ...s, logoUrl: p.logoUrl! }));
    setView('create');
  };

  const handleAutoGenerate = () => {
    // Override filterQuestions to use the combined bank for this call
    const oldAll = [...ALL_QUESTIONS];
    ALL_QUESTIONS.splice(0, ALL_QUESTIONS.length, ...combinedBank);
    const result = autoGeneratePaper({
      subject: autoSubject, chapter: autoChapter === 'All' ? undefined : autoChapter,
      totalMarks: autoMarks, easyPct, mediumPct: medPct, hardPct: 100 - easyPct - medPct,
      mcqPct: 50, marksPerMCQ: 1, marksPerShort: 3, marksPerLong: 5,
    });
    // Restore
    ALL_QUESTIONS.splice(0, ALL_QUESTIONS.length, ...oldAll);
    setDraft(result);
  };

  const filteredBank = combinedBank.filter(q => {
    if (bankSubject && bankSubject !== 'All' && q.subject !== bankSubject) return false;
    if (bankChapter && bankChapter !== 'All' && q.chapter !== bankChapter) return false;
    if (bankDiff && bankDiff !== 'All' && q.difficulty !== bankDiff) return false;
    if (bankType && bankType !== 'All' && q.type !== bankType) return false;
    if (bankSearch) {
      const s = bankSearch.toLowerCase();
      if (!q.text.toLowerCase().includes(s) && !q.topic.toLowerCase().includes(s)) return false;
    }
    return true;
  });

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const text = r.result as string;
        const rows = text.split('\n').map(r => r.split(',').map(c => c.trim()));
        const headers = rows[0].map(h => h.toLowerCase());
        const importedQs: BankQuestion[] = [];
        for (let i = 1; i < rows.length; i++) {
          if (!rows[i] || rows[i].length < Math.max(7, headers.length)) continue;
          const map: any = {};
          headers.forEach((h, j) => map[h] = rows[i][j] || '');
          if (!map.text || !map.subject || !map.type) continue;
          importedQs.push({
            id: `custom_${uid()}`, custom: true,
            text: map.text, subject: map.subject, chapter: map.chapter || 'Imported',
            topic: map.topic || '', type: (map.type as QType) || 'MCQ',
            difficulty: (map.difficulty as Difficulty) || 'Medium',
            marks: parseInt(map.marks) || 1, answer: map.answer || '',
            options: map.type === 'MCQ' || map.type === 'TrueFalse' ? [map.option_a || '', map.option_b || '', map.option_c || '', map.option_d || ''] : [],
            explanation: map.explanation || '', tags: map.tags ? map.tags.split(';') : []
          });
        }
        if (importedQs.length > 0) {
          const updated = [...importedQs, ...myQs];
          setMyQs(updated); saveMyQs(updated);
          alert(`Successfully imported ${importedQs.length} questions.`);
        } else {
          alert('Could not parse any valid questions from the CSV. Make sure headers are: text, subject, chapter, type, difficulty, marks, option_a, option_b...');
        }
      } catch (err) { alert('Error parsing CSV file.'); }
      if (csvInputRef.current) csvInputRef.current.value = '';
    };
    r.readAsText(file);
  };

  const totalMarks = draft.reduce((s, q) => s + q.marks, 0);
  const allStats = {
    total: combinedBank.length, papers: papers.length,
    subjects: new Set(combinedBank.map(q => q.subject)).size,
    easy: combinedBank.filter(q => q.difficulty === 'Easy').length,
  };

  // ── Sidebar Nav ───────────────────────────────────────────────────────────
  const navItems: { id: SidebarView; icon: typeof LayoutDashboard; label: string }[] = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'bank', icon: BookOpen, label: 'Question Bank' },
    { id: 'create', icon: PenTool, label: 'Create Paper' },
    { id: 'mypapers', icon: FolderOpen, label: 'My Papers' },
    { id: 'templates', icon: LayoutTemplate, label: 'Templates' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  const Sidebar = () => (
    <div className={`flex flex-col h-full ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'} border-r`}>
      <div className="p-4 border-b border-inherit flex items-center gap-3">
        <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
          <PenTool className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Paper Setter</p>
          <p className="text-xs text-indigo-500">Grow Educators</p>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(n => (
          <button key={n.id} onClick={() => { setView(n.id); setSidebar(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${view === n.id ? 'bg-indigo-600 text-white shadow-md' :
              isDark ? 'text-gray-400 hover:text-white hover:bg-slate-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}>
            <n.icon className="w-4 h-4 shrink-0" />
            {n.label}
          </button>
        ))}
      </nav>
      <div className={`p-3 border-t border-inherit`}>
        <div className={`rounded-xl p-3 ${isDark ? 'bg-slate-800' : 'bg-indigo-50'}`}>
          <p className={`text-xs font-semibold mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Current Draft</p>
          <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{draft.length} questions · {totalMarks} marks</p>
          {draft.length > 0 && <button onClick={savePaper}
            className="mt-2 w-full py-1.5 bg-indigo-600 text-white text-xs rounded-lg hover:bg-indigo-700 flex items-center justify-center gap-1">
            <Save className="w-3 h-3" />{saved ? 'Saved!' : 'Save Paper'}
          </button>}
        </div>
      </div>
    </div>
  );

  // ── VIEW: Dashboard ───────────────────────────────────────────────────────
  const DashboardView = () => (
    <div className="p-6 space-y-6">
      <div>
        <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Welcome to Paper Setter 🎯</h1>
        <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Build professional exam papers for JEE, NEET, HSC, CBSE and more.</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: BookOpen, label: 'Questions in Bank', value: allStats.total, color: 'text-indigo-600', bg: isDark ? 'bg-indigo-900/30' : 'bg-indigo-50' },
          { icon: FileText, label: 'Papers Created', value: allStats.papers, color: 'text-purple-600', bg: isDark ? 'bg-purple-900/30' : 'bg-purple-50' },
          { icon: Hash, label: 'Subjects Covered', value: allStats.subjects, color: 'text-emerald-600', bg: isDark ? 'bg-emerald-900/30' : 'bg-emerald-50' },
          { icon: TrendingUp, label: 'Easy Questions', value: allStats.easy, color: 'text-orange-600', bg: isDark ? 'bg-orange-900/30' : 'bg-orange-50' },
        ].map(s => (
          <div key={s.label} className={`rounded-2xl border p-5 ${card}`}>
            <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{s.value}</p>
            <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{s.label}</p>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {/* Quick Actions Card */}
        <div className={`rounded-2xl border p-5 ${card}`}>
          <h3 className={`font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-800'}`}>Quick Actions</h3>
          <div className="space-y-2">
            {[
              { icon: Sparkles, label: 'Auto-Generate Paper', action: () => { setView('create'); setCreateMode('auto'); }, color: 'bg-purple-600' },
              { icon: BookOpen, label: 'Browse Question Bank', action: () => setView('bank'), color: 'bg-indigo-600' },
              { icon: FolderOpen, label: 'View My Papers', action: () => setView('mypapers'), color: 'bg-emerald-600' },
            ].map(a => (
              <button key={a.label} onClick={a.action}
                className={`w-full flex items-center gap-3 p-3 ${a.color} text-white rounded-xl text-sm font-medium hover:opacity-90 transition-opacity`}>
                <a.icon className="w-4 h-4" />{a.label}
              </button>
            ))}
          </div>
        </div>

        {/* Admin Activity or Simple Chart */}
        <div className={`rounded-2xl border p-5 ${card}`}>
          <h3 className={`font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-800'}`}>Recent Papers</h3>
          {papers.length === 0 ? (
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} italic`}>No papers generated yet.</p>
          ) : (
            <div className="space-y-3">
              {papers.slice(0, 4).map(p => (
                <div key={p.id} className={`flex items-center justify-between p-2 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'} border ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${p.template === 'custom' ? 'bg-pink-100 text-pink-600' : 'bg-indigo-100 text-indigo-600'}`}>
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <p className={`text-sm font-semibold truncate w-32 md:w-48 ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{p.title}</p>
                      <p className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleDateString()} · {p.subject}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-bold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{p.questions.reduce((s, q) => s + q.marks, 0)}M</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Admin Advanced Analytics */}
      {isAdmin && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className={`rounded-2xl border p-5 ${card}`}>
            <h3 className={`font-bold mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
              <PieChartIcon className="w-5 h-5 text-purple-500" /> Database Difficulty
            </h3>
            <div className="flex items-center gap-6">
              <div className="w-32 h-32 rounded-full conic-gradient-diff shadow-inner border border-gray-100/10"></div>
              <style>{`
                .conic-gradient-diff {
                  background: conic-gradient(
                    #10b981 0% ${(allStats.easy / allStats.total) * 100}%, 
                    #f59e0b ${(allStats.easy / allStats.total) * 100}% ${((allStats.easy + combinedBank.filter(q => q.difficulty === 'Medium').length) / allStats.total) * 100}%, 
                    #ef4444 ${((allStats.easy + combinedBank.filter(q => q.difficulty === 'Medium').length) / allStats.total) * 100}% 100%
                  );
                }
              `}</style>
              <div className="space-y-2 flex-1">
                {[{ l: 'Easy', c: 'bg-green-500', v: allStats.easy }, { l: 'Medium', c: 'bg-yellow-500', v: combinedBank.filter(q => q.difficulty === 'Medium').length }, { l: 'Hard', c: 'bg-red-500', v: combinedBank.filter(q => q.difficulty === 'Hard').length }].map(d => (
                  <div key={d.l} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2"><div className={`w-3 h-3 rounded-full ${d.c}`} />{d.l}</span>
                    <span className={`font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{Math.round((d.v / allStats.total) * 100)}% ({d.v})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 ${card}`}>
            <h3 className={`font-bold mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
              <BarChart2 className="w-5 h-5 text-indigo-500" /> Question Types Breakdown
            </h3>
            <div className="space-y-3 mt-4">
              {['MCQ', 'Short', 'Long', 'Numerical'].map(type => {
                const cnt = combinedBank.filter(q => q.type === type).length;
                const pct = Math.max(2, Math.round((cnt / allStats.total) * 100));
                return (
                  <div key={type}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>{QTYPE_LABELS[type as QType]}</span>
                      <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>{cnt}</span>
                    </div>
                    <div className={`h-2.5 rounded-full ${isDark ? 'bg-slate-700' : 'bg-gray-100'}`}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }}
                        className="h-full rounded-full bg-indigo-500" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ── VIEW: Question Bank ───────────────────────────────────────────────────
  const BankView = () => (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className={`text-xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Question Bank
          {isAdmin && <span className="px-2 py-0.5 text-xs font-semibold bg-indigo-100 text-indigo-700 rounded-lg">Admin DB</span>}
        </h2>
        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{filteredBank.length} questions</span>
      </div>

      {/* Admin Tools */}
      {isAdmin && (
        <div className="flex gap-2 mb-2">
          <button onClick={() => { setShowAddForm(!showAddForm); setEditingQ(null); }} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 flex items-center gap-2">
            <Plus className="w-4 h-4" /> {showAddForm && !editingQ ? 'Cancel' : 'Add My Question'}
          </button>
          <button onClick={() => csvInputRef.current?.click()} className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 border ${isDark ? 'border-slate-600 text-gray-300 hover:bg-slate-700' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
            <UploadCloud className="w-4 h-4" /> Import CSV
          </button>
          <input ref={csvInputRef} type="file" accept=".csv" className="hidden" onChange={handleCSVImport} />
        </div>
      )}

      {/* Add / Edit Question Form (Admin Only) */}
      <AnimatePresence>
        {isAdmin && showAddForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className={`rounded-2xl border p-5 mb-4 grid md:grid-cols-2 lg:grid-cols-4 gap-4 ${card}`}>
              <div className="lg:col-span-4 flex items-center justify-between mb-2">
                <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{editingQ ? 'Edit Custom Question' : 'Add New Custom Question'}</h3>
                {editingQ && <button onClick={() => { setEditingQ(null); setShowAddForm(false); }} className="text-red-500 text-xs font-medium hover:underline">Cancel Edit</button>}
              </div>

              <div className="lg:col-span-4">
                <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Question Text *</label>
                <textarea rows={2} value={newQ.text || ''} onChange={e => setNewQ({ ...newQ, text: e.target.value })}
                  className={`w-full rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`} placeholder="Enter question text here..." />
              </div>

              <div>
                <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Subject</label>
                <select value={newQ.subject || 'Physics'} onChange={e => setNewQ({ ...newQ, subject: e.target.value, chapter: (CHAPTERS_BY_SUBJECT[e.target.value] || ['General'])[0] })}
                  className={`w-full rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`}>
                  {ALL_SUBJECTS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Chapter</label>
                <input type="text" value={newQ.chapter || ''} onChange={e => setNewQ({ ...newQ, chapter: e.target.value })} placeholder="e.g. Thermodynamics"
                  className={`w-full rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`} />
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Type</label>
                <select value={newQ.type} onChange={e => setNewQ({ ...newQ, type: e.target.value as QType })}
                  className={`w-full rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`}>
                  {(Object.keys(QTYPE_LABELS) as QType[]).map(t => <option key={t} value={t}>{QTYPE_LABELS[t]}</option>)}
                </select>
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Difficulty</label>
                <select value={newQ.difficulty} onChange={e => setNewQ({ ...newQ, difficulty: e.target.value as Difficulty })}
                  className={`w-full rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`}>
                  {['Easy', 'Medium', 'Hard'].map(d => <option key={d}>{d}</option>)}
                </select>
              </div>

              <div className="lg:col-span-1">
                <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Marks</label>
                <input type="number" min={1} max={20} value={newQ.marks || 1} onChange={e => setNewQ({ ...newQ, marks: Number(e.target.value) })}
                  className={`w-full rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`} />
              </div>

              <div className="lg:col-span-1">
                <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Topic / Standard</label>
                <input type="text" value={newQ.topic || ''} onChange={e => setNewQ({ ...newQ, topic: e.target.value })} placeholder="e.g. Class 12th"
                  className={`w-full rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`} />
              </div>

              {(newQ.type === 'MCQ' || newQ.type === 'TrueFalse') && (
                <div className="lg:col-span-4 grid grid-cols-2 gap-3 mt-2">
                  <p className={`col-span-2 text-xs font-medium ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>Options (A, B, C, D)</p>
                  {[0, 1, 2, 3].map(i => (
                    <input key={i} type="text" placeholder={`Option ${String.fromCharCode(65 + i)}`}
                      value={newQ.options?.[i] || ''} onChange={e => {
                        const opts = [...(newQ.options || [])]; opts[i] = e.target.value; setNewQ({ ...newQ, options: opts });
                      }}
                      className={`w-full rounded-lg px-3 py-1.5 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`} />
                  ))}
                </div>
              )}

              <div className="lg:col-span-4 mt-2">
                <button onClick={() => {
                  if (!newQ.text || !newQ.subject) return alert("Fill required fields");
                  const q: BankQuestion = { ...(newQ as any), id: editingQ ? editingQ.id : `custom_${uid()}`, custom: true };
                  let updated;
                  if (editingQ) updated = myQs.map(x => x.id === q.id ? q : x);
                  else updated = [q, ...myQs];
                  setMyQs(updated); saveMyQs(updated);
                  setNewQ({ type: 'MCQ', difficulty: 'Medium', marks: 1, options: ['', '', '', ''] });
                  setShowAddForm(false); setEditingQ(null);
                }} className="w-full py-2.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700">
                  {editingQ ? 'Update Question' : 'Save Custom Question'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Filters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <select value={bankSubject} onChange={e => { setBankSubject(e.target.value); setBankChapter('All'); }}
          className={`rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`}>
          {['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English'].map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={bankChapter} onChange={e => setBankChapter(e.target.value)}
          className={`rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`}>
          <option value="All">All Chapters</option>
          {(CHAPTERS_BY_SUBJECT[bankSubject] || []).map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={bankDiff} onChange={e => setBankDiff(e.target.value as any)}
          className={`rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`}>
          {['All', 'Easy', 'Medium', 'Hard'].map(d => <option key={d}>{d}</option>)}
        </select>
        <select value={bankType} onChange={e => setBankType(e.target.value as any)}
          className={`rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`}>
          <option value="All">All Types</option>
          {(Object.keys(QTYPE_LABELS) as QType[]).map(t => <option key={t} value={t}>{QTYPE_LABELS[t]}</option>)}
        </select>
      </div>
      <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${card}`}>
        <Search className="w-4 h-4 text-gray-400" />
        <input value={bankSearch} onChange={e => setBankSearch(e.target.value)} placeholder="Search questions, topics, tags…"
          className={`flex-1 text-sm outline-none ${isDark ? 'bg-transparent text-white placeholder-slate-400' : 'bg-transparent'}`} />
      </div>
      {/* Questions List */}
      <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
        {filteredBank.length === 0 ? (
          <div className={`text-center py-12 rounded-2xl border-2 border-dashed ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
            <AlertCircle className="w-10 h-10 mx-auto mb-2 text-gray-400" />
            <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>No questions match your filters.</p>
          </div>
        ) : filteredBank.map(q => {
          const inDraft = draft.some(d => d.id === q.id);
          const isCustom = q.id.startsWith('custom_');
          return (
            <motion.div key={q.id} layout initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
              className={`rounded-xl border p-4 transition-all ${card} ${inDraft ? isDark ? 'ring-1 ring-indigo-500' : 'ring-1 ring-indigo-400' : ''}`}>
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2">
                    {isCustom && <span className="shrink-0 mt-0.5 px-1.5 py-0.5 bg-pink-100 text-pink-700 text-[10px] font-bold uppercase rounded">My Question</span>}
                    <p className={`text-sm font-medium leading-relaxed ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{q.text}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${DIFF_COLORS[q.difficulty].replace('bg-', 'border-').replace('100', '200')}`}>{q.difficulty}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${isDark ? 'border-slate-600' : 'border-gray-200'} ${isDark ? 'bg-slate-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>{QTYPE_LABELS[q.type]}</span>
                    <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{q.subject} · {q.chapter}</span>
                    <span className={`text-xs font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{q.marks} Marks</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button onClick={() => inDraft ? removeFromDraft(q.id) : addToDraft(q)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${inDraft ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}>
                    {inDraft ? 'Remove' : '+ Add'}
                  </button>
                  {isAdmin && isCustom && (
                    <div className="flex items-center justify-between">
                      <button onClick={() => { setEditingQ(q); setNewQ(q); setShowAddForm(true); }} className="p-1 text-gray-400 hover:text-indigo-500"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => {
                        if (confirm('Delete custom question?')) {
                          const updated = myQs.filter(x => x.id !== q.id);
                          setMyQs(updated); saveMyQs(updated); removeFromDraft(q.id);
                        }
                      }} className="p-1 text-gray-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
      {draft.length > 0 && (
        <div className={`sticky bottom-0 rounded-xl border p-3 flex items-center justify-between ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-indigo-50 border-indigo-200'}`}>
          <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            {draft.length} questions selected · {totalMarks} marks
          </span>
          <button onClick={() => setView('create')} className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 font-medium">
            Build Paper →
          </button>
        </div>
      )}
    </div>
  );

  // ── VIEW: Create Paper ────────────────────────────────────────────────────
  const CreateView = () => (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Create Paper</h2>
        <div className={`flex rounded-xl border p-1 gap-1 ${card}`}>
          {(['manual', 'auto'] as CreateMode[]).map(m => (
            <button key={m} onClick={() => setCreateMode(m)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${createMode === m ? 'bg-indigo-600 text-white' : isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                }`}>{m === 'auto' ? '⚡ Auto Generate' : '✏️ Manual'}</button>
          ))}
        </div>
      </div>

      {/* Paper Meta */}
      <div className={`rounded-2xl border p-4 grid grid-cols-2 md:grid-cols-3 gap-3 ${card}`}>
        {[
          { label: 'Title', key: 'title', type: 'text', full: true },
          { label: 'Subject', key: 'subject', type: 'select', opts: ALL_SUBJECTS },
          { label: 'Exam', key: 'exam', type: 'select', opts: ['JEE', 'NEET', 'MHT-CET', 'SSC', 'HSC', 'CBSE', 'Custom'] },
          { label: 'Class', key: 'class', type: 'select', opts: ['6', '7', '8', '9', '10', '11', '12', 'Degree'] },
          { label: 'Duration (min)', key: 'duration', type: 'number' },
          { label: 'Date', key: 'date', type: 'date' },
        ].map(f => (
          <div key={f.key} className={f.full ? 'col-span-2 md:col-span-3' : ''}>
            <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{f.label}</label>
            {f.type === 'select' ? (
              <select value={(paperMeta as any)[f.key]} onChange={e => setPaperMeta(m => ({ ...m, [f.key]: e.target.value }))}
                className={`w-full rounded-lg px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`}>
                {f.opts?.map(o => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input type={f.type} value={(paperMeta as any)[f.key]}
                onChange={e => setPaperMeta(m => ({ ...m, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value }))}
                className={`w-full rounded-lg px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`} />
            )}
          </div>
        ))}
      </div>

      {/* Auto Generate Controls */}
      {createMode === 'auto' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${card}`}>
          <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>⚡ Auto Generate Settings</h3>
          <div className="grid md:grid-cols-3 gap-3">
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Subject</label>
              <select value={autoSubject} onChange={e => { setAutoSubject(e.target.value); setAutoChapter('All'); }}
                className={`w-full rounded-lg px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`}>
                {['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Chapter</label>
              <select value={autoChapter} onChange={e => setAutoChapter(e.target.value)}
                className={`w-full rounded-lg px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`}>
                <option value="All">All Chapters</option>
                {(CHAPTERS_BY_SUBJECT[autoSubject] || []).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Total Marks</label>
              <input type="number" min={10} max={200} value={autoMarks} onChange={e => setAutoMarks(Number(e.target.value))}
                className={`w-full rounded-lg px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`} />
            </div>
          </div>
          <div className="space-y-3">
            <p className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Difficulty Ratio: Easy {easyPct}% · Medium {medPct}% · Hard {100 - easyPct - medPct}%</p>
            <div>
              <label className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Easy %</label>
              <input type="range" min={0} max={100} value={easyPct} onChange={e => setEasyPct(Number(e.target.value))} className="w-full accent-green-500" />
            </div>
            <div>
              <label className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Medium %</label>
              <input type="range" min={0} max={100} value={medPct} onChange={e => setMedPct(Number(e.target.value))} className="w-full accent-yellow-500" />
            </div>
          </div>
          <button onClick={handleAutoGenerate}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5" /> Generate Paper Now
          </button>
        </div>
      )}

      {/* Draft Questions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>Questions ({draft.length}) · {totalMarks} Marks</h3>
          <div className="flex gap-2">
            <button onClick={() => setView('bank')} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${isDark ? 'border-slate-600 text-gray-300 hover:bg-slate-700' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}>
              <Plus className="w-3.5 h-3.5 inline mr-1" />Add from Bank
            </button>
            {draft.length > 0 && <button onClick={() => setDraft([])} className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-500 border border-red-300 hover:bg-red-50">
              <RefreshCw className="w-3.5 h-3.5 inline mr-1" />Clear
            </button>}
          </div>
        </div>
        {draft.length === 0 ? (
          <div className={`text-center py-10 rounded-2xl border-2 border-dashed ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
            <FileText className="w-10 h-10 mx-auto mb-2 text-gray-400" />
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>No questions yet. Use Auto Generate or browse the Question Bank.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
            <AnimatePresence>
              {draft.map((q, i) => (
                <motion.div key={q.id} layout initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className={`flex items-center gap-3 p-3 rounded-xl border ${card}`}>
                  <GripVertical className="w-4 h-4 text-gray-400 shrink-0" />
                  <span className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${isDark ? 'bg-indigo-900 text-indigo-300' : 'bg-indigo-100 text-indigo-700'}`}>{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{q.text}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${DIFF_COLORS[q.difficulty]}`}>{q.difficulty}</span>
                      <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{QTYPE_LABELS[q.type]} · {q.marks}M</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => moveDraft(q.id, 'up')} className="p-1 text-gray-400 hover:text-indigo-500"><ChevronUp className="w-4 h-4" /></button>
                    <button onClick={() => moveDraft(q.id, 'down')} className="p-1 text-gray-400 hover:text-indigo-500"><ChevronDown className="w-4 h-4" /></button>
                    <button onClick={() => removeFromDraft(q.id)} className="p-1 text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Options + Save */}
      {draft.length > 0 && (
        <div className={`rounded-2xl border p-4 space-y-3 ${card}`}>
          <div className="flex flex-wrap gap-4">
            {[{ label: 'Show Answer Key', key: 'showAnswerKey' }, { label: 'Negative Marking', key: 'negativeMarking' }].map(o => (
              <label key={o.key} className="flex items-center gap-2 cursor-pointer">
                <div onClick={() => setPaperMeta(m => ({ ...m, [o.key]: !(m as any)[o.key] }))}
                  className={`w-10 h-5 rounded-full transition-colors ${(paperMeta as any)[o.key] ? 'bg-indigo-600' : isDark ? 'bg-slate-600' : 'bg-gray-300'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full m-0.5 transition-transform ${(paperMeta as any)[o.key] ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{o.label}</span>
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={savePaper}
              className={`flex-1 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${saved ? 'bg-green-500 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
              <Save className="w-4 h-4" />{saved ? 'Saved!' : 'Save Paper'}
            </button>
            <button onClick={() => {
              const p: PaperItem = {
                id: uid(), ...paperMeta, school: settings.school,
                instructions: settings.defaultInstructions, watermark: settings.watermark,
                questions: draft, createdAt: new Date().toISOString(),
                logoUrl: settings.logoUrl,
                customFont: customFont,
                customHeaderBg: customHeaderBg,
                customSectionStyle: customSectionStyle,
                customBorderStyle: customBorderStyle,
              };
              setPreview(p);
            }}
              className="px-4 py-2.5 bg-emerald-500 text-white rounded-xl text-sm font-semibold hover:bg-emerald-600 flex items-center gap-2">
              <Eye className="w-4 h-4" />Preview & Print
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // ── VIEW: My Papers ────────────────────────────────────────────────────────
  const filteredPapers = papers.filter(p => {
    if (paperFilterSub !== 'All' && p.subject !== paperFilterSub) return false;
    if (paperSearch && !p.title.toLowerCase().includes(paperSearch.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    if (paperSort === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (paperSort === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (paperSort === 'marks') return b.questions.reduce((s, q) => s + q.marks, 0) - a.questions.reduce((s, q) => s + q.marks, 0);
    if (paperSort === 'questions') return b.questions.length - a.questions.length;
    return 0;
  });

  const MyPapersView = () => (
    <div className="p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>My Papers <span className="text-gray-400 font-normal">({papers.length})</span></h2>
        {isAdmin && papers.length > 0 && (
          <div className="flex items-center gap-2">
            <button onClick={() => {
              const blob = new Blob([JSON.stringify(papers, null, 2)], { type: 'application/json' });
              const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ge_papers_backup.json'; a.click();
            }} className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1 ${isDark ? 'border-slate-600 text-gray-300 hover:bg-slate-700' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
              <Download className="w-3.5 h-3.5" /> Export DB
            </button>
            <label className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1 bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100`}>
              <UploadCloud className="w-3.5 h-3.5" /> Import JSON
              <input type="file" className="hidden" accept=".json" onChange={e => {
                const f = e.target.files?.[0]; if (!f) return;
                const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result as string); setPapers(d); savePapers(d); alert('Imported ' + d.length + ' papers'); } catch { alert('Invalid file'); } }; r.readAsText(f);
              }} />
            </label>
          </div>
        )}
      </div>

      {isAdmin && papers.length > 0 && (
        <div className="grid md:grid-cols-3 gap-3 mb-2">
          <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${card}`}>
            <Search className="w-4 h-4 text-gray-400" />
            <input value={paperSearch} onChange={e => setPaperSearch(e.target.value)} placeholder="Search papers by title..."
              className={`flex-1 text-sm outline-none ${isDark ? 'bg-transparent text-white placeholder-slate-400' : 'bg-transparent'}`} />
          </div>
          <select value={paperFilterSub} onChange={e => setPaperFilterSub(e.target.value)}
            className={`rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`}>
            <option value="All">All Subjects</option>
            {Array.from(new Set(papers.map(p => p.subject))).map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={paperSort} onChange={e => setPaperSort(e.target.value as any)}
            className={`rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-indigo-400 ${input}`}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="marks">Highest Marks</option>
            <option value="questions">Most Questions</option>
          </select>
        </div>
      )}

      {papers.length === 0 ? (
        <div className={`text-center py-16 rounded-2xl border-2 border-dashed ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
          <FolderOpen className="w-12 h-12 mx-auto mb-3 text-gray-400" />
          <p className={`font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>No papers saved yet</p>
          <p className={`text-sm mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Create a paper and save it — it will appear here.</p>
          <button onClick={() => setView('create')} className="mt-4 px-5 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700">
            Create Paper
          </button>
        </div>
      ) : filteredPapers.length === 0 ? (
        <p className={`text-center py-12 text-sm italic ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No papers match your search and filters.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredPapers.map(p => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className={`rounded-2xl border p-5 ${card}`}>
              <div className={`h-1 rounded-full mb-4 ${p.template === 'cbse' ? 'bg-blue-500' : p.template === 'hsc' ? 'bg-orange-500' : p.template === 'jee' ? 'bg-purple-500' : p.template === 'custom' ? 'bg-pink-500' : 'bg-green-500'}`} />
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{p.title}</h3>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{p.subject} · {p.exam} · Class {p.class}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${isDark ? 'bg-slate-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                  {p.template.toUpperCase()}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[{ icon: FileText, v: p.questions.length, l: 'Questions' }, { icon: Hash, v: p.questions.reduce((s, q) => s + q.marks, 0), l: 'Marks' }, { icon: Clock, v: `${p.duration}m`, l: 'Duration' }].map(s => (
                  <div key={s.l} className={`text-center p-2 rounded-xl ${isDark ? 'bg-slate-700' : 'bg-gray-50'}`}>
                    <p className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{s.v}</p>
                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{s.l}</p>
                  </div>
                ))}
              </div>
              <p className={`text-xs mb-3 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Saved {new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              <div className="flex gap-2">
                <button onClick={() => setPreview(p)} className="flex-1 py-2 bg-indigo-600 text-white text-xs rounded-lg hover:bg-indigo-700 flex items-center justify-center gap-1 font-medium">
                  <Eye className="w-3.5 h-3.5" />Preview
                </button>
                <button onClick={() => loadPaperToDraft(p)} className={`flex-1 py-2 text-xs rounded-lg flex items-center justify-center gap-1 font-medium border ${isDark ? 'border-slate-600 text-gray-300 hover:bg-slate-700' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
                  <PenTool className="w-3.5 h-3.5" />Edit
                </button>
                <button onClick={() => duplicatePaper(p)} className={`py-2 px-3 text-xs rounded-lg border ${isDark ? 'border-slate-600 text-gray-400 hover:bg-slate-700' : 'border-gray-300 text-gray-500 hover:bg-gray-50'}`}>
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => deletePaper(p.id)} className="py-2 px-3 text-xs rounded-lg border border-red-300 text-red-500 hover:bg-red-50">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  // ── Custom Template Settings ─────────────────────────────────────────────

  // ── VIEW: Templates ────────────────────────────────────────────────────────
  const TemplatesView = () => (
    <div className="p-6 space-y-4">
      <h2 className={`text-xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
        Paper Templates
        {isAdmin && <span className="px-2 py-0.5 text-xs font-semibold bg-indigo-100 text-indigo-700 rounded-lg">Admin Managed</span>}
      </h2>
      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Select a template to apply to your current paper or when generating a new one.</p>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TEMPLATES.filter(t => isAdmin || t.id !== 'custom').map(t => (
          <motion.div key={t.id} whileHover={{ y: -2 }} onClick={() => setPaperMeta(m => ({ ...m, template: t.id }))}
            className={`rounded-2xl border p-5 cursor-pointer transition-all ${card} ${paperMeta.template === t.id ? 'ring-2 ring-indigo-500 shadow-md' : 'opacity-90 hover:opacity-100'}`}>
            <div className={`h-20 rounded-xl bg-gradient-to-br ${t.color} mb-4 flex items-center justify-center`}>
              {t.id === 'custom' ? <Palette className="w-8 h-8 text-white" /> : <FileText className="w-8 h-8 text-white" />}
            </div>
            <div className="flex items-center justify-between mb-2">
              <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{t.name}</h3>
              {paperMeta.template === t.id && <CheckCircle className="w-5 h-5 text-indigo-500" />}
            </div>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{t.desc}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {t.tags.map(f => (
                <span key={f} className={`text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-slate-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>{f}</span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Custom Template Designer — shown only when 'custom' is selected and user is admin */}
      {isAdmin && paperMeta.template === 'custom' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl border p-5 space-y-5 ${card}`}>
          <div className="flex items-center gap-2 mb-1">
            <Palette className={`w-5 h-5 ${isDark ? 'text-pink-400' : 'text-pink-600'}`} />
            <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Custom Template Designer</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Font Family</label>
              <select value={customFont} onChange={e => setCustomFont(e.target.value)}
                className={`w-full rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-pink-400 ${input}`}>
                {['serif', 'sans-serif', 'monospace', 'Georgia', 'Times New Roman', 'Arial', 'Verdana', 'Courier New'].map(f =>
                  <option key={f} value={f}>{f}</option>
                )}
              </select>
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Header Background Color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={customHeaderBg} onChange={e => setCustomHeaderBg(e.target.value)}
                  className="w-10 h-10 rounded-lg border-0 cursor-pointer" />
                <input type="text" value={customHeaderBg} onChange={e => setCustomHeaderBg(e.target.value)}
                  className={`flex-1 rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-pink-400 ${input}`} />
              </div>
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Section Numbering</label>
              <select value={customSectionStyle} onChange={e => setCustomSectionStyle(e.target.value as any)}
                className={`w-full rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-pink-400 ${input}`}>
                <option value="numbered">Numbered (Section 1, 2, 3)</option>
                <option value="lettered">Lettered (Section A, B, C)</option>
                <option value="plain">Plain (no section headers)</option>
              </select>
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Paper Border</label>
              <select value={customBorderStyle} onChange={e => setCustomBorderStyle(e.target.value as any)}
                className={`w-full rounded-xl px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-pink-400 ${input}`}>
                <option value="solid">Solid Border</option>
                <option value="double">Double Border</option>
                <option value="none">No Border</option>
              </select>
            </div>
          </div>
          {/* Live Mini Preview */}
          <div>
            <p className={`text-xs font-medium mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Live Preview</p>
            <div className="bg-white rounded-xl p-4 shadow-inner" style={{ fontFamily: customFont, border: customBorderStyle === 'double' ? '4px double #333' : customBorderStyle === 'solid' ? '2px solid #333' : 'none' }}>
              <div className="text-center pb-2 mb-2" style={{ borderBottom: '2px solid #333', backgroundColor: customHeaderBg + '15' }}>
                <p className="text-sm font-bold text-gray-900 uppercase">{settings.school || 'Your School Name'}</p>
                <p className="text-xs text-gray-600 mt-0.5">Model Question Paper</p>
              </div>
              <p className="text-xs text-gray-700">
                {customSectionStyle === 'numbered' ? 'Section 1' : customSectionStyle === 'lettered' ? 'Section A' : ''}
                {customSectionStyle !== 'plain' && ' — '} Multiple Choice Questions
              </p>
              <p className="text-xs text-gray-500 mt-1">Q1. Sample question text here...</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );

  // ── Logo Upload Handler ──────────────────────────────────────────────────
  const logoInputRef = useRef<HTMLInputElement>(null);
  const handleLogoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert('Logo must be under 2 MB'); return; }
    const reader = new FileReader();
    reader.onload = () => setSettings(s => ({ ...s, logoUrl: reader.result as string }));
    reader.readAsDataURL(file);
  }, []);

  // ── VIEW: Settings ─────────────────────────────────────────────────────────
  const SettingsView = () => (
    <div className="p-6 space-y-4 max-w-xl">
      <h2 className={`text-xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
        Settings
        {isAdmin && <span className="px-2 py-0.5 text-xs font-semibold bg-indigo-100 text-indigo-700 rounded-lg">Admin Configuration</span>}
      </h2>

      {/* Logo Upload Card (Admin Only) */}
      {isAdmin && (
        <div className={`rounded-2xl border p-5 ${card}`}>
          <h3 className={`font-bold mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
            <Image className="w-4 h-4 text-indigo-500" /> Institution Logo
          </h3>
          <p className={`text-xs mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Upload your school / institute logo (PNG, JPG — max 2 MB). It will appear on printed papers.</p>
          <div className="flex items-center gap-4">
            {settings.logoUrl ? (
              <div className="relative">
                <img src={settings.logoUrl} alt="Logo" className="h-20 w-20 object-contain rounded-xl border border-gray-200 bg-white p-1" />
                <button onClick={() => setSettings(s => ({ ...s, logoUrl: '' }))}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 shadow-md">
                  ×
                </button>
              </div>
            ) : (
              <div onClick={() => logoInputRef.current?.click()}
                className={`h-20 w-20 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/5 transition-colors ${isDark ? 'border-slate-600 bg-slate-800/50' : 'border-gray-300 bg-gray-50/50'}`}>
                <UploadCloud className="w-6 h-6 text-gray-400 mb-1" />
                <span className="text-xs text-gray-400 font-medium">Upload</span>
              </div>
            )}
            <div className="flex-1">
              <button onClick={() => logoInputRef.current?.click()}
                className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 border transition-all ${isDark ? 'border-slate-600 text-gray-300 hover:bg-slate-700' : 'border-gray-300 text-gray-700 hover:bg-white shadow-sm'}`}>
                <Upload className="w-4 h-4" />{settings.logoUrl ? 'Change Logo (Click here)' : 'Browse Files'}
              </button>
            </div>
          </div>
          <input ref={logoInputRef} type="file" accept="image/png,image/jpeg,image/svg+xml" className="hidden" onChange={handleLogoUpload} />
        </div>
      )}

      {/* General Settings */}
      <div className={`rounded-2xl border p-5 space-y-4 ${card}`}>
        <h3 className={`font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-800'}`}>General Settings</h3>
        {[
          { label: 'Institution Name', key: 'school', type: 'text', placeholder: 'e.g. Grow Educators' },
          { label: 'Watermark Text', key: 'watermark', type: 'text', placeholder: 'CONFIDENTIAL' },
          { label: 'Default Duration (min)', key: 'defaultDuration', type: 'number', placeholder: '180' },
        ].map(f => (
          <div key={f.key}>
            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{f.label}</label>
            <input type={f.type} placeholder={f.placeholder} value={(settings as any)[f.key]}
              onChange={e => setSettings(s => ({ ...s, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value }))}
              className={`w-full rounded-xl px-4 py-2.5 border outline-none focus:ring-2 focus:ring-indigo-400 text-sm ${input}`} />
          </div>
        ))}

        {/* Default Subject Dropdown */}
        <div>
          <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Default Subject</label>
          <select value={settings.defaultSubject} onChange={e => setSettings(s => ({ ...s, defaultSubject: e.target.value }))}
            className={`w-full rounded-xl px-4 py-2.5 border outline-none focus:ring-2 focus:ring-indigo-400 text-sm ${input}`}>
            {ALL_SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Default Exam */}
        <div>
          <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Default Exam</label>
          <select value={settings.defaultExam} onChange={e => setSettings(s => ({ ...s, defaultExam: e.target.value }))}
            className={`w-full rounded-xl px-4 py-2.5 border outline-none focus:ring-2 focus:ring-indigo-400 text-sm ${input}`}>
            {['JEE', 'NEET', 'MHT-CET', 'SSC', 'HSC', 'CBSE', 'ICSE', 'State Board', 'Custom'].map(e => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>

        {/* Default Class */}
        <div>
          <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Default Class</label>
          <select value={settings.defaultClass} onChange={e => setSettings(s => ({ ...s, defaultClass: e.target.value }))}
            className={`w-full rounded-xl px-4 py-2.5 border outline-none focus:ring-2 focus:ring-indigo-400 text-sm ${input}`}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'Degree', 'PG'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Default Instructions</label>
          <textarea rows={5} value={settings.defaultInstructions}
            onChange={e => setSettings(s => ({ ...s, defaultInstructions: e.target.value }))}
            className={`w-full rounded-xl px-4 py-2.5 border outline-none focus:ring-2 focus:ring-indigo-400 text-sm resize-y ${input}`} />
        </div>
        <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }}
          className={`w-full py-3 rounded-xl text-white font-semibold transition-all ${saved ? 'bg-green-500' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
          {saved ? '✓ Settings Saved' : 'Save Settings'}
        </button>
      </div>
    </div>
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className={`flex h-[calc(100vh-64px)] overflow-hidden ${bg}`}>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex flex-col w-56 shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setSidebar(false)} />
            <motion.div initial={{ x: -224 }} animate={{ x: 0 }} exit={{ x: -224 }}
              className="absolute left-0 top-0 bottom-0 w-56">
              <Sidebar />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Top Bar */}
        <div className={`lg:hidden flex items-center gap-3 px-4 py-3 border-b ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}`}>
          <button onClick={() => setSidebar(true)} className={isDark ? 'text-gray-300' : 'text-gray-700'}>
            <Menu className="w-5 h-5" />
          </button>
          <span className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {navItems.find(n => n.id === view)?.label}
          </span>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div key={view} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: .15 }}>
              {view === 'dashboard' && <DashboardView />}
              {view === 'bank' && <BankView />}
              {view === 'create' && <CreateView />}
              {view === 'mypapers' && <MyPapersView />}
              {view === 'templates' && <TemplatesView />}
              {view === 'settings' && <SettingsView />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Print Modal */}
      {previewPaper && <PrintModal paper={previewPaper} onClose={() => setPreview(null)} logoUrl={settings.logoUrl} />}
    </div>
  );
}
