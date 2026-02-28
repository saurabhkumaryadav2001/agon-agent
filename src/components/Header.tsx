import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ShoppingCart, User, Shield, Briefcase, ChevronDown, Sun, Moon, Trash2, MinusCircle, PlusCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { user, isAuthenticated, cart, cartTotal, removeFromCart, updateCartQuantity, clearCart, logout, apiUrl } = useApp();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const moreRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About' },
    { path: '/courses', label: 'Courses' },
    { path: '/live-classes', label: 'Live Classes' },
    { path: '/test-series', label: 'Test Series' },
    { path: '/dpp', label: 'DPP' },
    { path: '/study-material', label: 'Study Material' },
    { path: '/store', label: 'Store' },
    { path: '/quiz', label: 'Quiz' },
    { path: '/forum', label: 'Forum' },
    { path: '/blog', label: 'Blog' },
    { path: '/career', label: 'Career' },
    { path: '/results', label: 'Results' },
    { path: '/gallery', label: 'Gallery' },
    { path: '/pdf-tools', label: 'PDF Tools' },
    { path: '/paper-setter', label: 'Paper Setter' },
    { path: '/contact', label: 'Contact' },
  ];

  const isActive = (path: string) => location.pathname === path;
  const isAdmin = user?.role === 'super-admin';
  const isTeacher = user?.role === 'teacher';

  const primaryLinks = navLinks.slice(0, 6);
  const moreLinks = navLinks.slice(6);

  // Close "More" dropdown and cart on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false);
      }
      if (cartRef.current && !cartRef.current.contains(e.target as Node)) {
        setIsCartOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close cart on route change
  useEffect(() => {
    setIsCartOpen(false);
  }, [location.pathname]);

  return (
    <header className={`sticky top-0 z-50 shadow-md transition-colors ${isDark ? 'bg-slate-900 border-b border-slate-700' : 'bg-white'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img
              src="/logo.png"
              alt="Grow Educators"
              className="h-12 w-auto"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            {primaryLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive(link.path)
                    ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30'
                    : isDark
                      ? 'text-gray-300 hover:text-emerald-400 hover:bg-slate-800'
                      : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                  }`}
              >
                {link.label}
              </Link>
            ))}

            {/* More dropdown for remaining links */}
            {moreLinks.length > 0 && (
              <div ref={moreRef} className="relative">
                <button
                  onClick={() => setIsMoreOpen(!isMoreOpen)}
                  className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${moreLinks.some((l) => isActive(l.path))
                      ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30'
                      : isDark
                        ? 'text-gray-300 hover:text-emerald-400 hover:bg-slate-800'
                        : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                    }`}
                >
                  More
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isMoreOpen ? 'rotate-180' : ''}`} />
                </button>
                {isMoreOpen && (
                  <div className={`absolute top-full right-0 mt-1 w-48 rounded-lg shadow-lg border py-1 z-50 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                    {moreLinks.map((link) => (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setIsMoreOpen(false)}
                        className={`block px-4 py-2 text-sm font-medium transition-all ${isActive(link.path)
                            ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30'
                            : isDark
                              ? 'text-gray-300 hover:text-emerald-400 hover:bg-slate-700'
                              : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                          }`}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </nav>

          {/* Right Section */}
          <div className="flex items-center space-x-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-all ${isDark ? 'text-yellow-400 hover:bg-slate-800' : 'text-gray-700 hover:bg-gray-100'}`}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Cart */}
            <div ref={cartRef} className="relative">
              <button
                onClick={() => setIsCartOpen(!isCartOpen)}
                className={`relative p-2 transition-colors ${isDark ? 'text-gray-300 hover:text-emerald-400' : 'text-gray-700 hover:text-emerald-600'}`}
              >
                <ShoppingCart className="w-5 h-5" />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 text-white text-xs rounded-full flex items-center justify-center">
                    {cart.length}
                  </span>
                )}
              </button>

              {/* Cart Dropdown */}
              {isCartOpen && (
                <div className={`absolute top-full right-0 mt-2 w-80 sm:w-96 rounded-xl shadow-2xl border z-50 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                  {/* Header */}
                  <div className={`flex items-center justify-between px-4 py-3 border-b ${isDark ? 'border-slate-700' : 'border-gray-100'}`}>
                    <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Cart ({cart.length})
                    </h3>
                    {cart.length > 0 && (
                      <button
                        onClick={() => { if (confirm('Remove all items from cart?')) clearCart(); }}
                        className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" /> Clear All
                      </button>
                    )}
                  </div>

                  {/* Cart Items */}
                  {cart.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <ShoppingCart className={`w-10 h-10 mx-auto mb-2 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Your cart is empty</p>
                      <button
                        onClick={() => { setIsCartOpen(false); navigate('/store'); }}
                        className="mt-3 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                      >
                        Browse Store
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="max-h-72 overflow-y-auto">
                        {cart.map((item) => (
                          <div key={item.book.id} className={`flex items-center gap-3 px-4 py-3 border-b last:border-b-0 ${isDark ? 'border-slate-700' : 'border-gray-50'}`}>
                            {/* Book Image */}
                            <img
                              src={item.book.image?.startsWith('/uploads/') ? `${apiUrl.replace('/api', '')}${item.book.image}` : item.book.image}
                              alt={item.book.title}
                              className="w-12 h-12 object-cover rounded-lg shrink-0"
                            />
                            {/* Details */}
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-semibold truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{item.book.title}</p>
                              <p className="text-xs text-emerald-600 font-medium">₹{item.book.price} x {item.quantity} = ₹{(item.book.price * item.quantity).toLocaleString()}</p>
                              {/* Quantity Controls */}
                              <div className="flex items-center gap-1.5 mt-1">
                                <button
                                  onClick={() => updateCartQuantity(item.book.id, item.quantity - 1)}
                                  className={`p-0.5 rounded transition-colors ${isDark ? 'text-gray-400 hover:text-emerald-400' : 'text-gray-400 hover:text-emerald-600'}`}
                                >
                                  <MinusCircle className="w-4 h-4" />
                                </button>
                                <span className={`text-xs font-bold w-5 text-center ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{item.quantity}</span>
                                <button
                                  onClick={() => updateCartQuantity(item.book.id, item.quantity + 1)}
                                  className={`p-0.5 rounded transition-colors ${isDark ? 'text-gray-400 hover:text-emerald-400' : 'text-gray-400 hover:text-emerald-600'}`}
                                >
                                  <PlusCircle className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                            {/* Remove Button */}
                            <button
                              onClick={() => removeFromCart(item.book.id)}
                              className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors shrink-0"
                              title="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Footer */}
                      <div className={`px-4 py-3 border-t ${isDark ? 'border-slate-700' : 'border-gray-100'}`}>
                        <div className="flex justify-between items-center mb-3">
                          <span className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Total</span>
                          <span className="text-lg font-bold text-emerald-600">₹{cartTotal.toLocaleString()}</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => { setIsCartOpen(false); navigate('/store'); }}
                            className={`flex-1 py-2 text-sm font-medium rounded-lg border transition-colors ${isDark ? 'border-slate-600 text-gray-300 hover:bg-slate-700' : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                              }`}
                          >
                            View Store
                          </button>
                          <button
                            onClick={() => { setIsCartOpen(false); navigate('/store?checkout=true'); }}
                            className="flex-1 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
                          >
                            Checkout
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* User Menu */}
            {isAuthenticated ? (
              <div className="hidden sm:flex items-center space-x-3">
                {/* Admin Link */}
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-800 transition-colors"
                  >
                    <Shield className="w-4 h-4" />
                    <span className="text-sm font-medium hidden xl:block">Admin</span>
                  </Link>
                )}

                {/* Teacher Link */}
                {isTeacher && (
                  <Link
                    to="/teacher-dashboard"
                    className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span className="text-sm font-medium hidden xl:block">Teacher</span>
                  </Link>
                )}

                {/* Profile */}
                <Link
                  to="/dashboard"
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-800' : 'hover:bg-gray-100'}`}
                >
                  <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span className={`text-sm font-medium hidden xl:block ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    {user?.name?.split(' ')[0]}
                  </span>
                </Link>
              </div>
            ) : (
              <div className="hidden sm:flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-emerald-500 to-teal-600 rounded-lg hover:shadow-lg transition-all"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`lg:hidden p-2 transition-colors ${isDark ? 'text-gray-300 hover:text-emerald-400' : 'text-gray-700 hover:text-emerald-600'}`}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className={`lg:hidden border-t ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white'}`}>
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMenuOpen(false)}
                className={`block px-4 py-2 rounded-lg text-sm font-medium transition-all ${isActive(link.path)
                    ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30'
                    : isDark
                      ? 'text-gray-300 hover:text-emerald-400 hover:bg-slate-800'
                      : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                  }`}
              >
                {link.label}
              </Link>
            ))}

            {!isAuthenticated && (
              <div className={`pt-3 border-t mt-3 space-y-2 ${isDark ? 'border-slate-700' : ''}`}>
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="block w-full text-center px-4 py-2 text-sm font-medium text-emerald-600 border border-emerald-600 rounded-lg"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="block w-full text-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-emerald-500 to-teal-600 rounded-lg"
                >
                  Register
                </Link>
              </div>
            )}

            {isAuthenticated && (
              <div className={`pt-3 border-t mt-3 ${isDark ? 'border-slate-700' : ''}`}>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setIsMenuOpen(false)}
                    className={`block px-4 py-2 text-sm font-medium rounded-lg mb-2 ${isDark ? 'text-white bg-slate-700' : 'text-gray-900 bg-gray-100'}`}
                  >
                    Admin Panel
                  </Link>
                )}
                {isTeacher && (
                  <Link
                    to="/teacher-dashboard"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg mb-2 hover:bg-purple-700"
                  >
                    Teacher Dashboard
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  onClick={() => setIsMenuOpen(false)}
                  className={`block px-4 py-2 text-sm font-medium ${isDark ? 'text-gray-300 hover:text-emerald-400' : 'text-gray-700 hover:text-emerald-600'}`}
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setIsMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
