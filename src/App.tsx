import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import Footer from './components/Footer';
import FloatingButtons from './components/FloatingButtons';
import ChatBot from './components/ChatBot';
import ForgotPassword from "./pages/ForgotPassword";
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import About from './pages/About';
import Courses from './pages/Courses';
import Store from './pages/Store';
import StudyMaterial from './pages/StudyMaterial';
import Quiz from './pages/Quiz';
import Forum from './pages/Forum';
import Career from './pages/Career';
import Results from './pages/Results';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Admin from './pages/Admin';
import TeacherDashboard from './pages/TeacherDashboard';
import PDFTools from './pages/PDFTools';
import LiveClasses from './pages/LiveClasses';
import TestSeries from './pages/TestSeries';
import DPP from './pages/DPP';
import Blog from './pages/Blog';
import ArticleDetail from './pages/ArticleDetail';
import PaperSetter from './pages/PaperSetter';

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          <Routes>
            {/* Admin Route - No Header/Footer */}
            <Route path="/admin" element={<Admin />} />

            {/* Teacher Route - No Header/Footer */}
            <Route path="/teacher-dashboard" element={<TeacherDashboard />} />

            {/* Auth Routes - No Header/Footer */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* All other routes with Header and Footer */}
            <Route
              path="/*"
              element={
                <>
                  <Header />
                  <main className="flex-1">
                    <Routes>
                   
                      <Route path="/" element={<Home />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/courses" element={<Courses />} />
                      <Route path="/courses/:id" element={<Courses />} />
                      <Route path="/store" element={<Store />} />
                      <Route path="/study-material" element={<StudyMaterial />} />
                      <Route path="/quiz" element={<Quiz />} />
                      <Route path="/quiz/:id" element={<Quiz />} />
                      <Route path="/forum" element={<Forum />} />
                      <Route path="/career" element={<Career />} />
                      <Route path="/results" element={<Results />} />
                      <Route path="/gallery" element={<Gallery />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/pdf-tools" element={<PDFTools />} />
                      <Route path="/live-classes" element={<LiveClasses />} />
                      <Route path="/test-series" element={<TestSeries />} />
                      <Route path="/dpp" element={<DPP />} />
                      <Route path="/blog" element={<Blog />} />
                      <Route path="/blog/:slug" element={<ArticleDetail />} />
                      <Route path="/paper-setter" element={<PaperSetter />} />
                      <Route path="*" element={<Home />} />
                    </Routes>
                  </main>
                  <Footer />
                  <FloatingButtons />
                  <ChatBot />
                  <ScrollToTop />
                </>
              }
            />
          </Routes>
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;



