import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, ShoppingCart, Plus, BookOpen, Tag, Upload, Camera, X, CreditCard, MapPin, 
  User, Phone, Mail, CheckCircle, Trash2, PlusCircle, MinusCircle,
  SlidersHorizontal, Star, AlertTriangle, Package, ArrowUpDown, ShoppingBag,
  TrendingUp, DollarSign, Users, ArrowRight, Sparkles, Shield, Clock, Award, Wallet
} from 'lucide-react';
import { useApp } from '../context/AppContext';

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

interface Book {
  id: string;
  _id?: string;
  productId?: string;
  title: string;
  author: string;
  price: number;
  originalPrice?: number;
  category: string;
  standard?: string;
  condition?: string;
  quantity?: number;
  soldCount?: number;
  lowStockThreshold?: number;
  image?: string;
  description?: string;
  rating?: number;
  type?: string;
  status?: string;
}

export default function Store() {
  const { books, cart, cartTotal, addToCart, removeFromCart, updateCartQuantity, clearCart, token, isAuthenticated, apiUrl, fetchOrders, fetchBooks, user } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // UI State
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy');
  const [showSellForm, setShowSellForm] = useState(false);
  const [showActivationPrompt, setShowActivationPrompt] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [razorpayKeyId, setRazorpayKeyId] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  // Book Detail Modal State
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [showBookDetail, setShowBookDetail] = useState(false);
  const [bookDetailLoading, setBookDetailLoading] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Handle checkout query parameter from header cart
  useEffect(() => {
    if (searchParams.get('checkout') === 'true' && cart.length > 0) {
      setShowCheckout(true);
      // Clear the query parameter
      setSearchParams({});
    }
  }, [searchParams, cart.length, setSearchParams]);

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStandard, setSelectedStandard] = useState('All');
  const [selectedCondition, setSelectedCondition] = useState('All');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 3000]);
  const [sortBy, setSortBy] = useState('newest');
  const [showInStockOnly, setShowInStockOnly] = useState(true);

  // Filter Options
  const categories = ['All', 'Competitive', 'Boards', 'Reference', 'Guide'];
  const standards = ['All', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th', 'JEE', 'NEET', 'UPSC'];
  const conditions = ['All', 'New', 'Like New', 'Good', 'Old'];
  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'price_low', label: 'Price: Low to High' },
    { value: 'price_high', label: 'Price: High to Low' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'rating', label: 'Highest Rated' },
  ];

  // Load Razorpay script + refresh books on mount
  useEffect(() => {
    fetchBooks(); // Always get fresh book data when store page loads
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    fetch(`${apiUrl}/config/razorpay`)
      .then((r) => r.json())
      .then((d) => setRazorpayKeyId(d.keyId))
      .catch(() => {});
  }, [apiUrl]);

  // Show toast helper
  const showToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Filter books - show buy books and approved sell books
  const buyBooks = books.filter((book: any) => 
    (book.type === 'buy' || !book.type || (book.type === 'sell' && book.status === 'approved'))
  );
  const filteredBooks = buyBooks.filter((book: Book) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = book.title.toLowerCase().includes(searchLower) ||
                         book.author.toLowerCase().includes(searchLower) ||
                         (book.productId?.toLowerCase().includes(searchLower));
    const matchesCategory = selectedCategory === 'All' || book.category === selectedCategory;
    const matchesStandard = selectedStandard === 'All' || book.standard === selectedStandard;
    const matchesCondition = selectedCondition === 'All' || book.condition === selectedCondition;
    const matchesPrice = book.price >= priceRange[0] && book.price <= priceRange[1];
    const matchesStock = !showInStockOnly || (book.quantity ?? 1) > 0;
    return matchesSearch && matchesCategory && matchesStandard && matchesCondition && matchesPrice && matchesStock;
  });

  // Sort books
  const sortedBooks = [...filteredBooks].sort((a: Book, b: Book) => {
    switch (sortBy) {
      case 'price_low': return a.price - b.price;
      case 'price_high': return b.price - a.price;
      case 'popular': return (b.soldCount || 0) - (a.soldCount || 0);
      case 'rating': return (b.rating || 0) - (a.rating || 0);
      default: return 0;
    }
  });

  // Calculate discount percentage
  const getDiscount = (price: number, originalPrice?: number) => {
    if (!originalPrice || originalPrice <= price) return 0;
    return Math.round(((originalPrice - price) / originalPrice) * 100);
  };

  // Check if book is low stock
  const isLowStock = (book: Book) => {
    const qty = book.quantity ?? 1;
    const threshold = book.lowStockThreshold ?? 5;
    return qty > 0 && qty <= threshold;
  };

  // Check if book is out of stock
  const isOutOfStock = (book: Book) => (book.quantity ?? 1) <= 0;

  // Handle add to cart with validation
  const handleAddToCart = (book: Book) => {
    if (!isAuthenticated) {
      showToast('Please login to add items to cart', 'warning');
      return;
    }
    
    if (isOutOfStock(book)) {
      showToast('This book is out of stock', 'error');
      return;
    }

    const cartItem = cart.find(item => item.book.id === book.id || item.book._id === book._id);
    const currentQty = cartItem ? cartItem.quantity : 0;
    const availableQty = book.quantity ?? 1;

    if (currentQty >= availableQty) {
      showToast(`Only ${availableQty} copies available`, 'warning');
      return;
    }

    addToCart(book as any);
    showToast(`"${book.title}" added to cart!`, 'success');
  };

  // Sell form state
  const [sellForm, setSellForm] = useState({
    title: '', author: '', mrp: '', price: '', category: '', standard: '', condition: 'Like New', description: '',
  });
  const [sellImages, setSellImages] = useState<{ front: File | null; back: File | null; mrpPage: File | null }>({
    front: null, back: null, mrpPage: null,
  });
  const [sellImagePreviews, setSellImagePreviews] = useState<{ front: string | null; back: string | null; mrpPage: string | null }>({
    front: null, back: null, mrpPage: null,
  });
  const [extraImages, setExtraImages] = useState<File[]>([]);
  const [extraImagePreviews, setExtraImagePreviews] = useState<string[]>([]);
  const [sellSubmitting, setSellSubmitting] = useState(false);
  const [sellSuccess, setSellSuccess] = useState(false);

  // Checkout form state
  const [checkoutForm, setCheckoutForm] = useState({
    name: '', email: '', phone: '', address: '', city: '', state: '', pincode: '', paymentMethod: 'razorpay',
  });

  // Price calculation helpers
  const calculateListingPrice = (mrp: number, condition: string, customPrice?: number): number => {
    switch (condition) {
      case 'Like New': return Math.round(mrp * 0.60);
      case 'Good': return Math.round(mrp * 0.40);
      case 'Old': return Math.round(mrp * 0.30);
      case 'New': return customPrice && customPrice <= mrp ? customPrice : mrp;
      default: return 0;
    }
  };

  const mrpNum = Number(sellForm.mrp) || 0;
  const customPriceNum = Number(sellForm.price) || 0;
  const calculatedPrice = calculateListingPrice(mrpNum, sellForm.condition, customPriceNum);
  const sellerEarnings = Math.round(calculatedPrice * 0.75 * 100) / 100;
  const platformCut = Math.round(calculatedPrice * 0.25 * 100) / 100;

  // Check seller activation before opening sell form
  const handleStartSelling = () => {
    if (!isAuthenticated) {
      showToast('Please login to sell books', 'warning');
      return;
    }
    if (!user?.sellerActivated) {
      setShowActivationPrompt(true);
      return;
    }
    setShowSellForm(true);
  };

  // Open book detail modal
  const openBookDetail = async (book: Book) => {
    setBookDetailLoading(true);
    setShowBookDetail(true);
    setActiveImageIndex(0);
    try {
      const res = await fetch(`${apiUrl}/books/${book._id || book.id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedBook(data);
      } else {
        setSelectedBook(book);
      }
    } catch {
      setSelectedBook(book);
    }
    setBookDetailLoading(false);
  };

  // Build image array for detail modal
  const getBookImages = (book: any): { url: string; label: string }[] => {
    if (!book) return [];
    const imgs: { url: string; label: string }[] = [];
    const resolveUrl = (path: string) =>
      path.startsWith('/uploads/') ? `${apiUrl.replace('/api', '')}${path}` : path;
    if (book.image) imgs.push({ url: resolveUrl(book.image), label: 'Front Cover' });
    if (book.images) {
      if (book.images.back) imgs.push({ url: resolveUrl(book.images.back), label: 'Back Cover' });
      if (book.images.mrpPage) imgs.push({ url: resolveUrl(book.images.mrpPage), label: 'MRP Page' });
      if (book.images.extra && Array.isArray(book.images.extra)) {
        book.images.extra.forEach((path: string, idx: number) => {
          if (path) imgs.push({ url: resolveUrl(path), label: `Photo ${idx + 1}` });
        });
      }
    }
    return imgs;
  };

  // Image upload handler - 2MB limit
  const handleSellImageChange = (type: 'front' | 'back' | 'mrpPage', file: File | null) => {
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast('Image must be less than 2MB. Please compress it before uploading.', 'error');
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
        showToast('Only JPG/PNG images are allowed', 'error');
        return;
      }
      setSellImages(prev => ({ ...prev, [type]: file }));
      const reader = new FileReader();
      reader.onloadend = () => setSellImagePreviews(prev => ({ ...prev, [type]: reader.result as string }));
      reader.readAsDataURL(file);
    } else {
      setSellImages(prev => ({ ...prev, [type]: null }));
      setSellImagePreviews(prev => ({ ...prev, [type]: null }));
    }
  };

  // Extra images handler - up to 5 additional images, 2MB each
  const handleExtraImageAdd = (files: FileList | null) => {
    if (!files) return;
    const remaining = 5 - extraImages.length;
    if (remaining <= 0) {
      showToast('Maximum 5 additional photos allowed', 'warning');
      return;
    }
    const newFiles: File[] = [];
    const newPreviews: string[] = [];
    Array.from(files).slice(0, remaining).forEach(file => {
      if (file.size > 2 * 1024 * 1024) {
        showToast(`"${file.name}" exceeds 2MB. Please compress it before uploading.`, 'error');
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
        showToast(`"${file.name}" is not a valid image type`, 'error');
        return;
      }
      newFiles.push(file);
    });
    if (newFiles.length === 0) return;
    // Generate previews
    newFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result as string);
        if (newPreviews.length === newFiles.length) {
          setExtraImages(prev => [...prev, ...newFiles]);
          setExtraImagePreviews(prev => [...prev, ...newPreviews]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeExtraImage = (index: number) => {
    setExtraImages(prev => prev.filter((_, i) => i !== index));
    setExtraImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSellSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please login to sell books', 'warning');
      return;
    }

    // Validate images
    if (!sellImages.front || !sellImages.back || !sellImages.mrpPage) {
      showToast('All 3 photos are required (Front, Back, MRP page)', 'error');
      return;
    }

    // Validate MRP
    if (!sellForm.mrp || Number(sellForm.mrp) <= 0) {
      showToast('Please enter a valid MRP', 'error');
      return;
    }

    // Validate custom price for New condition
    if (sellForm.condition === 'New') {
      const cp = Number(sellForm.price);
      if (!cp || cp <= 0) {
        showToast('Please enter a valid price', 'error');
        return;
      }
      if (cp > Number(sellForm.mrp)) {
        showToast('Price cannot exceed MRP', 'error');
        return;
      }
    }

    setSellSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', sellForm.title);
      formData.append('author', sellForm.author);
      formData.append('mrp', sellForm.mrp);
      formData.append('category', sellForm.category);
      formData.append('standard', sellForm.standard);
      formData.append('condition', sellForm.condition);
      formData.append('description', sellForm.description);
      if (sellForm.condition === 'New') {
        formData.append('price', sellForm.price);
      }
      formData.append('frontImage', sellImages.front);
      formData.append('backImage', sellImages.back);
      formData.append('mrpImage', sellImages.mrpPage);
      extraImages.forEach(file => {
        formData.append('extraImages', file);
      });

      const res = await fetch(`${apiUrl}/books/sell-submit`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (res.ok) {
        setSellSuccess(true);
        setSellForm({ title: '', author: '', mrp: '', price: '', category: '', standard: '', condition: 'Like New', description: '' });
        setSellImages({ front: null, back: null, mrpPage: null });
        setSellImagePreviews({ front: null, back: null, mrpPage: null });
        setExtraImages([]);
        setExtraImagePreviews([]);
        fetchBooks();
      } else {
        const err = await res.json();
        showToast(err.error || 'Failed to submit book', 'error');
      }
    } catch {
      showToast('Server error. Please try again.', 'error');
    }
    setSellSubmitting(false);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please login to place an order', 'warning');
      return;
    }
    setProcessingPayment(true);

    // Validate stock before checkout
    try {
      const stockCheck = await fetch(`${apiUrl}/books/check-stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(item => ({ bookId: item.book.id || item.book._id, quantity: item.quantity }))
        }),
      });
      
      const stockResult = await stockCheck.json();
      if (!stockResult.allAvailable) {
        const unavailable = stockResult.items.filter((i: any) => !i.available);
        showToast(unavailable[0].message, 'error');
        setProcessingPayment(false);
        return;
      }
    } catch {
      showToast('Failed to validate stock', 'error');
      setProcessingPayment(false);
      return;
    }

    const orderItems = cart.map((item) => ({
      bookId: item.book.id || item.book._id,
      title: item.book.title,
      price: item.book.price,
      quantity: item.quantity,
    }));

    const address = {
      fullName: checkoutForm.name,
      phone: checkoutForm.phone,
      address: checkoutForm.address,
      city: checkoutForm.city,
      state: checkoutForm.state,
      pincode: checkoutForm.pincode,
    };

    if (checkoutForm.paymentMethod === 'cod') {
      try {
        const res = await fetch(`${apiUrl}/orders/cod`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ items: orderItems, address, total: cartTotal }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Order failed');
        }
        setOrderPlaced(true);
        setTimeout(() => {
          clearCart();
          setOrderPlaced(false);
          setShowCheckout(false);
          fetchOrders();
          fetchBooks();
        }, 3000);
      } catch (err: any) {
        showToast(err.message || 'Failed to place order', 'error');
      }
      setProcessingPayment(false);
      return;
    }

    // Razorpay payment
    try {
      const res = await fetch(`${apiUrl}/payments/create-book-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items: orderItems, address }),
      });
      if (!res.ok) throw new Error('Failed to create order');
      const data = await res.json();

      const options = {
        key: razorpayKeyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Grow Educators Store',
        description: `Order for ${cart.length} book(s)`,
        order_id: data.orderId,
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const verifyRes = await fetch(`${apiUrl}/payments/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ ...response, type: 'book' }),
          });
          if (verifyRes.ok) {
            setOrderPlaced(true);
            setTimeout(() => {
              clearCart();
              setOrderPlaced(false);
              setShowCheckout(false);
              fetchOrders();
              fetchBooks();
            }, 3000);
          } else {
            showToast('Payment verification failed', 'error');
          }
          setProcessingPayment(false);
        },
        prefill: { name: checkoutForm.name, email: checkoutForm.email, contact: checkoutForm.phone },
        theme: { color: '#10b981' },
        modal: { ondismiss: () => setProcessingPayment(false) },
      };

      if (window.Razorpay) {
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        showToast('Payment gateway not loaded', 'error');
        setProcessingPayment(false);
      }
    } catch {
      showToast('Failed to initiate payment', 'error');
      setProcessingPayment(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedStandard('All');
    setSelectedCondition('All');
    setPriceRange([0, 3000]);
    setSortBy('newest');
  };

  const activeFiltersCount = [
    selectedCategory !== 'All',
    selectedStandard !== 'All',
    selectedCondition !== 'All',
    priceRange[0] > 0 || priceRange[1] < 3000,
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className={`fixed top-20 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-xl shadow-lg text-white font-medium flex items-center gap-2 ${
              toast.type === 'success' ? 'bg-emerald-600' : toast.type === 'error' ? 'bg-red-600' : 'bg-amber-500'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : 
             toast.type === 'error' ? <X className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Cart Button */}
      {cart.length > 0 && !showCart && !showCheckout && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => setShowCart(true)}
          className="fixed bottom-32 left-6 z-[9999] w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-2xl shadow-lg flex items-center justify-center hover:shadow-xl hover:scale-105 transition-all duration-200"
        >
          <ShoppingBag className="w-6 h-6" />
          <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-md">
            {cart.reduce((sum, item) => sum + item.quantity, 0)}
          </span>
        </motion.button>
      )}

      {/* Hero Section - Enhanced */}
      <section className="relative bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 py-16 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white rounded-full blur-3xl opacity-20"></div>
        </div>
        
        {/* Animated floating shapes */}
        <motion.div 
          animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 right-[15%] w-16 h-16 bg-white/10 rounded-2xl backdrop-blur-sm hidden lg:block"
        />
        <motion.div 
          animate={{ y: [0, 20, 0], rotate: [0, -5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-20 left-[10%] w-20 h-20 bg-white/10 rounded-full backdrop-blur-sm hidden lg:block"
        />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Badge */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }} 
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center mb-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm font-medium border border-white/20">
              <Sparkles className="w-4 h-4" />
              Trusted Marketplace for Students
              <span className="bg-yellow-400 text-yellow-900 text-xs px-2 py-0.5 rounded-full font-bold ml-1">NEW</span>
            </span>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
              Buy & Sell Books
            </h1>
            <p className="text-2xl md:text-3xl font-semibold text-emerald-200 mb-6">
              Earn More, Spend Less
            </p>
            <p className="text-lg text-white/90 max-w-2xl mx-auto mb-8">
              The student marketplace where you keep <strong className="text-yellow-300">75% of every sale</strong>. 
              List your used textbooks, reach thousands of students, and get paid fast.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button 
                whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveTab('buy')}
                className="px-8 py-4 bg-white text-emerald-700 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all inline-flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-5 h-5" /> Browse Books
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setActiveTab('sell');
                  // If user is logged in but not activated, they'll see the activation prompt when they click the form CTA
                }}
                className="px-8 py-4 bg-emerald-500/30 backdrop-blur-sm text-white font-semibold rounded-xl border-2 border-white/30 hover:bg-emerald-500/50 transition-all inline-flex items-center justify-center gap-2"
              >
                <Upload className="w-5 h-5" /> Start Selling
              </motion.button>
            </div>
          </motion.div>

          {/* Stats Section */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-16 grid grid-cols-3 gap-6 max-w-3xl mx-auto"
          >
            {[
              { icon: Users, value: '12,000+', label: 'Active Students' },
              { icon: BookOpen, value: `${books.length > 0 ? books.length.toLocaleString() : '500'}+`, label: 'Books Listed' },
              { icon: TrendingUp, value: '₹25L+', label: 'Paid to Sellers' },
            ].map((stat, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="text-center"
              >
                <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
                <p className="text-2xl md:text-3xl font-bold text-white">{stat.value}</p>
                <p className="text-emerald-200 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="bg-white py-4 border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-6 md:gap-12">
            {[
              { icon: Shield, text: 'Verified Sellers' },
              { icon: Clock, text: 'Fast Delivery' },
              { icon: Award, text: '75% Seller Earnings' },
              { icon: CreditCard, text: 'Secure Payments' },
            ].map((item, index) => (
              <motion.div 
                key={item.text}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="flex items-center gap-2 text-gray-600"
              >
                <item.icon className="w-5 h-5 text-emerald-500" />
                <span className="text-sm font-medium">{item.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="bg-white shadow-sm sticky top-0 z-40 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex">
            <button onClick={() => setActiveTab('buy')}
              className={`flex-1 py-4 text-center font-semibold transition-all border-b-3 ${
                activeTab === 'buy' ? 'border-emerald-500 text-emerald-600 bg-emerald-50/50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}>
              <div className="flex items-center justify-center space-x-2">
                <ShoppingCart className="w-5 h-5" /><span>Buy Books</span>
                <span className="hidden sm:inline-flex px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs rounded-full font-bold">
                  {sortedBooks.length}
                </span>
              </div>
            </button>
            <button onClick={() => setActiveTab('sell')}
              className={`flex-1 py-4 text-center font-semibold transition-all border-b-3 ${
                activeTab === 'sell' ? 'border-emerald-500 text-emerald-600 bg-emerald-50/50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}>
              <div className="flex items-center justify-center space-x-2">
                <Tag className="w-5 h-5" /><span>Sell Books</span>
                <span className="hidden sm:inline-flex px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full font-bold">
                  75% Profit
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {activeTab === 'buy' ? (
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Search & Sort Bar */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="text" placeholder="Search by title, author, or product ID..."
                  value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white shadow-sm"
                />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowFilters(!showFilters)}
                  className={`px-4 py-3 rounded-xl font-medium flex items-center gap-2 transition-all ${
                    showFilters || activeFiltersCount > 0 ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}>
                  <SlidersHorizontal className="w-5 h-5" />
                  Filters {activeFiltersCount > 0 && <span className="bg-white text-emerald-600 text-xs px-2 py-0.5 rounded-full font-bold">{activeFiltersCount}</span>}
                </button>
                <div className="relative">
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none px-4 py-3 pr-10 bg-white border border-gray-200 rounded-xl font-medium text-gray-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    {sortOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                  <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Filters Panel */}
            <AnimatePresence>
              {showFilters && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  className="bg-white rounded-2xl shadow-sm p-6 mb-6 overflow-hidden">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">Filters</h3>
                    <button onClick={clearFilters} className="text-sm text-emerald-600 hover:underline">Clear All</button>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Category Filter */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                      <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500">
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                    {/* Standard Filter */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Standard/Exam</label>
                      <select value={selectedStandard} onChange={(e) => setSelectedStandard(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500">
                        {standards.map(std => <option key={std} value={std}>{std}</option>)}
                      </select>
                    </div>
                    {/* Condition Filter */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Condition</label>
                      <select value={selectedCondition} onChange={(e) => setSelectedCondition(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500">
                        {conditions.map(cond => <option key={cond} value={cond}>{cond}</option>)}
                      </select>
                    </div>
                    {/* Price Range */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Price Range: ₹{priceRange[0]} - ₹{priceRange[1]}
                      </label>
                      <div className="flex items-center gap-3">
                        <input type="number" min="0" max="3000" value={priceRange[0]}
                          onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="Min" />
                        <span className="text-gray-400">-</span>
                        <input type="number" min="0" max="3000" value={priceRange[1]}
                          onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" placeholder="Max" />
                      </div>
                    </div>
                  </div>
                  {/* In Stock Toggle */}
                  <div className="mt-4 pt-4 border-t">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={showInStockOnly} onChange={(e) => setShowInStockOnly(e.target.checked)}
                        className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500" />
                      <span className="text-sm text-gray-700">Show only in-stock items</span>
                    </label>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Results Count */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                <span className="font-semibold text-gray-900">{sortedBooks.length}</span> books found
              </p>
            </div>

            {/* Books Grid */}
            {sortedBooks.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {sortedBooks.map((book: Book, index) => {
                  const discount = getDiscount(book.price, book.originalPrice);
                  const outOfStock = isOutOfStock(book);
                  const lowStock = isLowStock(book);
                  
                  return (
                    <motion.div 
                      key={book.id || book._id} 
                      initial={{ opacity: 0, y: 20 }} 
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      whileHover={{ y: -8, transition: { duration: 0.2 } }}
                      className={`bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-xl transition-all duration-300 group ${outOfStock ? 'opacity-70' : ''}`}
                    >
                      {/* Image */}
                      <div onClick={() => openBookDetail(book)} className="relative h-52 bg-gradient-to-br from-gray-100 to-gray-50 overflow-hidden cursor-pointer">
                        {book.image ? (
                          <img 
                            src={book.image.startsWith('/uploads/') ? `${apiUrl.replace('/api', '')}${book.image}` : book.image}
                            alt={book.title} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="w-16 h-16 text-gray-300 group-hover:text-emerald-300 transition-colors" />
                          </div>
                        )}
                        
                        {/* Overlay gradient on hover */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        
                        {/* Badges */}
                        <div className="absolute top-3 left-3 flex flex-col gap-2">
                          {discount > 0 && (
                            <motion.span 
                              initial={{ x: -20, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              className="bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-lg"
                            >
                              {discount}% OFF
                            </motion.span>
                          )}
                          {outOfStock && (
                            <span className="bg-gray-800/90 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-lg">OUT OF STOCK</span>
                          )}
                          {lowStock && !outOfStock && (
                            <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-lg flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" /> Only {book.quantity} left
                            </span>
                          )}
                        </div>
                        
                        {/* Condition Badge */}
                        <span className={`absolute top-3 right-3 text-xs font-bold px-3 py-1.5 rounded-lg shadow-md ${
                          book.condition === 'New' ? 'bg-gradient-to-r from-emerald-400 to-emerald-600 text-white' :
                          book.condition === 'Like New' ? 'bg-gradient-to-r from-blue-400 to-blue-600 text-white' :
                          book.condition === 'Good' ? 'bg-gradient-to-r from-amber-400 to-amber-600 text-white' : 'bg-gradient-to-r from-gray-400 to-gray-600 text-white'
                        }`}>{book.condition}</span>
                        
                        {/* Product ID Badge */}
                        {book.productId && (
                          <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <span className="bg-black/70 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-lg font-mono">
                              ID: {book.productId}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {/* Content */}
                      <div className="p-5">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded">{book.category}</span>
                          {book.standard && book.standard !== 'Other' && (
                            <span className="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-0.5 rounded">{book.standard}</span>
                          )}
                        </div>
                        <h3 onClick={() => openBookDetail(book)} className="font-bold text-gray-900 mb-1 line-clamp-2 group-hover:text-emerald-700 transition-colors cursor-pointer">{book.title}</h3>
                        <p className="text-sm text-gray-500 mb-3">by {book.author}</p>
                        
                        {/* Rating */}
                        {book.rating && book.rating > 0 && (
                          <div className="flex items-center gap-2 mb-3">
                            <div className="flex items-center gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`w-4 h-4 ${i < Math.floor(book.rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} 
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-600 font-medium">{book.rating.toFixed(1)}</span>
                            {book.soldCount && book.soldCount > 0 && (
                              <span className="text-xs text-gray-400">({book.soldCount} sold)</span>
                            )}
                          </div>
                        )}
                        
                        {/* Price */}
                        <div className="flex items-end gap-2 mb-4">
                          <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">₹{book.price}</span>
                          {book.originalPrice && book.originalPrice > book.price && (
                            <span className="text-sm text-gray-400 line-through mb-1">₹{book.originalPrice}</span>
                          )}
                        </div>
                        
                        {/* Add to Cart Button */}
                        <motion.button 
                          whileHover={{ scale: outOfStock ? 1 : 1.02 }}
                          whileTap={{ scale: outOfStock ? 1 : 0.98 }}
                          onClick={() => handleAddToCart(book)} 
                          disabled={outOfStock}
                          className={`w-full py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                            outOfStock 
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                              : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:shadow-lg hover:shadow-emerald-200'
                          }`}
                        >
                          {outOfStock ? (
                            <><Package className="w-5 h-5" /> Out of Stock</>
                          ) : (
                            <><ShoppingCart className="w-5 h-5" /> Add to Cart</>
                          )}
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-20 bg-white rounded-2xl shadow-sm"
              >
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <BookOpen className="w-12 h-12 text-gray-300" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">No books found</h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  We couldn't find any books matching your criteria. Try adjusting your search or filters.
                </p>
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={clearFilters} 
                  className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  Clear All Filters
                </motion.button>
              </motion.div>
            )}
          </div>
        </section>
      ) : (
        /* Sell Books Section */
        <section className="py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Success Modal */}
            <AnimatePresence>
              {sellSuccess && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle className="w-10 h-10 text-emerald-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Book Submitted!</h3>
                    <p className="text-gray-600 mb-6">Your book is under review. You can track its status in your Dashboard.</p>
                    <div className="flex gap-3 justify-center">
                      <button onClick={() => { setSellSuccess(false); setShowSellForm(false); }}
                        className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all">
                        Submit Another
                      </button>
                      <a href="/dashboard" className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:shadow-lg transition-all inline-flex items-center gap-2">
                        View My Listings
                      </a>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {!showSellForm ? (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                {/* Hero Banner */}
                <div className="text-center mb-12">
                  <motion.div 
                    initial={{ scale: 0 }} 
                    animate={{ scale: 1 }} 
                    transition={{ type: "spring", stiffness: 200 }}
                    className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-200"
                  >
                    <Upload className="w-10 h-10 text-white" />
                  </motion.div>
                  <h2 className="text-4xl font-bold text-gray-900 mb-4">Turn Your Books Into Cash</h2>
                  <p className="text-xl text-gray-600 mb-2 max-w-2xl mx-auto">
                    Join <span className="text-emerald-600 font-semibold">5,000+</span> students who have earned money selling their books
                  </p>
                  <div className="flex items-center justify-center gap-2 text-emerald-600 font-medium">
                    <Award className="w-5 h-5" />
                    <span>Keep 75% of every sale - highest in the market!</span>
                  </div>
                </div>

                {/* How Selling Works - 5 Step Process */}
                <div className="bg-white rounded-2xl shadow-lg p-8 mb-10">
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">How Selling Works</h3>
                    <p className="text-gray-500">Simple 5-step process to turn your books into cash</p>
                  </div>
                  
                  <div className="relative">
                    {/* Progress Line */}
                    <div className="hidden md:block absolute top-12 left-[10%] right-[10%] h-1 bg-gradient-to-r from-blue-400 via-amber-400 via-emerald-400 via-purple-400 to-green-500 rounded-full" />
                    
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                      {[
                        { step: 1, icon: Upload, color: 'blue', title: 'Submit', desc: 'Upload book details & 3 photos' },
                        { step: 2, icon: Shield, color: 'amber', title: 'Review', desc: 'Admin verifies listing quality' },
                        { step: 3, icon: BookOpen, color: 'emerald', title: 'Listed', desc: 'Book goes live in the store' },
                        { step: 4, icon: ShoppingBag, color: 'purple', title: 'Sold', desc: 'Buyer purchases your book' },
                        { step: 5, icon: DollarSign, color: 'green', title: 'Paid', desc: '75% credited after delivery' },
                      ].map((item, index) => (
                        <motion.div 
                          key={item.step}
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="relative text-center group"
                        >
                          <motion.div 
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-lg relative z-10 ${
                              item.color === 'blue' ? 'bg-gradient-to-br from-blue-400 to-blue-600' :
                              item.color === 'amber' ? 'bg-gradient-to-br from-amber-400 to-amber-600' :
                              item.color === 'emerald' ? 'bg-gradient-to-br from-emerald-400 to-emerald-600' :
                              item.color === 'purple' ? 'bg-gradient-to-br from-purple-400 to-purple-600' :
                              'bg-gradient-to-br from-green-400 to-green-600'
                            }`}
                          >
                            <item.icon className="w-8 h-8 text-white" />
                          </motion.div>
                          <span className={`absolute -top-2 -right-2 w-7 h-7 rounded-full text-white text-sm font-bold flex items-center justify-center shadow-md z-20 ${
                            item.color === 'blue' ? 'bg-blue-600' :
                            item.color === 'amber' ? 'bg-amber-600' :
                            item.color === 'emerald' ? 'bg-emerald-600' :
                            item.color === 'purple' ? 'bg-purple-600' :
                            'bg-green-600'
                          }`} style={{ right: 'calc(50% - 2.5rem)' }}>{item.step}</span>
                          <h4 className="font-bold text-gray-900 mb-1">{item.title}</h4>
                          <p className="text-sm text-gray-500">{item.desc}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Your Earnings Preview */}
                <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 rounded-2xl p-8 mb-10 text-white overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
                  <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24 blur-3xl" />
                  
                  <div className="relative z-10">
                    <h3 className="text-2xl font-bold mb-6 text-center">Your Earnings at a Glance</h3>
                    
                    <div className="grid md:grid-cols-4 gap-4 mb-6">
                      {[
                        { condition: 'New', formula: 'Custom Price', example: 'You set: ₹400', earn: '₹300' },
                        { condition: 'Like New', formula: '60% of MRP', example: 'MRP ₹500 → ₹300', earn: '₹225' },
                        { condition: 'Good', formula: '40% of MRP', example: 'MRP ₹500 → ₹200', earn: '₹150' },
                        { condition: 'Old', formula: '30% of MRP', example: 'MRP ₹500 → ₹150', earn: '₹112' },
                      ].map((item, index) => (
                        <motion.div 
                          key={item.condition}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3 + index * 0.1 }}
                          className="bg-white/15 backdrop-blur-sm rounded-xl p-4 hover:bg-white/20 transition-all"
                        >
                          <div className="text-emerald-200 text-xs font-medium mb-1">{item.formula}</div>
                          <div className="font-bold text-lg mb-2">{item.condition}</div>
                          <div className="text-sm text-emerald-100 mb-2">{item.example}</div>
                          <div className="flex items-center justify-between pt-2 border-t border-white/20">
                            <span className="text-emerald-200 text-sm">You Earn</span>
                            <span className="text-xl font-bold text-yellow-300">{item.earn}</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    
                    <div className="text-center">
                      <p className="text-emerald-100 text-sm mb-4">
                        Platform fee (20%) covers verification, listing & support | Delivery fee (5%) covers shipping
                      </p>
                      <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full text-sm">
                        <Clock className="w-4 h-4" />
                        <span>Earnings credited within 48 hours of delivery confirmation</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Trust Badges */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                  {[
                    { icon: Shield, title: 'Verified Buyers', desc: 'All buyers are verified students' },
                    { icon: Clock, title: 'Fast Payouts', desc: '48hr payment after delivery' },
                    { icon: Award, title: 'Best Rates', desc: '75% - highest seller earnings' },
                    { icon: Users, title: '12K+ Users', desc: 'Trusted by students nationwide' },
                  ].map((item, index) => (
                    <motion.div 
                      key={item.title}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      whileHover={{ y: -5 }}
                      className="bg-white rounded-xl p-5 shadow-md hover:shadow-lg transition-all text-center"
                    >
                      <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                        <item.icon className="w-6 h-6 text-emerald-600" />
                      </div>
                      <h4 className="font-semibold text-gray-900 mb-1">{item.title}</h4>
                      <p className="text-sm text-gray-500">{item.desc}</p>
                    </motion.div>
                  ))}
                </div>

                {/* CTA Button */}
                <div className="text-center">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleStartSelling}
                    className="px-10 py-5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-lg font-semibold rounded-2xl hover:shadow-xl hover:shadow-emerald-200 transition-all inline-flex items-center gap-3"
                  >
                    <Plus className="w-6 h-6" />
                    <span>Start Selling Now</span>
                    <ArrowRight className="w-5 h-5" />
                  </motion.button>
                  <p className="text-gray-500 text-sm mt-3">No listing fees. Only pay when your book sells.</p>
                </div>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-lg p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">List Your Book</h2>
                  <button onClick={() => setShowSellForm(false)} className="text-gray-500 hover:text-gray-700 font-medium">Cancel</button>
                </div>
                <form onSubmit={handleSellSubmit} className="space-y-6">
                  {/* Book Details */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Book Title *</label>
                      <input type="text" required value={sellForm.title} onChange={(e) => setSellForm({ ...sellForm, title: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="e.g., Concepts of Physics" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Author *</label>
                      <input type="text" required value={sellForm.author} onChange={(e) => setSellForm({ ...sellForm, author: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="e.g., H.C. Verma" />
                    </div>
                  </div>

                  {/* 3 Required Image Upload + Extra Images */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Book Photos * <span className="text-gray-400 font-normal">(3 required + up to 5 optional)</span></label>
                    <p className="text-xs text-gray-400 mb-3">Max 2MB per image. JPG/PNG only.</p>
                    <div className="grid grid-cols-3 gap-4">
                      {([
                        { key: 'front' as const, label: 'Front Cover' },
                        { key: 'back' as const, label: 'Back Cover' },
                        { key: 'mrpPage' as const, label: 'MRP Page' },
                      ]).map(({ key, label }) => (
                        <div key={key} className="relative">
                          {sellImagePreviews[key] ? (
                            <div className="relative aspect-[3/4] rounded-xl overflow-hidden border-2 border-emerald-300 bg-gray-50">
                              <img src={sellImagePreviews[key]!} alt={label} className="w-full h-full object-cover" />
                              <button type="button" onClick={() => handleSellImageChange(key, null)}
                                className="absolute top-2 right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600">
                                <X className="w-4 h-4" />
                              </button>
                              <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs py-1.5 text-center font-medium">
                                {label} <CheckCircle className="w-3 h-3 inline ml-1" />
                              </div>
                            </div>
                          ) : (
                            <label className="aspect-[3/4] rounded-xl border-2 border-dashed border-gray-300 hover:border-emerald-400 bg-gray-50 hover:bg-emerald-50 cursor-pointer flex flex-col items-center justify-center gap-2 transition-all">
                              <Camera className="w-8 h-8 text-gray-400" />
                              <span className="text-xs text-gray-500 font-medium text-center px-2">{label}</span>
                              <span className="text-[10px] text-red-400">Required</span>
                              <input type="file" accept="image/jpeg,image/png,image/jpg" className="hidden"
                                onChange={(e) => handleSellImageChange(key, e.target.files?.[0] || null)} />
                            </label>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Extra Images Section */}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-700">Additional Photos <span className="text-gray-400 font-normal">(optional, {extraImages.length}/5)</span></span>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {extraImagePreviews.map((preview, index) => (
                          <div key={index} className="relative w-20 h-24 rounded-lg overflow-hidden border-2 border-blue-200 bg-gray-50">
                            <img src={preview} alt={`Extra ${index + 1}`} className="w-full h-full object-cover" />
                            <button type="button" onClick={() => removeExtraImage(index)}
                              className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600">
                              <X className="w-3 h-3" />
                            </button>
                            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[9px] py-0.5 text-center">
                              Extra {index + 1}
                            </div>
                          </div>
                        ))}
                        {extraImages.length < 5 && (
                          <label className="w-20 h-24 rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-400 bg-gray-50 hover:bg-blue-50 cursor-pointer flex flex-col items-center justify-center gap-1 transition-all">
                            <PlusCircle className="w-5 h-5 text-gray-400" />
                            <span className="text-[10px] text-gray-400">Add More</span>
                            <input type="file" accept="image/jpeg,image/png,image/jpg" multiple className="hidden"
                              onChange={(e) => handleExtraImageAdd(e.target.files)} />
                          </label>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* MRP and Condition */}
                  <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                    <h3 className="font-semibold text-gray-900">Pricing</h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Book MRP (₹) *</label>
                      <input type="number" required min="1" max="10000" value={sellForm.mrp} onChange={(e) => setSellForm({ ...sellForm, mrp: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white" placeholder="Enter the printed MRP on the book" />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Book Condition *</label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                          { val: 'New', desc: 'Custom price' },
                          { val: 'Like New', desc: '60% of MRP' },
                          { val: 'Good', desc: '40% of MRP' },
                          { val: 'Old', desc: '30% of MRP' },
                        ].map(({ val, desc }) => (
                          <button key={val} type="button" onClick={() => setSellForm({ ...sellForm, condition: val })}
                            className={`py-3 px-3 rounded-xl text-sm font-medium transition-all text-center ${
                              sellForm.condition === val ? 'bg-emerald-600 text-white ring-2 ring-emerald-300' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                            }`}>
                            <div>{val}</div>
                            <div className={`text-xs mt-0.5 ${sellForm.condition === val ? 'text-emerald-100' : 'text-gray-400'}`}>{desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Custom price for New condition */}
                    {sellForm.condition === 'New' && mrpNum > 0 && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Your Selling Price (₹) * <span className="text-gray-400 font-normal">(max ₹{mrpNum})</span></label>
                        <input type="number" required min="1" max={mrpNum} value={sellForm.price} onChange={(e) => setSellForm({ ...sellForm, price: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white" placeholder={`Enter price (up to ₹${mrpNum})`} />
                      </div>
                    )}

                    {/* Live Price Preview */}
                    {mrpNum > 0 && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                        className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl p-5 text-white">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-emerald-100 text-sm">Listing Price</span>
                          <span className="text-2xl font-bold">₹{calculatedPrice}</span>
                        </div>
                        <div className="h-px bg-white/20 mb-3"></div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-emerald-100">You'll Earn (75%)</span>
                          <span className="font-semibold text-lg">₹{sellerEarnings}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm mt-1">
                          <span className="text-emerald-200 text-xs">Platform + Delivery (25%)</span>
                          <span className="text-emerald-200 text-xs">₹{platformCut}</span>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {/* Category & Standard */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                      <select required value={sellForm.category} onChange={(e) => setSellForm({ ...sellForm, category: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500">
                        <option value="">Select category</option>
                        {categories.slice(1).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Standard/Exam</label>
                      <select value={sellForm.standard} onChange={(e) => setSellForm({ ...sellForm, standard: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500">
                        <option value="">Select standard</option>
                        {standards.slice(1).map(std => <option key={std} value={std}>{std}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea rows={3} value={sellForm.description} onChange={(e) => setSellForm({ ...sellForm, description: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="Describe the book condition, any highlights, notes written, etc." />
                  </div>

                  {/* Submit */}
                  <button type="submit" disabled={sellSubmitting}
                    className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    {sellSubmitting ? (
                      <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Submitting...</>
                    ) : (
                      <>Submit for Approval</>
                    )}
                  </button>
                </form>
              </motion.div>
            )}
          </div>
        </section>
      )}

      {/* Book Detail Modal */}
      <AnimatePresence>
        {showBookDetail && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowBookDetail(false)}>
            <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.95 }}
              className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
              {bookDetailLoading || !selectedBook ? (
                <div className="flex items-center justify-center py-24">
                  <div className="w-8 h-8 border-3 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
                </div>
              ) : (
                <>
                  {/* Close button */}
                  <button onClick={() => setShowBookDetail(false)}
                    className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-all">
                    <X className="w-5 h-5 text-gray-600" />
                  </button>

                  <div className="md:flex">
                    {/* Image Gallery */}
                    <div className="md:w-1/2 p-6 bg-gray-50">
                      {(() => {
                        const images = getBookImages(selectedBook);
                        return images.length > 0 ? (
                          <div>
                            {/* Main Image */}
                            <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-white shadow-sm mb-4">
                              <img
                                src={images[activeImageIndex]?.url}
                                alt={`${selectedBook.title} - ${images[activeImageIndex]?.label || 'Image'}`}
                                className="w-full h-full object-contain"
                              />
                              {/* Image Navigation Arrows */}
                              {images.length > 1 && (
                                <>
                                  <button onClick={() => setActiveImageIndex(i => i > 0 ? i - 1 : images.length - 1)}
                                    className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:bg-white transition-all">
                                    <ArrowRight className="w-4 h-4 text-gray-700 rotate-180" />
                                  </button>
                                  <button onClick={() => setActiveImageIndex(i => i < images.length - 1 ? i + 1 : 0)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:bg-white transition-all">
                                    <ArrowRight className="w-4 h-4 text-gray-700" />
                                  </button>
                                </>
                              )}
                              {/* Image counter */}
                              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full">
                                {activeImageIndex + 1} / {images.length} &middot; {images[activeImageIndex]?.label}
                              </div>
                            </div>
                            {/* Thumbnails */}
                            {images.length > 1 && (
                              <div className="flex gap-3 justify-center flex-wrap">
                                {images.map((img, idx) => (
                                  <button key={idx} onClick={() => setActiveImageIndex(idx)}
                                    className={`w-16 h-20 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                                      activeImageIndex === idx ? 'border-emerald-500 shadow-md scale-105' : 'border-gray-200 hover:border-gray-300 opacity-70 hover:opacity-100'
                                    }`}>
                                    <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="aspect-[3/4] rounded-xl bg-white flex items-center justify-center">
                            <BookOpen className="w-20 h-20 text-gray-200" />
                          </div>
                        );
                      })()}
                    </div>

                    {/* Book Details */}
                    <div className="md:w-1/2 p-6 md:p-8">
                      {/* Badges */}
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2.5 py-1 rounded-lg">{selectedBook.category}</span>
                        {selectedBook.standard && selectedBook.standard !== 'Other' && (
                          <span className="text-xs text-blue-600 font-medium bg-blue-50 px-2.5 py-1 rounded-lg">{selectedBook.standard}</span>
                        )}
                        {selectedBook.condition && (
                          <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${
                            selectedBook.condition === 'New' ? 'bg-emerald-100 text-emerald-700' :
                            selectedBook.condition === 'Like New' ? 'bg-blue-100 text-blue-700' :
                            selectedBook.condition === 'Good' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'
                          }`}>{selectedBook.condition}</span>
                        )}
                        {selectedBook.type === 'sell' && (
                          <span className="text-xs font-medium bg-purple-50 text-purple-600 px-2.5 py-1 rounded-lg">Seller Listed</span>
                        )}
                      </div>

                      {/* Title & Author */}
                      <h2 className="text-2xl font-bold text-gray-900 mb-1">{selectedBook.title}</h2>
                      <p className="text-gray-500 mb-4">by <span className="font-medium text-gray-700">{selectedBook.author}</span></p>

                      {/* Rating */}
                      {selectedBook.rating > 0 && (
                        <div className="flex items-center gap-2 mb-4">
                          <div className="flex items-center gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={`w-5 h-5 ${i < Math.floor(selectedBook.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} />
                            ))}
                          </div>
                          <span className="text-sm font-medium text-gray-600">{selectedBook.rating.toFixed(1)}</span>
                          {selectedBook.soldCount > 0 && <span className="text-sm text-gray-400">({selectedBook.soldCount} sold)</span>}
                        </div>
                      )}

                      {/* Price */}
                      <div className="bg-gray-50 rounded-xl p-4 mb-5">
                        <div className="flex items-end gap-3">
                          <span className="text-3xl font-bold text-emerald-600">₹{selectedBook.price}</span>
                          {selectedBook.originalPrice && selectedBook.originalPrice > selectedBook.price && (
                            <>
                              <span className="text-lg text-gray-400 line-through mb-0.5">₹{selectedBook.originalPrice}</span>
                              <span className="text-sm font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded mb-0.5">
                                {Math.round(((selectedBook.originalPrice - selectedBook.price) / selectedBook.originalPrice) * 100)}% OFF
                              </span>
                            </>
                          )}
                        </div>
                        {selectedBook.mrp && (
                          <p className="text-xs text-gray-400 mt-1">MRP: ₹{selectedBook.mrp}</p>
                        )}
                      </div>

                      {/* Product ID */}
                      {selectedBook.productId && (
                        <div className="flex items-center gap-2 mb-4 text-sm">
                          <span className="text-gray-400">Product ID:</span>
                          <span className="font-mono font-medium text-gray-700 bg-gray-100 px-2.5 py-0.5 rounded">{selectedBook.productId}</span>
                        </div>
                      )}

                      {/* Stock Info */}
                      <div className="flex items-center gap-3 mb-5">
                        {(selectedBook.quantity ?? 1) > 0 ? (
                          <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
                            <CheckCircle className="w-4 h-4" /> In Stock
                            {(selectedBook.quantity ?? 1) <= (selectedBook.lowStockThreshold ?? 5) && (
                              <span className="text-amber-600 ml-2 flex items-center gap-1">
                                <AlertTriangle className="w-3.5 h-3.5" /> Only {selectedBook.quantity} left
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-sm text-red-500 font-medium">
                            <Package className="w-4 h-4" /> Out of Stock
                          </span>
                        )}
                      </div>

                      {/* Description */}
                      {selectedBook.description && (
                        <div className="mb-5">
                          <h4 className="text-sm font-semibold text-gray-700 mb-2">Description</h4>
                          <p className="text-sm text-gray-600 leading-relaxed">{selectedBook.description}</p>
                        </div>
                      )}

                      {/* Seller Info */}
                      {selectedBook.sellerId?.name && (
                        <div className="flex items-center gap-3 mb-5 p-3 bg-purple-50 rounded-xl">
                          <div className="w-10 h-10 bg-purple-200 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <p className="text-xs text-purple-500">Listed by</p>
                            <p className="text-sm font-semibold text-purple-800">{selectedBook.sellerId.name}</p>
                          </div>
                        </div>
                      )}

                      {/* Info Grid */}
                      <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
                        {[
                          { label: 'Category', value: selectedBook.category },
                          { label: 'Condition', value: selectedBook.condition },
                          { label: 'Standard', value: selectedBook.standard && selectedBook.standard !== 'Other' ? selectedBook.standard : null },
                          { label: 'Type', value: selectedBook.type === 'sell' ? 'Pre-owned' : 'Store' },
                        ].filter(item => item.value).map(item => (
                          <div key={item.label} className="bg-gray-50 rounded-lg p-3">
                            <p className="text-gray-400 text-xs mb-0.5">{item.label}</p>
                            <p className="font-medium text-gray-800">{item.value}</p>
                          </div>
                        ))}
                      </div>

                      {/* Add to Cart Button */}
                      <motion.button
                        whileHover={{ scale: (selectedBook.quantity ?? 1) <= 0 ? 1 : 1.02 }}
                        whileTap={{ scale: (selectedBook.quantity ?? 1) <= 0 ? 1 : 0.98 }}
                        onClick={() => {
                          handleAddToCart(selectedBook);
                        }}
                        disabled={(selectedBook.quantity ?? 1) <= 0}
                        className={`w-full py-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 text-lg ${
                          (selectedBook.quantity ?? 1) <= 0
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:shadow-lg hover:shadow-emerald-200'
                        }`}
                      >
                        {(selectedBook.quantity ?? 1) <= 0 ? (
                          <><Package className="w-5 h-5" /> Out of Stock</>
                        ) : (
                          <><ShoppingCart className="w-5 h-5" /> Add to Cart</>
                        )}
                      </motion.button>

                      {/* Trust badges */}
                      <div className="flex items-center justify-center gap-4 mt-4 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> Verified</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Fast Delivery</span>
                        <span className="flex items-center gap-1"><CreditCard className="w-3.5 h-3.5" /> Secure Pay</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Seller Activation Prompt Modal */}
      <AnimatePresence>
        {showActivationPrompt && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Wallet className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Activate Selling First</h3>
              <p className="text-gray-600 mb-6">
                To start selling books and earning money, you need to provide your financial details (UPI/Bank) so we can send you payouts when your books are sold.
              </p>
              <div className="flex items-center justify-center gap-4 text-sm text-gray-500 mb-6">
                <span className="flex items-center gap-1"><Shield className="w-4 h-4 text-emerald-500" /> Secure</span>
                <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-emerald-500" /> Takes 1 min</span>
                <span className="flex items-center gap-1"><DollarSign className="w-4 h-4 text-emerald-500" /> 75% Earnings</span>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowActivationPrompt(false)}
                  className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all">
                  Cancel
                </button>
                <button onClick={() => { setShowActivationPrompt(false); navigate('/dashboard'); }}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-medium hover:shadow-lg transition-all inline-flex items-center justify-center gap-2">
                  <Wallet className="w-4 h-4" /> Activate Now
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cart Modal */}
      <AnimatePresence>
        {showCart && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Your Cart</h2>
                <button onClick={() => setShowCart(false)} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button>
              </div>
              
              {cart.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Your cart is empty</p>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center mb-4">
                    <p className="text-sm text-gray-500">{cart.length} item{cart.length !== 1 ? 's' : ''}</p>
                    <button onClick={() => { if (confirm('Remove all items?')) clearCart(); }}
                      className="text-sm text-red-500 hover:text-red-700 font-medium flex items-center gap-1">
                      <Trash2 className="w-3.5 h-3.5" /> Clear Cart
                    </button>
                  </div>
                  <div className="space-y-4 mb-6">
                    {cart.map((item) => (
                      <div key={item.book.id} className="p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center space-x-4">
                          <img src={item.book.image?.startsWith('/uploads/') ? `${apiUrl.replace('/api', '')}${item.book.image}` : (item.book.image || '')} 
                            alt={item.book.title} className="w-16 h-16 object-cover rounded-lg bg-gray-200" />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 truncate">{item.book.title}</h3>
                            <p className="text-sm text-gray-500">₹{item.book.price} x {item.quantity}</p>
                            <p className="text-sm font-semibold text-emerald-600">₹{(item.book.price * item.quantity).toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
                          <div className="flex items-center gap-2">
                            <button onClick={() => updateCartQuantity(item.book.id, item.quantity - 1)} className="p-1 text-gray-400 hover:text-emerald-600">
                              <MinusCircle className="w-5 h-5" />
                            </button>
                            <span className="w-8 text-center font-semibold">{item.quantity}</span>
                            <button onClick={() => updateCartQuantity(item.book.id, item.quantity + 1)} className="p-1 text-gray-400 hover:text-emerald-600">
                              <PlusCircle className="w-5 h-5" />
                            </button>
                          </div>
                          <button onClick={() => removeFromCart(item.book.id)} className="text-red-500 hover:text-red-700 text-sm font-medium flex items-center gap-1">
                            <Trash2 className="w-4 h-4" /> Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex justify-between mb-4">
                      <span className="text-lg font-semibold">Total</span>
                      <span className="text-2xl font-bold text-emerald-600">₹{cartTotal.toLocaleString()}</span>
                    </div>
                    <button onClick={() => { setShowCart(false); setShowCheckout(true); }}
                      className="w-full py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700">
                      Proceed to Checkout
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      <AnimatePresence>
        {showCheckout && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {orderPlaced ? (
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed!</h2>
                  <p className="text-gray-600">Thank you! Your order has been confirmed.</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Checkout</h2>
                    <button onClick={() => setShowCheckout(false)} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button>
                  </div>

                  {/* Order Summary */}
                  <div className="bg-gray-50 rounded-xl p-4 mb-6">
                    <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
                    <div className="space-y-2 text-sm">
                      {cart.map((item) => (
                        <div key={item.book.id} className="flex justify-between">
                          <span className="text-gray-600">{item.book.title} x {item.quantity}</span>
                          <span>₹{(item.book.price * item.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t mt-3 pt-3 flex justify-between">
                      <span className="font-semibold">Total</span>
                      <span className="font-bold text-emerald-600">₹{cartTotal.toLocaleString()}</span>
                    </div>
                  </div>

                  <form onSubmit={handleCheckout} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type="text" required value={checkoutForm.name} onChange={(e) => setCheckoutForm({ ...checkoutForm, name: e.target.value })}
                            className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500" placeholder="John Doe" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type="email" required value={checkoutForm.email} onChange={(e) => setCheckoutForm({ ...checkoutForm, email: e.target.value })}
                            className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500" placeholder="john@example.com" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input type="tel" required value={checkoutForm.phone} onChange={(e) => setCheckoutForm({ ...checkoutForm, phone: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500" placeholder="+91 98765 43210" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <textarea required rows={2} value={checkoutForm.address} onChange={(e) => setCheckoutForm({ ...checkoutForm, address: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500" placeholder="Full address" />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                        <input type="text" required value={checkoutForm.city} onChange={(e) => setCheckoutForm({ ...checkoutForm, city: e.target.value })}
                          className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500" placeholder="Mumbai" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                        <input type="text" value={checkoutForm.state} onChange={(e) => setCheckoutForm({ ...checkoutForm, state: e.target.value })}
                          className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500" placeholder="Maharashtra" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">PIN Code *</label>
                        <input type="text" required value={checkoutForm.pincode} onChange={(e) => setCheckoutForm({ ...checkoutForm, pincode: e.target.value })}
                          className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500" placeholder="400001" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button type="button" onClick={() => setCheckoutForm({ ...checkoutForm, paymentMethod: 'razorpay' })}
                          className={`py-3 px-4 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                            checkoutForm.paymentMethod === 'razorpay' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}><CreditCard className="w-5 h-5" /> Pay Online</button>
                        <button type="button" onClick={() => setCheckoutForm({ ...checkoutForm, paymentMethod: 'cod' })}
                          className={`py-3 px-4 rounded-xl font-medium transition-all ${
                            checkoutForm.paymentMethod === 'cod' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}>Cash on Delivery</button>
                      </div>
                    </div>

                    <button type="submit" disabled={processingPayment}
                      className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
                      {processingPayment ? 'Processing...' : `Place Order (₹${cartTotal.toLocaleString()})`}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
