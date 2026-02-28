const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const twilio = require('twilio');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'grow-educators-secret';

// Gemini AI for doubt forum auto-reply
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

// Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder',
});

// Email Configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'your-app-password'
  }
});

// Verify email transporter on startup
transporter.verify((error, success) => {
  if (error) {
    console.error('Email transporter verification failed:', error.message);
    console.log('Email notifications will NOT work. Please check EMAIL_USER and EMAIL_PASSWORD in .env');
  } else {
    console.log('Email transporter ready - notifications will be sent');
  }
});

// Twilio WhatsApp Configuration
const twilioSid = process.env.TWILIO_ACCOUNT_SID;
const twilioAuth = process.env.TWILIO_AUTH_TOKEN;
const twilioWhatsAppNumber = process.env.TWILIO_WHATSAPP_NUMBER;

let twilioClient = null;
if (twilioSid && twilioAuth && twilioSid !== 'your_account_sid_here') {
  twilioClient = twilio(twilioSid, twilioAuth);
  console.log('Twilio WhatsApp client initialized - WhatsApp notifications enabled');
} else {
  console.log('Twilio credentials not configured - WhatsApp notifications disabled');
  console.log('To enable: Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_NUMBER to .env');
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static('uploads'));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/grow-educators');

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});

// ==================== SCHEMAS ====================

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  role: { type: String, enum: ['student', 'teacher', 'admin', 'super-admin'], default: 'student' },
  specialty: { type: String }, // For teachers - their subject specialty (Math, Science, etc.)
  avatar: { type: String },
  enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  // Seller Financial Details
  sellerActivated: { type: Boolean, default: false },
  financialDetails: {
    upiId: { type: String },
    qrCode: { type: String }, // uploaded QR code image path
    bankAccountNo: { type: String },
    ifscCode: { type: String },
    accountHolderName: { type: String },
    preferredMethod: { type: String, enum: ['upi', 'bank'], default: 'upi' },
  },
  sellerActivatedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  instructor: { type: String, required: true },
  category: { type: String, required: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
  duration: { type: String },
  image: { type: String },
  rating: { type: Number, default: 0 },
  students: { type: Number, default: 0 },
  tags: [{ type: String }],
  syllabus: [{ type: String }],
  isPublished: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

const MaterialSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  subject: { type: String, required: true },
  class: { type: String, required: true },
  category: { type: String, default: 'General' },
  type: { type: String, enum: ['PDF', 'Video', 'MCQ'], required: true },
  fileUrl: { type: String, required: true },
  fileName: { type: String, required: true },
  fileSize: { type: Number },
  fileType: { type: String },
  thumbnail: { type: String },
  isPremium: { type: Boolean, default: false },
  downloads: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: true },
  // New hierarchical fields
  board: { type: String, enum: ['Competitive Exams', 'Maharashtra Board', 'CBSE', 'ICSE', ''], default: '' },
  exam: { type: String, default: '' },         // JEE, NEET, MHT-CET (for competitive)
  medium: { type: String, default: '' },        // English, Semi-English (Hindi), Semi-Marathi (for Maharashtra)
  standard: { type: String, default: '' },      // 6th-12th
  stream: { type: String, default: '' },        // Science, Commerce, Arts (for 11th/12th)
  resourceType: { type: String, default: '' },  // Textbook PDF, Textbook Solutions, PYQ, etc.
  createdAt: { type: Date, default: Date.now },
});

const BookSchema = new mongoose.Schema({
  productId: { type: String, unique: true, sparse: true },
  title: { type: String, required: true },
  author: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  category: { type: String, enum: ['Competitive', 'Boards', 'Reference', 'Guide'], required: true },
  standard: { type: String, enum: ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th', 'JEE', 'NEET', 'UPSC', 'Other'], default: 'Other' },
  condition: { type: String, enum: ['New', 'Like New', 'Good', 'Old'], required: true },
  seller: { type: String },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  image: { type: String },
  images: {
    front: { type: String },
    back: { type: String },
    mrpPage: { type: String },
    extra: [{ type: String }],
  },
  mrp: { type: Number },
  description: { type: String, default: '' },
  rating: { type: Number, default: 0 },
  quantity: { type: Number, default: 1 },
  soldCount: { type: Number, default: 0 },
  lowStockThreshold: { type: Number, default: 5 },
  type: { type: String, enum: ['buy', 'sell'], default: 'buy' },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'sold'], default: 'approved' },
  submittedAt: { type: Date },
  approvedAt: { type: Date },
  rejectedAt: { type: Date },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: { type: String },
  sellerEarnings: { type: Number },
  platformFee: { type: Number },
  deliveryFee: { type: Number },
  paymentStatus: { type: String, enum: ['none', 'pending', 'paid'], default: 'none' },
  paymentDate: { type: Date },
  transactionId: { type: String },
  paymentMethod: { type: String },
  soldAt: { type: Date },
  soldTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  createdAt: { type: Date, default: Date.now },
});

const QuizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  description: { type: String, default: '' },
  duration: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  questions: [{
    text: { type: String, required: true },
    options: [{ type: String }],
    correctAnswer: { type: Number, required: true },
    explanation: { type: String },
    marks: { type: Number, default: 1 },
  }],
  participants: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: true },
  startDate: { type: Date },
  endDate: { type: Date },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

const QuizAttemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  answers: [{ type: Number }],
  score: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  percentage: { type: Number, required: true },
  timeTaken: { type: Number }, // in seconds
  completedAt: { type: Date, default: Date.now },
});

const OrderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
    productId: String,
    title: String,
    price: Number,
    quantity: Number,
  }],
  total: { type: Number, required: true },
  address: {
    fullName: String,
    phone: String,
    email: String,
    address: String,
    city: String,
    state: String,
    pincode: String,
  },
  paymentMethod: { type: String, enum: ['razorpay', 'cod'], default: 'razorpay' },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  status: { type: String, enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});

const EnrollmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'free'], default: 'pending' },
  progress: { type: Number, default: 0 },
  completedLessons: [{ type: String }],
  enrolledAt: { type: Date, default: Date.now },
});

const ForumReplySchema = new mongoose.Schema({
  content: { type: String, required: true },
  author: { type: String, required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

const ForumPostSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  author: { type: String, required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  category: { type: String, required: true },
  replies: [ForumReplySchema],
  upvotes: { type: Number, default: 0 },
  upvotedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isExpertAnswer: { type: Boolean, default: false },
  aiResponse: { type: String },
  aiResponseAt: { type: Date },
  isResolved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// ==================== NEW FEATURE SCHEMAS ====================

// Admin Notification Schema
const AdminNotificationSchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ['new_book_submission', 'new_order', 'low_stock', 'new_user', 'new_course_enrollment', 'new_forum_post'], 
    required: true 
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  relatedId: { type: mongoose.Schema.Types.ObjectId }, // Reference to related item (book, order, etc.)
  relatedModel: { type: String }, // 'Book', 'Order', 'User', etc.
  section: { type: String, enum: ['books', 'orders', 'users', 'courses', 'forum', 'sell-requests', 'general'] },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const AdminNotification = mongoose.model('AdminNotification', AdminNotificationSchema);

// Live Classes Schema
const LiveClassSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  instructor: { type: String, required: true },
  subject: { type: String, required: true },
  level: { type: String, enum: ['JEE', 'NEET', 'Board', 'Other'], default: 'Other' },
  youtubeUrl: { type: String, required: true },
  scheduledTime: { type: Date, required: true },
  duration: { type: Number, default: 60 },
  isLive: { type: Boolean, default: false },
  viewCount: { type: Number, default: 0 },
  thumbnail: { type: String },
  createdAt: { type: Date, default: Date.now },
});

// Test Series Schema
const TestSeriesSchema = new mongoose.Schema({
  title: { type: String, required: true },
  exam: { type: String, enum: ['JEE', 'NEET', 'MHT-CET'], required: true },
  subject: { type: String },
  description: { type: String },
  duration: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  questions: [{
    text: { type: String, required: true },
    options: [{ type: String }],
    correctAnswer: { type: Number, required: true },
    explanation: { type: String },
    marks: { type: Number, default: 1 },
  }],
  participants: { type: Number, default: 0 },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  isPublished: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

// Test Attempt Schema
const TestAttemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  testId: { type: mongoose.Schema.Types.ObjectId, ref: 'TestSeries', required: true },
  answers: [{ type: Number }],
  score: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  percentage: { type: Number, required: true },
  rank: { type: Number },
  percentile: { type: Number },
  timeTaken: { type: Number },
  completedAt: { type: Date, default: Date.now },
});

// DPP (Daily Practice Problems) Schema
const DPPSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  subject: { type: String, required: true },
  level: { type: String, enum: ['JEE', 'NEET', 'Board'], default: 'JEE' },
  title: { type: String },
  questions: [{
    text: { type: String, required: true },
    options: [{ type: String }],
    correctAnswer: { type: Number, required: true },
    explanation: { type: String },
    marks: { type: Number, default: 1 },
  }],
  totalMarks: { type: Number },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  solutionVideoUrl: { type: String },
  createdAt: { type: Date, default: Date.now },
});

// DPP Attempt Schema
const DPPAttemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dppId: { type: mongoose.Schema.Types.ObjectId, ref: 'DPP', required: true },
  answers: [{ type: Number }],
  score: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  percentage: { type: Number, required: true },
  timeTaken: { type: Number },
  completedAt: { type: Date, default: Date.now },
});

// User Streak Schema
const UserStreakSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastAttemptDate: { type: Date },
  totalCompleted: { type: Number, default: 0 },
});

// Article/Blog Schema
const ArticleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  content: { type: String, required: true },
  excerpt: { type: String },
  author: { type: String, required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  category: { type: String, required: true },
  tags: [{ type: String }],
  featuredImage: { type: String },
  readTime: { type: Number, default: 5 },
  views: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: false },
  publishedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

// Models
const User = mongoose.model('User', UserSchema);
const Course = mongoose.model('Course', CourseSchema);
const Material = mongoose.model('Material', MaterialSchema);
const Book = mongoose.model('Book', BookSchema);
const Quiz = mongoose.model('Quiz', QuizSchema);
const QuizAttempt = mongoose.model('QuizAttempt', QuizAttemptSchema);
const Order = mongoose.model('Order', OrderSchema);
const Enrollment = mongoose.model('Enrollment', EnrollmentSchema);
const ForumPost = mongoose.model('ForumPost', ForumPostSchema);
const LiveClass = mongoose.model('LiveClass', LiveClassSchema);
const TestSeries = mongoose.model('TestSeries', TestSeriesSchema);
const TestAttempt = mongoose.model('TestAttempt', TestAttemptSchema);
const DPP = mongoose.model('DPP', DPPSchema);
const DPPAttempt = mongoose.model('DPPAttempt', DPPAttemptSchema);
const UserStreak = mongoose.model('UserStreak', UserStreakSchema);
const Article = mongoose.model('Article', ArticleSchema);

// ==================== HELPER FUNCTIONS ====================

// Generate unique Product ID (e.g., GE-BK-240227-A1B2)
async function generateProductId() {
  const date = new Date();
  const dateStr = date.toISOString().slice(2, 10).replace(/-/g, '');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  const productId = `GE-BK-${dateStr}-${random}`;
  // Check if exists
  const exists = await Book.findOne({ productId });
  if (exists) return generateProductId();
  return productId;
}

// Generate unique Order ID (e.g., GE-ORD-240227-X9Y8)
async function generateOrderId() {
  const date = new Date();
  const dateStr = date.toISOString().slice(2, 10).replace(/-/g, '');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  const orderId = `GE-ORD-${dateStr}-${random}`;
  const exists = await Order.findOne({ orderId });
  if (exists) return generateOrderId();
  return orderId;
}

// Send order notification via Email
async function sendOrderNotification(order, user) {
  try {
    console.log(`Sending order notification for ${order.orderId} to ${order.address.email || user.email}`);
    
    const itemsList = order.items.map(item => 
      `• ${item.title} (ID: ${item.productId || 'N/A'}) - Qty: ${item.quantity} - ₹${item.price * item.quantity}`
    ).join('\n');

    const paymentStatus = order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Paid Online';
    
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px;">
        <div style="background: linear-gradient(135deg, #10b981 0%, #14b8a6 100%); color: white; padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">Order Confirmed! 🎉</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Thank you for shopping with Grow Educators</p>
        </div>
        
        <div style="background: white; padding: 30px; border-radius: 0 0 16px 16px; border: 1px solid #e5e7eb; border-top: none;">
          <div style="background: #f0fdf4; border: 1px solid #86efac; border-radius: 12px; padding: 15px; margin-bottom: 20px;">
            <p style="margin: 0; font-weight: bold; color: #166534;">Order ID: ${order.orderId}</p>
            <p style="margin: 5px 0 0 0; color: #15803d; font-size: 14px;">Save this ID to track your order</p>
          </div>
          
          <h3 style="color: #374151; border-bottom: 2px solid #10b981; padding-bottom: 10px;">Order Details</h3>
          
          <table style="width: 100%; margin: 15px 0; border-collapse: collapse;">
            <tr style="background: #f9fafb;">
              <td style="padding: 12px; border: 1px solid #e5e7eb;"><strong>Customer</strong></td>
              <td style="padding: 12px; border: 1px solid #e5e7eb;">${order.address.fullName}</td>
            </tr>
            <tr>
              <td style="padding: 12px; border: 1px solid #e5e7eb;"><strong>Phone</strong></td>
              <td style="padding: 12px; border: 1px solid #e5e7eb;">${order.address.phone}</td>
            </tr>
            <tr style="background: #f9fafb;">
              <td style="padding: 12px; border: 1px solid #e5e7eb;"><strong>Address</strong></td>
              <td style="padding: 12px; border: 1px solid #e5e7eb;">${order.address.address}, ${order.address.city}, ${order.address.state} - ${order.address.pincode}</td>
            </tr>
            <tr>
              <td style="padding: 12px; border: 1px solid #e5e7eb;"><strong>Payment</strong></td>
              <td style="padding: 12px; border: 1px solid #e5e7eb;"><span style="background: ${order.paymentMethod === 'cod' ? '#fef3c7' : '#d1fae5'}; color: ${order.paymentMethod === 'cod' ? '#92400e' : '#065f46'}; padding: 4px 12px; border-radius: 20px; font-size: 13px;">${paymentStatus}</span></td>
            </tr>
          </table>
          
          <h3 style="color: #374151; border-bottom: 2px solid #10b981; padding-bottom: 10px;">Items Ordered</h3>
          
          ${order.items.map(item => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px; border-bottom: 1px solid #e5e7eb;">
              <div>
                <p style="margin: 0; font-weight: 600; color: #111827;">${item.title}</p>
                <p style="margin: 5px 0 0 0; font-size: 12px; color: #6b7280;">Product ID: ${item.productId || 'N/A'} | Qty: ${item.quantity}</p>
              </div>
              <p style="margin: 0; font-weight: bold; color: #10b981;">₹${item.price * item.quantity}</p>
            </div>
          `).join('')}
          
          <div style="background: linear-gradient(135deg, #10b981 0%, #14b8a6 100%); color: white; padding: 20px; border-radius: 12px; margin-top: 20px; text-align: center;">
            <p style="margin: 0; font-size: 14px; opacity: 0.9;">Total Amount</p>
            <p style="margin: 5px 0 0 0; font-size: 32px; font-weight: bold;">₹${order.total}</p>
          </div>
          
          <p style="text-align: center; color: #6b7280; font-size: 14px; margin-top: 25px;">
            Questions? Contact us at <a href="mailto:support@groweducators.com" style="color: #10b981;">support@groweducators.com</a>
          </p>
        </div>
      </div>
    `;

    // Send email
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@groweducators.com',
      to: order.address.email || user.email,
      subject: `Order Confirmed - ${order.orderId} | Grow Educators`,
      html: emailHtml,
    };
    
    try {
      await transporter.sendMail(mailOptions);
      console.log(`✅ Order confirmation email sent successfully for ${order.orderId} to ${mailOptions.to}`);
    } catch (emailError) {
      console.error(`❌ Failed to send email for ${order.orderId}:`, emailError.message);
      // Don't throw - continue to WhatsApp
    }

    // WhatsApp Business API Integration via Twilio
    const whatsappMessage = `🛒 *Order Confirmed - Grow Educators*

📦 *Order ID:* ${order.orderId}

*Items:*
${itemsList}

💰 *Total:* ₹${order.total}
💳 *Payment:* ${paymentStatus}

📍 *Delivery Address:*
${order.address.fullName}
${order.address.address}
${order.address.city}, ${order.address.state} - ${order.address.pincode}
📞 ${order.address.phone}

Track your order at: groweducators.com/dashboard

Thank you for shopping! 📚`;

    if (twilioClient && order.address.phone) {
      try {
        // Format phone number - ensure it has country code
        let phoneNumber = order.address.phone.replace(/\s+/g, '').replace(/[^+\d]/g, '');
        if (!phoneNumber.startsWith('+')) {
          phoneNumber = '+91' + phoneNumber.replace(/^0+/, '');
        }
        
        const whatsappResult = await twilioClient.messages.create({
          body: whatsappMessage,
          from: `whatsapp:${twilioWhatsAppNumber}`,
          to: `whatsapp:${phoneNumber}`
        });
        console.log(`✅ WhatsApp message sent to ${phoneNumber} (SID: ${whatsappResult.sid})`);
      } catch (whatsappError) {
        console.error(`❌ WhatsApp send failed:`, whatsappError.message);
      }
    } else {
      console.log(`📱 WhatsApp not configured. Message prepared for ${order.address.phone}:`);
      console.log(whatsappMessage);
    }
    
    return { success: true, whatsappMessage };
  } catch (error) {
    console.error('❌ Error in sendOrderNotification:', error.message);
    return { success: false, error: error.message };
  }
}

// Create admin notification helper
async function createAdminNotification({ type, title, message, relatedId, relatedModel, section }) {
  try {
    const notification = new AdminNotification({
      type,
      title,
      message,
      relatedId,
      relatedModel,
      section: section || 'general',
    });
    await notification.save();
    console.log(`📢 Admin notification created: ${title}`);
    return notification;
  } catch (error) {
    console.error('Failed to create admin notification:', error.message);
    return null;
  }
}

// Update book stock with smart handling (admin vs seller books)
async function updateBookStock(bookId, quantitySold, orderId = null, buyerUserId = null) {
  try {
    const book = await Book.findById(bookId);
    if (!book) return null;

    const newQuantity = Math.max(0, book.quantity - quantitySold);
    const updateData = {
      $inc: { quantity: -quantitySold, soldCount: quantitySold }
    };

    // For seller-listed books (type === 'sell'), store order info but don't mark as 'sold' yet
    // The 'sold' status and earnings will be set when order is delivered
    if (book.type === 'sell' && newQuantity === 0) {
      updateData.$set = { 
        orderId: orderId,
        soldTo: buyerUserId,
        // Keep status as 'approved' - it will become 'sold' when order is delivered
        // This way the book is hidden from store (quantity=0) but seller can track it
      };
    }

    await Book.findByIdAndUpdate(bookId, updateData);

    // Check for low stock and create notification (only for admin books with quantity > 0)
    if (book.type === 'buy' && newQuantity > 0 && newQuantity <= (book.lowStockThreshold || 5)) {
      await createAdminNotification({
        type: 'low_stock',
        title: 'Low Stock Alert',
        message: `"${book.title}" has only ${newQuantity} copies left in stock`,
        relatedId: book._id,
        relatedModel: 'Book',
        section: 'books'
      });
    }

    return { ...book.toObject(), quantity: newQuantity };
  } catch (error) {
    console.error('Error updating book stock:', error.message);
    return null;
  }
}

// ==================== AUTH MIDDLEWARE ====================

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token.' });
  }
}

function adminMiddleware(req, res, next) {
  if (req.user.role !== 'super-admin' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}

// Optional auth - sets req.user if token present, otherwise continues
function optionalAuthMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    } catch { /* ignore invalid token */ }
  }
  next();
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|mp4|mov|avi|doc|docx|jpg|jpeg|png|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  if (extname || mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only PDFs, videos, documents, and images are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: fileFilter
});

// ==================== AUTH ROUTES ====================

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = new User({ name, email, password: hashedPassword, phone, role: 'student' });
    await user.save();
    const token = jwt.sign(
      { id: user._id, email: user.email, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, joinedAt: user.createdAt },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }
    const token = jwt.sign(
      { id: user._id, email: user.email, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, joinedAt: user.createdAt, sellerActivated: user.sellerActivated || false },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get current user
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({
      id: user._id, name: user.name, email: user.email, role: user.role,
      avatar: user.avatar, phone: user.phone, joinedAt: user.createdAt,
      sellerActivated: user.sellerActivated || false,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update profile
app.put('/api/auth/profile', authMiddleware, async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (phone) updates.phone = phone;
    if (avatar) updates.avatar = avatar;
    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select('-password');
    res.json({
      id: user._id, name: user.name, email: user.email, role: user.role,
      avatar: user.avatar, phone: user.phone, joinedAt: user.createdAt,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Change password
app.put('/api/auth/password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);
    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return res.status(400).json({ error: 'Current password is incorrect' });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create admin/teacher user (admin only)
app.post('/api/auth/create-admin', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already registered' });
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = new User({ name, email, password: hashedPassword, role: role || 'admin' });
    await user.save();
    res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create teacher account (admin only)
app.post('/api/teachers', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, email, password, specialty } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already registered' });
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const teacher = new User({ 
      name, 
      email, 
      password: hashedPassword, 
      role: 'teacher',
      specialty: specialty || ''
    });
    await teacher.save();
    res.status(201).json({ 
      _id: teacher._id, 
      name: teacher.name, 
      email: teacher.email, 
      role: teacher.role,
      specialty: teacher.specialty,
      createdAt: teacher.createdAt
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all teachers (admin only)
app.get('/api/teachers', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('-password').sort({ createdAt: -1 });
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update teacher (admin only)
app.put('/api/teachers/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, email, specialty } = req.body;
    const teacher = await User.findOne({ _id: req.params.id, role: 'teacher' });
    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
    
    // Check if email is being changed and if it's already taken
    if (email && email !== teacher.email) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ error: 'Email already registered' });
    }
    
    if (name) teacher.name = name;
    if (email) teacher.email = email;
    if (specialty !== undefined) teacher.specialty = specialty;
    
    await teacher.save();
    res.json({ 
      _id: teacher._id, 
      name: teacher.name, 
      email: teacher.email, 
      role: teacher.role,
      specialty: teacher.specialty,
      createdAt: teacher.createdAt
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Change teacher password (admin only)
app.put('/api/teachers/:id/password', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    const teacher = await User.findOne({ _id: req.params.id, role: 'teacher' });
    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
    
    const salt = await bcrypt.genSalt(10);
    teacher.password = await bcrypt.hash(newPassword, salt);
    await teacher.save();
    
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete teacher (admin only)
app.delete('/api/teachers/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const teacher = await User.findOneAndDelete({ _id: req.params.id, role: 'teacher' });
    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Change own password (authenticated user)
app.put('/api/auth/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }
    
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Current password is incorrect' });
    
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update own profile (authenticated user)
app.put('/api/users/profile', authMiddleware, async (req, res) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    
    await user.save();
    res.json({ 
      _id: user._id, name: user.name, email: user.email, 
      role: user.role, phone: user.phone, createdAt: user.createdAt,
      sellerActivated: user.sellerActivated || false,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Save seller financial details (activate selling)
app.put('/api/users/financial-details', authMiddleware, upload.single('qrCode'), async (req, res) => {
  try {
    const { upiId, bankAccountNo, ifscCode, accountHolderName, preferredMethod } = req.body;
    
    // Require at least UPI ID or bank details
    if (!upiId && !bankAccountNo) {
      return res.status(400).json({ error: 'Please provide UPI ID or Bank Account details' });
    }
    if (bankAccountNo && !ifscCode) {
      return res.status(400).json({ error: 'IFSC Code is required with Bank Account Number' });
    }
    if (bankAccountNo && !accountHolderName) {
      return res.status(400).json({ error: 'Account Holder Name is required with Bank Account Number' });
    }
    
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    user.financialDetails = {
      upiId: upiId || '',
      qrCode: req.file ? `/uploads/${req.file.filename}` : (user.financialDetails?.qrCode || ''),
      bankAccountNo: bankAccountNo || '',
      ifscCode: ifscCode || '',
      accountHolderName: accountHolderName || '',
      preferredMethod: preferredMethod || (upiId ? 'upi' : 'bank'),
    };
    user.sellerActivated = true;
    user.sellerActivatedAt = user.sellerActivatedAt || new Date();
    
    await user.save();
    
    res.json({ 
      success: true, 
      message: 'Selling activated! You can now list books for sale.',
      sellerActivated: true,
      financialDetails: {
        upiId: user.financialDetails.upiId ? '****' + user.financialDetails.upiId.slice(-4) : '',
        bankAccountNo: user.financialDetails.bankAccountNo ? '****' + user.financialDetails.bankAccountNo.slice(-4) : '',
        preferredMethod: user.financialDetails.preferredMethod,
        hasQrCode: !!user.financialDetails.qrCode,
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get seller activation status
app.get('/api/users/seller-status', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    res.json({
      sellerActivated: user.sellerActivated || false,
      sellerActivatedAt: user.sellerActivatedAt,
      financialDetails: user.sellerActivated ? {
        upiId: user.financialDetails?.upiId ? '****' + user.financialDetails.upiId.slice(-4) : '',
        bankAccountNo: user.financialDetails?.bankAccountNo ? '****' + user.financialDetails.bankAccountNo.slice(-4) : '',
        accountHolderName: user.financialDetails?.accountHolderName || '',
        preferredMethod: user.financialDetails?.preferredMethod || 'upi',
        hasQrCode: !!user.financialDetails?.qrCode,
      } : null,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Get seller financial details for payout
app.get('/api/admin/seller-financial/:userId', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const seller = await User.findById(req.params.userId).select('name email phone financialDetails sellerActivated');
    if (!seller) return res.status(404).json({ error: 'Seller not found' });
    
    res.json({
      name: seller.name,
      email: seller.email,
      phone: seller.phone,
      sellerActivated: seller.sellerActivated,
      financialDetails: seller.financialDetails || {},
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== MATERIALS ====================

app.get('/api/materials', async (req, res) => {
  try {
    const { subject, class: cls, type, category, board, exam, medium, standard, stream, resourceType } = req.query;
    const filter = {};
    if (subject) filter.subject = subject;
    if (cls) filter.class = cls;
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (board) filter.board = board;
    if (exam) filter.exam = exam;
    if (medium) filter.medium = medium;
    if (standard) filter.standard = standard;
    if (stream) filter.stream = stream;
    if (resourceType) filter.resourceType = resourceType;
    const materials = await Material.find(filter).sort({ createdAt: -1 });
    res.json(materials);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/materials', upload.fields([{ name: 'file', maxCount: 1 }, { name: 'coverImage', maxCount: 1 }]), async (req, res) => {
  try {
    const { title, description, subject, class: className, type, thumbnail, category, isPremium,
            board, exam, medium, standard, stream, resourceType } = req.body;
    const mainFile = req.files?.['file']?.[0];
    const coverFile = req.files?.['coverImage']?.[0];
    const material = new Material({
      title, description, subject,
      class: className, type, category: category || 'General',
      fileUrl: mainFile ? `/uploads/${mainFile.filename}` : thumbnail,
      fileName: mainFile ? mainFile.originalname : title,
      fileSize: mainFile ? mainFile.size : 0,
      fileType: mainFile ? mainFile.mimetype : '',
      thumbnail: coverFile ? `/uploads/${coverFile.filename}` : (thumbnail || ''),
      isPremium: isPremium === 'true' || isPremium === true,
      board: board || '',
      exam: exam || '',
      medium: medium || '',
      standard: standard || '',
      stream: stream || '',
      resourceType: resourceType || '',
    });
    await material.save();
    res.status(201).json(material);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/materials/:id', async (req, res) => {
  try {
    const material = await Material.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!material) return res.status(404).json({ error: 'Material not found' });
    res.json(material);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/materials/:id', async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ error: 'Material not found' });
    if (material.fileUrl && material.fileUrl.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, material.fileUrl);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    await Material.findByIdAndDelete(req.params.id);
    res.json({ message: 'Material deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/materials/:id/download', async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ error: 'Material not found' });
    material.downloads += 1;
    await material.save();
    if (material.fileUrl && material.fileUrl.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, material.fileUrl);
      if (fs.existsSync(filePath)) return res.download(filePath, material.fileName);
    }
    res.status(404).json({ error: 'File not found' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== COURSES ====================

app.get('/api/courses', async (req, res) => {
  try {
    const { category, level } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (level) filter.level = level;
    const courses = await Course.find(filter).sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/courses/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/courses', async (req, res) => {
  try {
    const course = new Course(req.body);
    await course.save();
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/courses/:id', async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/courses/:id', async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== BOOKS ====================

// Get books with advanced filters
app.get('/api/books', async (req, res) => {
  try {
    const { 
      category, type, standard, condition, 
      minPrice, maxPrice, inStock, 
      sort, search, includeOutOfStock 
    } = req.query;
    
    const filter = {
      // Only show approved books in public listing
      // Also show books without status (legacy buy books) or explicitly approved
      $or: [
        { status: 'approved' },
        { status: { $exists: false } },
        { status: null }
      ]
    };
    
    // Basic filters
    if (category && category !== 'All') filter.category = category;
    if (type) filter.type = type;
    if (standard && standard !== 'All') filter.standard = standard;
    if (condition && condition !== 'All') filter.condition = condition;
    
    // Price range filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    
    // Stock filter - only show in-stock by default
    if (includeOutOfStock !== 'true') {
      filter.quantity = { $gt: 0 };
    }
    
    // Search filter - use $and to combine with existing $or
    if (search) {
      filter.$and = [
        { $or: filter.$or },
        { $or: [
          { title: { $regex: search, $options: 'i' } },
          { author: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { productId: { $regex: search, $options: 'i' } }
        ]}
      ];
      delete filter.$or; // Remove original $or since it's now in $and
    }
    
    // Sorting options
    let sortOption = { createdAt: -1 }; // Default: newest first
    if (sort === 'price_low') sortOption = { price: 1 };
    else if (sort === 'price_high') sortOption = { price: -1 };
    else if (sort === 'popular') sortOption = { soldCount: -1 };
    else if (sort === 'rating') sortOption = { rating: -1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };
    
    const books = await Book.find(filter).sort(sortOption);
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all books including out of stock (for admin)
app.get('/api/books/all', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check stock availability for cart validation
app.post('/api/books/check-stock', async (req, res) => {
  try {
    const { items } = req.body; // [{ bookId, quantity }]
    const results = [];
    
    for (const item of items) {
      const book = await Book.findById(item.bookId);
      if (!book) {
        results.push({ bookId: item.bookId, available: false, message: 'Book not found' });
      } else if (book.quantity < item.quantity) {
        results.push({ 
          bookId: item.bookId, 
          available: false, 
          message: book.quantity === 0 ? 'Out of stock' : `Only ${book.quantity} available`,
          availableQty: book.quantity
        });
      } else {
        results.push({ bookId: item.bookId, available: true, availableQty: book.quantity });
      }
    }
    
    const allAvailable = results.every(r => r.available);
    res.json({ allAvailable, items: results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/books', upload.single('bookImage'), async (req, res) => {
  try {
    const body = { ...req.body };
    if (req.file) {
      body.image = `/uploads/${req.file.filename}`;
    }
    if (body.price) body.price = Number(body.price);
    if (body.originalPrice) body.originalPrice = Number(body.originalPrice);
    body.productId = await generateProductId();
    const book = new Book(body);
    await book.save();
    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/books/:id', upload.single('bookImage'), async (req, res) => {
  try {
    const body = { ...req.body };
    if (req.file) {
      body.image = `/uploads/${req.file.filename}`;
    }
    if (body.price) body.price = Number(body.price);
    if (body.originalPrice) body.originalPrice = Number(body.originalPrice);
    const book = await Book.findByIdAndUpdate(req.params.id, body, { new: true });
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/books/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== SELL BOOKS ====================

// Submit book for selling (3 images required + up to 5 extra)
app.post('/api/books/sell-submit', authMiddleware, upload.fields([
  { name: 'frontImage', maxCount: 1 },
  { name: 'backImage', maxCount: 1 },
  { name: 'mrpImage', maxCount: 1 },
  { name: 'extraImages', maxCount: 5 }
]), async (req, res) => {
  try {
    const { title, author, mrp, price, category, standard, condition, description } = req.body;

    // Check seller activation
    const seller = await User.findById(req.user.id);
    if (!seller || !seller.sellerActivated) {
      return res.status(403).json({ error: 'Please activate selling by providing your financial details first' });
    }

    // Validate required fields
    if (!title || !author || !mrp || !category || !condition) {
      return res.status(400).json({ error: 'Title, author, MRP, category, and condition are required' });
    }

    // Validate all 3 images
    const frontFile = req.files?.['frontImage']?.[0];
    const backFile = req.files?.['backImage']?.[0];
    const mrpFile = req.files?.['mrpImage']?.[0];
    if (!frontFile || !backFile || !mrpFile) {
      return res.status(400).json({ error: 'All 3 photos are required: front cover, back cover, and MRP page' });
    }

    const mrpNum = Number(mrp);
    if (isNaN(mrpNum) || mrpNum <= 0) {
      return res.status(400).json({ error: 'MRP must be a positive number' });
    }

    // Calculate listing price based on condition
    let listingPrice;
    switch (condition) {
      case 'New':
        listingPrice = price ? Number(price) : mrpNum;
        if (listingPrice > mrpNum) {
          return res.status(400).json({ error: 'Price for new books cannot exceed MRP' });
        }
        if (listingPrice <= 0) {
          return res.status(400).json({ error: 'Price must be a positive number' });
        }
        break;
      case 'Like New':
        listingPrice = Math.round(mrpNum * 0.60);
        break;
      case 'Good':
        listingPrice = Math.round(mrpNum * 0.40);
        break;
      case 'Old':
        listingPrice = Math.round(mrpNum * 0.30);
        break;
      default:
        return res.status(400).json({ error: 'Invalid condition' });
    }

    const productId = await generateProductId();
    const book = new Book({
      productId,
      title,
      author,
      price: listingPrice,
      originalPrice: mrpNum,
      mrp: mrpNum,
      category,
      standard: standard || 'Other',
      condition,
      description: description || '',
      type: 'sell',
      status: 'pending',
      seller: req.user.name,
      sellerId: req.user.id,
      image: `/uploads/${frontFile.filename}`,
      images: {
        front: `/uploads/${frontFile.filename}`,
        back: `/uploads/${backFile.filename}`,
        mrpPage: `/uploads/${mrpFile.filename}`,
        extra: (req.files?.['extraImages'] || []).map(f => `/uploads/${f.filename}`),
      },
      quantity: 1,
      submittedAt: new Date(),
    });

    await book.save();
    
    // Create admin notification for new book submission
    await createAdminNotification({
      type: 'new_book_submission',
      title: 'New Book Submission',
      message: `"${title}" by ${author} submitted by ${req.user.name} for ₹${listingPrice}`,
      relatedId: book._id,
      relatedModel: 'Book',
      section: 'sell-requests'
    });
    
    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's own sell listings
app.get('/api/books/my-listings', authMiddleware, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { sellerId: req.user.id, type: 'sell' };
    
    // Handle special 'pending_delivery' status (books purchased but not yet delivered)
    if (status === 'pending_delivery') {
      filter.orderId = { $exists: true, $ne: null };
      filter.status = 'approved'; // Still approved but has been purchased
    } else if (status && status !== 'all') {
      filter.status = status;
    }

    const listings = await Book.find(filter).sort({ createdAt: -1 });
    
    // Add computed saleStatus to each listing
    const listingsWithStatus = listings.map(book => {
      const bookObj = book.toObject();
      if (book.status === 'sold') {
        bookObj.saleStatus = 'sold';
      } else if (book.orderId && book.status === 'approved') {
        bookObj.saleStatus = 'pending_delivery';
      } else {
        bookObj.saleStatus = book.status;
      }
      return bookObj;
    });

    // Compute earnings summary
    const allSellerBooks = await Book.find({ sellerId: req.user.id, type: 'sell' });
    const pendingDeliveryBooks = allSellerBooks.filter(b => b.orderId && b.status === 'approved');
    
    const summary = {
      totalSold: allSellerBooks.filter(b => b.status === 'sold').length,
      pendingDelivery: pendingDeliveryBooks.length,
      totalEarnings: allSellerBooks.filter(b => b.status === 'sold').reduce((sum, b) => sum + (b.sellerEarnings || 0), 0),
      pendingPayments: allSellerBooks.filter(b => b.paymentStatus === 'pending').reduce((sum, b) => sum + (b.sellerEarnings || 0), 0),
      completedPayments: allSellerBooks.filter(b => b.paymentStatus === 'paid').reduce((sum, b) => sum + (b.sellerEarnings || 0), 0),
      // Estimated earnings for books pending delivery (not yet credited)
      estimatedPendingEarnings: pendingDeliveryBooks.reduce((sum, b) => sum + Math.round(b.price * 0.75 * 100) / 100, 0),
    };

    res.json({ listings: listingsWithStatus, summary });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single book details - MUST be after all /api/books/<specific> routes to avoid catching them
app.get('/api/books/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('sellerId', 'name');
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Get sell requests
app.get('/api/admin/sell-requests', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { type: 'sell' };
    if (status && status !== 'all') {
      filter.status = status;
    } else if (!status) {
      filter.status = 'pending';
    }
    const books = await Book.find(filter).populate('sellerId', 'name email phone').sort({ submittedAt: -1, createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Approve sell book
app.put('/api/admin/books/:id/approve', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    if (book.type !== 'sell') return res.status(400).json({ error: 'Not a sell book' });

    book.status = 'approved';
    book.approvedAt = new Date();
    book.approvedBy = req.user.id;
    await book.save();

    res.json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Reject sell book
app.put('/api/admin/books/:id/reject', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { rejectionReason } = req.body;
    if (!rejectionReason) {
      return res.status(400).json({ error: 'Rejection reason is required' });
    }

    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    if (book.type !== 'sell') return res.status(400).json({ error: 'Not a sell book' });

    book.status = 'rejected';
    book.rejectedAt = new Date();
    book.rejectedBy = req.user.id;
    book.rejectionReason = rejectionReason;
    await book.save();

    res.json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Get seller payouts
app.get('/api/admin/seller-payouts', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { type: 'sell', status: 'sold', sellerId: { $exists: true, $ne: null } };
    if (status === 'pending') {
      filter.paymentStatus = 'pending';
    } else if (status === 'paid') {
      filter.paymentStatus = 'paid';
    } else {
      filter.paymentStatus = { $in: ['pending', 'paid'] };
    }
    const books = await Book.find(filter).populate('sellerId', 'name email phone').sort({ soldAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Mark seller payout as paid
app.put('/api/admin/seller-payouts/:bookId/mark-paid', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { transactionId, paymentMethod } = req.body;
    if (!transactionId) {
      return res.status(400).json({ error: 'Transaction ID is required' });
    }

    const book = await Book.findById(req.params.bookId).populate('sellerId', 'name email');
    if (!book) return res.status(404).json({ error: 'Book not found' });
    if (book.paymentStatus !== 'pending') {
      return res.status(400).json({ error: 'Book payment is not in pending state' });
    }

    const paymentDate = new Date();
    book.paymentStatus = 'paid';
    book.paymentDate = paymentDate;
    book.transactionId = transactionId;
    book.paymentMethod = paymentMethod || 'UPI';
    await book.save();

    // Send payment notification email to seller
    if (book.sellerId && book.sellerId.email) {
      const sellerEarnings = Math.round(book.price * 0.75 * 100) / 100;
      const dateStr = paymentDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
      const timeStr = paymentDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      const dayStr = paymentDate.toLocaleDateString('en-IN', { weekday: 'long' });

      const mailOptions = {
        from: `"Grow Educators" <${process.env.EMAIL_USER || 'noreply@groweducators.com'}>`,
        to: book.sellerId.email,
        subject: `Payment Received - ₹${sellerEarnings} for "${book.title}"`,
        html: `
          <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#f8faf9;border-radius:16px;overflow:hidden;">
            <div style="background:linear-gradient(135deg,#059669,#0d9488);padding:32px 24px;text-align:center;">
              <h1 style="color:#fff;margin:0;font-size:24px;">Payment Received!</h1>
              <p style="color:#a7f3d0;margin:8px 0 0;font-size:14px;">Your earnings have been transferred</p>
            </div>
            <div style="padding:28px 24px;">
              <div style="background:#fff;border-radius:12px;padding:20px;margin-bottom:20px;border:1px solid #e5e7eb;">
                <p style="margin:0 0 4px;color:#6b7280;font-size:13px;">Amount Credited</p>
                <p style="margin:0;color:#059669;font-size:32px;font-weight:bold;">₹${sellerEarnings}</p>
              </div>
              <table style="width:100%;font-size:14px;color:#374151;border-collapse:collapse;">
                <tr><td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;">Book</td><td style="padding:10px 0;text-align:right;font-weight:600;border-bottom:1px solid #f3f4f6;">${book.title}</td></tr>
                <tr><td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;">Sale Price</td><td style="padding:10px 0;text-align:right;border-bottom:1px solid #f3f4f6;">₹${book.price}</td></tr>
                <tr><td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;">Your Share (75%)</td><td style="padding:10px 0;text-align:right;font-weight:600;color:#059669;border-bottom:1px solid #f3f4f6;">₹${sellerEarnings}</td></tr>
                <tr><td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;">Payment Method</td><td style="padding:10px 0;text-align:right;border-bottom:1px solid #f3f4f6;">${paymentMethod || 'UPI'}</td></tr>
                <tr><td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;">Transaction ID</td><td style="padding:10px 0;text-align:right;font-family:monospace;border-bottom:1px solid #f3f4f6;">${transactionId}</td></tr>
                <tr><td style="padding:10px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;">Date</td><td style="padding:10px 0;text-align:right;border-bottom:1px solid #f3f4f6;">${dateStr} (${dayStr})</td></tr>
                <tr><td style="padding:10px 0;color:#6b7280;">Time</td><td style="padding:10px 0;text-align:right;">${timeStr}</td></tr>
              </table>
              <div style="margin-top:24px;padding:16px;background:#ecfdf5;border-radius:10px;text-align:center;">
                <p style="margin:0;color:#059669;font-size:14px;">Thank you for selling on Grow Educators! Keep listing more books to earn more.</p>
              </div>
            </div>
            <div style="padding:16px 24px;background:#f3f4f6;text-align:center;color:#9ca3af;font-size:12px;">
              Grow Educators | <a href="mailto:support@groweducators.com" style="color:#059669;">support@groweducators.com</a>
            </div>
          </div>
        `
      };

      transporter.sendMail(mailOptions).catch(err => console.error('Seller payment notification email error:', err.message));
    }

    res.json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== QUIZZES ====================

app.get('/api/quizzes', async (req, res) => {
  try {
    const { subject, difficulty } = req.query;
    const filter = {};
    if (subject) filter.subject = subject;
    if (difficulty) filter.difficulty = difficulty;
    // Don't send questions to listing (hide correct answers)
    const quizzes = await Quiz.find(filter)
      .select('-questions.correctAnswer -questions.explanation')
      .sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single quiz for taking (includes questions but not answers)
app.get('/api/quizzes/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .select('-questions.correctAnswer -questions.explanation');
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    res.json(quiz);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get quiz for admin (includes answers)
app.get('/api/quizzes/:id/admin', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    res.json(quiz);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get quizzes created by authenticated teacher
app.get('/api/quizzes/my', authMiddleware, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/quizzes', optionalAuthMiddleware, async (req, res) => {
  try {
    const quizData = { ...req.body };
    // Set createdBy if user is authenticated
    if (req.user) {
      quizData.createdBy = req.user.id;
    }
    const quiz = new Quiz(quizData);
    await quiz.save();
    res.status(201).json(quiz);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/quizzes/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    res.json(quiz);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/quizzes/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id);
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    // Also delete related attempts
    await QuizAttempt.deleteMany({ quizId: req.params.id });
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit quiz attempt
app.post('/api/quizzes/:id/submit', authMiddleware, async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

    // Check if already attempted
    const existingAttempt = await QuizAttempt.findOne({
      userId: req.user.id,
      quizId: req.params.id,
    });
    if (existingAttempt) {
      return res.status(400).json({ error: 'You have already attempted this quiz' });
    }

    // Calculate score
    let score = 0;
    const results = quiz.questions.map((q, i) => {
      const isCorrect = answers[i] === q.correctAnswer;
      if (isCorrect) score += (q.marks || 1);
      return {
        questionText: q.text,
        selectedAnswer: answers[i],
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
        marks: q.marks || 1,
      };
    });

    const totalMarks = quiz.totalMarks;
    const percentage = Math.round((score / totalMarks) * 100);

    const attempt = new QuizAttempt({
      userId: req.user.id,
      quizId: quiz._id,
      answers,
      score,
      totalMarks,
      percentage,
      timeTaken,
    });
    await attempt.save();

    // Increment participants
    quiz.participants += 1;
    await quiz.save();

    res.json({ score, totalMarks, percentage, results, timeTaken });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's quiz attempts
app.get('/api/quiz-attempts', authMiddleware, async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ userId: req.user.id })
      .populate('quizId', 'title subject difficulty')
      .sort({ completedAt: -1 });
    res.json(attempts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get leaderboard for a quiz
app.get('/api/quizzes/:id/leaderboard', async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ quizId: req.params.id })
      .populate('userId', 'name avatar')
      .sort({ score: -1, timeTaken: 1 })
      .limit(20);
    const leaderboard = attempts.map((a, i) => ({
      rank: i + 1,
      name: a.userId?.name || 'Anonymous',
      avatar: a.userId?.avatar,
      score: a.score,
      totalMarks: a.totalMarks,
      percentage: a.percentage,
      timeTaken: a.timeTaken,
    }));
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Global leaderboard
app.get('/api/leaderboard', async (req, res) => {
  try {
    const pipeline = [
      {
        $group: {
          _id: '$userId',
          totalScore: { $sum: '$score' },
          totalMarks: { $sum: '$totalMarks' },
          quizzesAttempted: { $sum: 1 },
          avgPercentage: { $avg: '$percentage' },
        },
      },
      { $sort: { totalScore: -1 } },
      { $limit: 20 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
    ];
    const results = await QuizAttempt.aggregate(pipeline);
    const leaderboard = results.map((r, i) => ({
      rank: i + 1,
      name: r.user.name,
      avatar: r.user.avatar,
      totalScore: r.totalScore,
      quizzesAttempted: r.quizzesAttempted,
      avgPercentage: Math.round(r.avgPercentage),
    }));
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ENROLLMENTS ====================

app.get('/api/enrollments', authMiddleware, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ userId: req.user.id })
      .populate('courseId')
      .sort({ enrolledAt: -1 });
    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check if enrolled
app.get('/api/enrollments/check/:courseId', authMiddleware, async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      userId: req.user.id,
      courseId: req.params.courseId,
      paymentStatus: { $in: ['paid', 'free'] },
    });
    res.json({ enrolled: !!enrollment, enrollment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RAZORPAY PAYMENTS ====================

// Create order for course enrollment
app.post('/api/payments/create-course-order', authMiddleware, async (req, res) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    // Check if already enrolled
    const existing = await Enrollment.findOne({
      userId: req.user.id,
      courseId,
      paymentStatus: { $in: ['paid', 'free'] },
    });
    if (existing) return res.status(400).json({ error: 'Already enrolled' });

    if (course.price === 0) {
      // Free course - enroll directly
      const enrollment = new Enrollment({
        userId: req.user.id,
        courseId,
        paymentStatus: 'free',
      });
      await enrollment.save();
      course.students += 1;
      await course.save();
      return res.json({ free: true, enrollment });
    }

    const options = {
      amount: course.price * 100, // Razorpay expects amount in paise
      currency: 'INR',
      receipt: `course_${courseId}_${Date.now()}`,
    };
    const order = await razorpay.orders.create(options);

    // Create pending enrollment
    const enrollment = new Enrollment({
      userId: req.user.id,
      courseId,
      razorpayOrderId: order.id,
      paymentStatus: 'pending',
    });
    await enrollment.save();

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      enrollmentId: enrollment._id,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create order for book purchase
app.post('/api/payments/create-book-order', authMiddleware, async (req, res) => {
  try {
    const { items, address } = req.body;
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Add productIds to items
    for (const item of items) {
      if (item.bookId) {
        const book = await Book.findById(item.bookId);
        if (book) item.productId = book.productId || 'N/A';
      }
    }

    const options = {
      amount: total * 100,
      currency: 'INR',
      receipt: `book_order_${Date.now()}`,
    };
    const razorpayOrder = await razorpay.orders.create(options);

    const orderId = await generateOrderId();
    const order = new Order({
      orderId,
      userId: req.user.id,
      items,
      total,
      address: { ...address, email: req.user.email },
      paymentMethod: 'razorpay',
      razorpayOrderId: razorpayOrder.id,
      status: 'pending',
    });
    await order.save();

    res.json({
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      dbOrderId: order._id,
      trackingId: order.orderId,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify payment
app.post('/api/payments/verify', authMiddleware, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, type } = req.body;

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'placeholder')
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Payment verification failed' });
    }

    if (type === 'course') {
      const enrollment = await Enrollment.findOne({ razorpayOrderId: razorpay_order_id });
      if (enrollment) {
        enrollment.paymentStatus = 'paid';
        enrollment.razorpayPaymentId = razorpay_payment_id;
        await enrollment.save();
        // Increment student count
        await Course.findByIdAndUpdate(enrollment.courseId, { $inc: { students: 1 } });
      }
    } else if (type === 'book') {
      const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
      if (order) {
        order.status = 'paid';
        order.razorpayPaymentId = razorpay_payment_id;
        await order.save();
        
        // Update stock using smart helper (handles admin vs seller books differently)
        for (const item of order.items) {
          if (item.bookId) {
            const qty = item.quantity || 1;
            await updateBookStock(item.bookId, qty, order._id, order.userId);
          }
        }
        
        // Create admin notification for new order
        await createAdminNotification({
          type: 'new_order',
          title: 'New Order Received',
          message: `Order ${order.orderId} - ₹${order.total} (Online Payment)`,
          relatedId: order._id,
          relatedModel: 'Order',
          section: 'orders'
        });
        
        // Send order notification (email + WhatsApp data)
        sendOrderNotification(order, req.user).catch(err => console.error('Notification error:', err));
      }
    }

    res.json({ success: true, message: 'Payment verified' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// COD order for books
app.post('/api/orders/cod', authMiddleware, async (req, res) => {
  try {
    const { items, address, total } = req.body;
    
    // Validate stock before creating order
    for (const item of items) {
      if (item.bookId) {
        const book = await Book.findById(item.bookId);
        if (!book) {
          return res.status(400).json({ error: `Book "${item.title}" not found` });
        }
        if (book.quantity < (item.quantity || 1)) {
          return res.status(400).json({ 
            error: book.quantity === 0 
              ? `"${item.title}" is out of stock` 
              : `Only ${book.quantity} copies of "${item.title}" available`
          });
        }
        // Add productId to item
        item.productId = book.productId || 'N/A';
      }
    }
    
    const orderId = await generateOrderId();
    const order = new Order({
      orderId,
      userId: req.user.id,
      items,
      total,
      address: { ...address, email: req.user.email },
      paymentMethod: 'cod',
      status: 'pending',
    });
    await order.save();
    
    // Update stock using smart helper (handles admin vs seller books differently)
    for (const item of items) {
      if (item.bookId) {
        const qty = item.quantity || 1;
        await updateBookStock(item.bookId, qty, order._id, req.user.id);
      }
    }
    
    // Create admin notification for new order
    await createAdminNotification({
      type: 'new_order',
      title: 'New COD Order',
      message: `Order ${order.orderId} - ₹${order.total} (Cash on Delivery)`,
      relatedId: order._id,
      relatedModel: 'Order',
      section: 'orders'
    });
    
    // Send order notification (email + WhatsApp data)
    sendOrderNotification(order, req.user).catch(err => console.error('Notification error:', err));
    
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user orders
app.get('/api/orders', authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all orders (admin)
app.get('/api/orders/all', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const orders = await Order.find().populate('userId', 'name email').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update order status (admin) - restore stock on cancel
app.put('/api/orders/:id/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    
    const previousStatus = order.status;
    
    // If changing to cancelled and was not already cancelled, restore stock
    if (status === 'cancelled' && previousStatus !== 'cancelled') {
      for (const item of order.items) {
        if (item.bookId) {
          const qty = item.quantity || 1;
          await Book.findByIdAndUpdate(item.bookId, { 
            $inc: { quantity: qty, soldCount: -qty }
          });
        }
      }
    }
    
    // If un-cancelling (changing from cancelled to something else), decrement stock again
    if (previousStatus === 'cancelled' && status !== 'cancelled') {
      for (const item of order.items) {
        if (item.bookId) {
          const qty = item.quantity || 1;
          await Book.findByIdAndUpdate(item.bookId, { 
            $inc: { quantity: -qty, soldCount: qty }
          });
        }
      }
    }
    
    order.status = status;
    await order.save();
    
    // When order is delivered, credit seller earnings for sell-type books
    if (status === 'delivered' && previousStatus !== 'delivered') {
      for (const item of order.items) {
        if (item.bookId) {
          const book = await Book.findById(item.bookId);
          if (book && book.type === 'sell') {
            book.status = 'sold';
            book.soldAt = new Date();
            book.soldTo = order.userId;
            book.orderId = order._id;
            book.sellerEarnings = Math.round(book.price * 0.75 * 100) / 100;
            book.platformFee = Math.round(book.price * 0.20 * 100) / 100;
            book.deliveryFee = Math.round(book.price * 0.05 * 100) / 100;
            book.paymentStatus = 'pending';
            await book.save();
          }
        }
      }
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/orders/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ message: 'Order deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ADMIN NOTIFICATIONS ====================

// Get all admin notifications
app.get('/api/admin/notifications', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { unreadOnly, section, limit = 50 } = req.query;
    const filter = {};
    if (unreadOnly === 'true') filter.isRead = false;
    if (section) filter.section = section;
    
    const notifications = await AdminNotification.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get notification counts by section (for badges)
app.get('/api/admin/notifications/counts', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const counts = await AdminNotification.aggregate([
      { $match: { isRead: false } },
      { $group: { _id: '$section', count: { $sum: 1 } } }
    ]);
    
    // Also get total unread count
    const totalUnread = await AdminNotification.countDocuments({ isRead: false });
    
    // Format as object
    const countsBySection = { total: totalUnread };
    counts.forEach(c => {
      countsBySection[c._id] = c.count;
    });
    
    res.json(countsBySection);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark notification as read
app.put('/api/admin/notifications/:id/read', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const notification = await AdminNotification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ error: 'Notification not found' });
    res.json(notification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark all notifications as read (optionally by section)
app.put('/api/admin/notifications/mark-all-read', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { section } = req.body;
    const filter = { isRead: false };
    if (section) filter.section = section;
    
    const result = await AdminNotification.updateMany(filter, { isRead: true });
    res.json({ success: true, updated: result.modifiedCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete old notifications (cleanup)
app.delete('/api/admin/notifications/cleanup', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const result = await AdminNotification.deleteMany({
      isRead: true,
      createdAt: { $lt: thirtyDaysAgo }
    });
    res.json({ success: true, deleted: result.deletedCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== FORUM ====================

app.get('/api/forum', async (req, res) => {
  try {
    const { category, sort } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (sort === 'unanswered') {
      filter.$or = [{ replies: { $size: 0 } }, { replies: 0 }, { replies: { $exists: false } }];
      filter.aiResponse = { $exists: false };
    }
    let sortOption = { createdAt: -1 };
    if (sort === 'popular') sortOption = { upvotes: -1, createdAt: -1 };
    const posts = await ForumPost.find(filter).sort(sortOption);
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/forum/stats', async (req, res) => {
  try {
    const totalQuestions = await ForumPost.countDocuments();
    const repliesAgg = await ForumPost.aggregate([
      { $project: { replyCount: { $cond: { if: { $isArray: '$replies' }, then: { $size: '$replies' }, else: 0 } } } },
      { $group: { _id: null, total: { $sum: '$replyCount' } } }
    ]);
    const activeUsers = await ForumPost.distinct('authorId');
    const expertAnswers = await ForumPost.countDocuments({ isExpertAnswer: true });
    res.json({
      totalQuestions,
      totalAnswers: repliesAgg[0]?.total || 0,
      activeUsers: activeUsers.length,
      expertAnswers,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/forum', authMiddleware, async (req, res) => {
  try {
    const post = new ForumPost({
      ...req.body,
      author: req.user.name,
      authorId: req.user.id,
    });
    await post.save();

    // Auto-reply with AI if Gemini is available
    if (genAI) {
      try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        const prompt = `You are an expert tutor for JEE/NEET students in India. A student has asked the following question in the "${post.category}" category:

Title: ${post.title}
Question: ${post.content}

Provide a detailed, helpful answer. Include:
1. Clear explanation of the concept
2. Relevant formulas if applicable
3. Step-by-step solution if it's a problem
4. Tips for remembering the concept

Keep your answer educational and encouraging. Format with markdown for readability.`;

        const result = await model.generateContent(prompt);
        const aiResponse = result.response.text();
        
        post.aiResponse = aiResponse;
        post.aiResponseAt = new Date();
        await post.save();
      } catch (aiError) {
        console.error('AI response error:', aiError.message);
        // Continue without AI response if it fails
      }
    }

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/forum/:id', authMiddleware, async (req, res) => {
  try {
    await ForumPost.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/forum/:id/upvote', authMiddleware, async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const userId = req.user.id;
    const idx = post.upvotedBy.indexOf(userId);
    if (idx > -1) {
      post.upvotedBy.splice(idx, 1);
      post.upvotes = Math.max(0, post.upvotes - 1);
    } else {
      post.upvotedBy.push(userId);
      post.upvotes += 1;
    }
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/forum/:id/reply', authMiddleware, async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    post.replies.push({
      content: req.body.content,
      author: req.user.name,
      authorId: req.user.id,
    });
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/forum/:id/resolve', authMiddleware, async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (String(post.authorId) !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only the author or admin can resolve' });
    }
    post.isResolved = !post.isResolved;
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== LIVE CLASSES ====================

app.get('/api/live-classes', async (req, res) => {
  try {
    const { subject, isLive, upcoming } = req.query;
    const filter = {};
    if (subject) filter.subject = subject;
    if (isLive === 'true') filter.isLive = true;
    if (upcoming === 'true') filter.scheduledTime = { $gte: new Date() };
    const classes = await LiveClass.find(filter).sort({ scheduledTime: -1 });
    res.json(classes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/live-classes/:id', async (req, res) => {
  try {
    const liveClass = await LiveClass.findById(req.params.id);
    if (!liveClass) return res.status(404).json({ error: 'Live class not found' });
    res.json(liveClass);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/live-classes', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const liveClass = new LiveClass(req.body);
    await liveClass.save();
    res.status(201).json(liveClass);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/live-classes/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const liveClass = await LiveClass.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!liveClass) return res.status(404).json({ error: 'Live class not found' });
    res.json(liveClass);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/live-classes/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const liveClass = await LiveClass.findByIdAndDelete(req.params.id);
    if (!liveClass) return res.status(404).json({ error: 'Live class not found' });
    res.json({ message: 'Live class deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/live-classes/:id/view', async (req, res) => {
  try {
    const liveClass = await LiveClass.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewCount: 1 } },
      { new: true }
    );
    res.json(liveClass);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== TEST SERIES ====================

app.get('/api/test-series', async (req, res) => {
  try {
    const { exam, difficulty } = req.query;
    const filter = {};
    if (exam) filter.exam = exam;
    if (difficulty) filter.difficulty = difficulty;
    const tests = await TestSeries.find(filter)
      .select('-questions.correctAnswer -questions.explanation')
      .sort({ createdAt: -1 });
    res.json(tests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/test-series/:id', async (req, res) => {
  try {
    const test = await TestSeries.findById(req.params.id)
      .select('-questions.correctAnswer -questions.explanation');
    if (!test) return res.status(404).json({ error: 'Test not found' });
    res.json(test);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/test-series/:id/admin', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const test = await TestSeries.findById(req.params.id);
    if (!test) return res.status(404).json({ error: 'Test not found' });
    res.json(test);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/test-series', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const test = new TestSeries(req.body);
    await test.save();
    res.status(201).json(test);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/test-series/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const test = await TestSeries.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!test) return res.status(404).json({ error: 'Test not found' });
    res.json(test);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/test-series/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const test = await TestSeries.findByIdAndDelete(req.params.id);
    if (!test) return res.status(404).json({ error: 'Test not found' });
    await TestAttempt.deleteMany({ testId: req.params.id });
    res.json({ message: 'Test deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/test-series/:id/submit', authMiddleware, async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const test = await TestSeries.findById(req.params.id);
    if (!test) return res.status(404).json({ error: 'Test not found' });

    // Check if already attempted
    const existingAttempt = await TestAttempt.findOne({
      userId: req.user.id,
      testId: req.params.id,
    });
    if (existingAttempt) {
      return res.status(400).json({ error: 'You have already attempted this test' });
    }

    // Calculate score
    let score = 0;
    const results = test.questions.map((q, i) => {
      const isCorrect = answers[i] === q.correctAnswer;
      if (isCorrect) score += (q.marks || 1);
      return {
        questionText: q.text,
        selectedAnswer: answers[i],
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
        marks: q.marks || 1,
      };
    });

    const totalMarks = test.totalMarks;
    const percentage = Math.round((score / totalMarks) * 100);

    // Save attempt first
    const attempt = new TestAttempt({
      userId: req.user.id,
      testId: test._id,
      answers,
      score,
      totalMarks,
      percentage,
      timeTaken,
    });
    await attempt.save();

    // Increment participants
    test.participants += 1;
    await test.save();

    // Calculate rank and percentile
    const allAttempts = await TestAttempt.find({ testId: test._id }).sort({ score: -1, timeTaken: 1 });
    let rank = 1;
    for (const a of allAttempts) {
      if (a._id.toString() === attempt._id.toString()) break;
      rank++;
    }
    const percentile = Math.round(((allAttempts.length - rank) / allAttempts.length) * 100);

    attempt.rank = rank;
    attempt.percentile = percentile;
    await attempt.save();

    res.json({ score, totalMarks, percentage, rank, percentile, results, timeTaken });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/test-series/:id/leaderboard', async (req, res) => {
  try {
    const attempts = await TestAttempt.find({ testId: req.params.id })
      .populate('userId', 'name avatar')
      .sort({ score: -1, timeTaken: 1 })
      .limit(50);
    const leaderboard = attempts.map((a, i) => ({
      rank: i + 1,
      name: a.userId?.name || 'Anonymous',
      avatar: a.userId?.avatar,
      score: a.score,
      totalMarks: a.totalMarks,
      percentage: a.percentage,
      timeTaken: a.timeTaken,
    }));
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/test-attempts', authMiddleware, async (req, res) => {
  try {
    const attempts = await TestAttempt.find({ userId: req.user.id })
      .populate('testId', 'title exam difficulty')
      .sort({ completedAt: -1 });
    res.json(attempts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== DAILY PRACTICE PROBLEMS (DPP) ====================

app.get('/api/dpp/today', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const dpps = await DPP.find({
      date: { $gte: today, $lt: tomorrow }
    }).select('-questions.correctAnswer -questions.explanation');
    res.json(dpps);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/dpp/:date/:subject', async (req, res) => {
  try {
    const date = new Date(req.params.date);
    date.setHours(0, 0, 0, 0);
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    
    const dpp = await DPP.findOne({
      date: { $gte: date, $lt: nextDay },
      subject: req.params.subject
    }).select('-questions.correctAnswer -questions.explanation');
    
    if (!dpp) return res.status(404).json({ error: 'DPP not found' });
    res.json(dpp);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/dpp/:id/admin', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const dpp = await DPP.findById(req.params.id);
    if (!dpp) return res.status(404).json({ error: 'DPP not found' });
    res.json(dpp);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/dpp', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const dpp = new DPP(req.body);
    await dpp.save();
    res.status(201).json(dpp);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/dpp/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const dpp = await DPP.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!dpp) return res.status(404).json({ error: 'DPP not found' });
    res.json(dpp);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/dpp/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const dpp = await DPP.findByIdAndDelete(req.params.id);
    if (!dpp) return res.status(404).json({ error: 'DPP not found' });
    await DPPAttempt.deleteMany({ dppId: req.params.id });
    res.json({ message: 'DPP deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/dpp/all', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const dpps = await DPP.find().sort({ date: -1 });
    res.json(dpps);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/dpp/:id/submit', authMiddleware, async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const dpp = await DPP.findById(req.params.id);
    if (!dpp) return res.status(404).json({ error: 'DPP not found' });

    // Check if already attempted today
    const existingAttempt = await DPPAttempt.findOne({
      userId: req.user.id,
      dppId: req.params.id,
    });
    if (existingAttempt) {
      return res.status(400).json({ error: 'You have already attempted this DPP' });
    }

    // Calculate score
    let score = 0;
    const results = dpp.questions.map((q, i) => {
      const isCorrect = answers[i] === q.correctAnswer;
      if (isCorrect) score += (q.marks || 1);
      return {
        questionText: q.text,
        selectedAnswer: answers[i],
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
        marks: q.marks || 1,
      };
    });

    const totalMarks = dpp.totalMarks || dpp.questions.reduce((sum, q) => sum + (q.marks || 1), 0);
    const percentage = Math.round((score / totalMarks) * 100);

    const attempt = new DPPAttempt({
      userId: req.user.id,
      dppId: dpp._id,
      answers,
      score,
      totalMarks,
      percentage,
      timeTaken,
    });
    await attempt.save();

    // Update streak
    let streak = await UserStreak.findOne({ userId: req.user.id });
    if (!streak) {
      streak = new UserStreak({ userId: req.user.id });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastAttempt = streak.lastAttemptDate ? new Date(streak.lastAttemptDate) : null;
    
    if (lastAttempt) {
      lastAttempt.setHours(0, 0, 0, 0);
      const dayDiff = Math.floor((today - lastAttempt) / (1000 * 60 * 60 * 24));
      
      if (dayDiff === 1) {
        streak.currentStreak += 1;
      } else if (dayDiff > 1) {
        streak.currentStreak = 1;
      }
    } else {
      streak.currentStreak = 1;
    }

    if (streak.currentStreak > streak.longestStreak) {
      streak.longestStreak = streak.currentStreak;
    }
    streak.lastAttemptDate = new Date();
    streak.totalCompleted += 1;
    await streak.save();

    res.json({ score, totalMarks, percentage, results, streak: streak.currentStreak });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/dpp/streak', authMiddleware, async (req, res) => {
  try {
    let streak = await UserStreak.findOne({ userId: req.user.id });
    if (!streak) {
      streak = { currentStreak: 0, longestStreak: 0, totalCompleted: 0 };
    }
    res.json(streak);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/dpp/leaderboard', async (req, res) => {
  try {
    const streaks = await UserStreak.find()
      .populate('userId', 'name avatar')
      .sort({ currentStreak: -1, totalCompleted: -1 })
      .limit(20);
    const leaderboard = streaks.map((s, i) => ({
      rank: i + 1,
      name: s.userId?.name || 'Anonymous',
      avatar: s.userId?.avatar,
      currentStreak: s.currentStreak,
      longestStreak: s.longestStreak,
      totalCompleted: s.totalCompleted,
    }));
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/dpp/history', authMiddleware, async (req, res) => {
  try {
    const attempts = await DPPAttempt.find({ userId: req.user.id })
      .populate('dppId', 'title subject date')
      .sort({ completedAt: -1 });
    res.json(attempts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== BLOG / ARTICLES ====================

function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

app.get('/api/articles', async (req, res) => {
  try {
    const { category, tag, search } = req.query;
    const filter = { isPublished: true };
    if (category) filter.category = category;
    if (tag) filter.tags = tag;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } },
      ];
    }
    const articles = await Article.find(filter).sort({ publishedAt: -1, createdAt: -1 });
    res.json(articles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/articles/all', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const articles = await Article.find().sort({ createdAt: -1 });
    res.json(articles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/articles/popular', async (req, res) => {
  try {
    const articles = await Article.find({ isPublished: true })
      .sort({ views: -1 })
      .limit(5);
    res.json(articles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/articles/:slug', async (req, res) => {
  try {
    const article = await Article.findOneAndUpdate(
      { slug: req.params.slug },
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!article) return res.status(404).json({ error: 'Article not found' });
    res.json(article);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/articles', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const slug = req.body.slug || generateSlug(req.body.title);
    const article = new Article({
      ...req.body,
      slug,
      author: req.user.name,
      authorId: req.user.id,
    });
    await article.save();
    res.status(201).json(article);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Article with this title already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/articles/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (req.body.title && !req.body.slug) {
      req.body.slug = generateSlug(req.body.title);
    }
    const article = await Article.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!article) return res.status(404).json({ error: 'Article not found' });
    res.json(article);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/articles/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const article = await Article.findByIdAndDelete(req.params.id);
    if (!article) return res.status(404).json({ error: 'Article not found' });
    res.json({ message: 'Article deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/articles/:id/publish', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ error: 'Article not found' });
    article.isPublished = !article.isPublished;
    if (article.isPublished && !article.publishedAt) {
      article.publishedAt = new Date();
    }
    await article.save();
    res.json(article);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/articles/:id/like', authMiddleware, async (req, res) => {
  try {
    const article = await Article.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );
    if (!article) return res.status(404).json({ error: 'Article not found' });
    res.json(article);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== USERS (Admin) ====================

app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const { password, ...updates } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== STATS ====================

app.get('/api/stats', async (req, res) => {
  try {
    const [users, courses, books, materials, quizzes, orders, enrollments] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Book.countDocuments({ $or: [{ status: 'approved' }, { status: { $exists: false } }] }),
      Material.countDocuments(),
      Quiz.countDocuments(),
      Order.countDocuments(),
      Enrollment.countDocuments({ paymentStatus: { $in: ['paid', 'free'] } }),
    ]);
    const revenue = await Order.aggregate([
      { $match: { status: { $in: ['paid', 'shipped', 'delivered'] } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]);
    const courseRevenue = await Enrollment.aggregate([
      { $match: { paymentStatus: 'paid' } },
      {
        $lookup: {
          from: 'courses',
          localField: 'courseId',
          foreignField: '_id',
          as: 'course',
        },
      },
      { $unwind: '$course' },
      { $group: { _id: null, total: { $sum: '$course.price' } } },
    ]);
    res.json({
      users, courses, books, materials, quizzes, orders, enrollments,
      bookRevenue: revenue[0]?.total || 0,
      courseRevenue: courseRevenue[0]?.total || 0,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Test email endpoint (for debugging)
app.post('/api/test-email', authMiddleware, async (req, res) => {
  try {
    const { email } = req.body;
    const testEmail = email || req.user.email;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: testEmail,
      subject: 'Test Email - Grow Educators',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background: #f0fdf4; border-radius: 10px;">
          <h2 style="color: #10b981;">Email Test Successful!</h2>
          <p>If you're seeing this, email notifications are working correctly.</p>
          <p>Sent at: ${new Date().toLocaleString()}</p>
          <p style="color: #6b7280; font-size: 12px;">- Grow Educators Team</p>
        </div>
      `
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`✅ Test email sent to ${testEmail}`);
    res.json({ success: true, message: `Test email sent to ${testEmail}` });
  } catch (error) {
    console.error('❌ Test email failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Razorpay key (for frontend)
app.get('/api/config/razorpay', (req, res) => {
  res.json({ keyId: process.env.RAZORPAY_KEY_ID || '' });
});

// ==================== CHATBOT ROUTES ====================
const chatbotRoutes = require('./routes/chatbot');
app.use('/api/chatbot', chatbotRoutes);

// ==================== CONTACT FORM EMAIL ====================
app.post('/api/send-email', async (req, res) => {
  try {
    const { name, phone, email, studentClass, course, preferredTime, message, consent } = req.body;
    if (!name || !phone || !studentClass || !course || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const adminMailOptions = {
      from: process.env.EMAIL_USER || 'noreply@groweducators.com',
      to: 'sachin.b.yadav1488@gmail.com',
      subject: `New Inquiry from ${name} - ${course}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #14b8a6 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0;">
            <h2 style="margin: 0;">New Student Inquiry</h2>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">From Grow Educators Contact Form</p>
          </div>
          <div style="background: #f3f4f6; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e5e7eb; border-top: none;">
            <table style="width: 100%; margin-bottom: 20px;">
              <tr><td style="padding: 10px 0; font-weight: bold;">Name:</td><td>${name}</td></tr>
              <tr><td style="padding: 10px 0; font-weight: bold;">Phone:</td><td><a href="tel:${phone}">${phone}</a></td></tr>
              ${email ? `<tr><td style="padding: 10px 0; font-weight: bold;">Email:</td><td><a href="mailto:${email}">${email}</a></td></tr>` : ''}
              <tr><td style="padding: 10px 0; font-weight: bold;">Class:</td><td>${studentClass}</td></tr>
              <tr><td style="padding: 10px 0; font-weight: bold;">Course:</td><td>${course}</td></tr>
              ${preferredTime ? `<tr><td style="padding: 10px 0; font-weight: bold;">Preferred Time:</td><td>${preferredTime}</td></tr>` : ''}
            </table>
            <div style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #10b981;">
              <h4 style="margin: 0 0 10px 0;">Message:</h4>
              <p style="margin: 0; line-height: 1.6;">${message.replace(/\n/g, '<br>')}</p>
            </div>
            ${consent ? '<p style="color: #6b7280; font-size: 12px; margin-top: 15px;">Student opted to receive updates via WhatsApp/Call</p>' : ''}
          </div>
        </div>
      `
    };
    const studentMailOptions = {
      from: process.env.EMAIL_USER || 'noreply@groweducators.com',
      to: email,
      subject: 'Thank You for Your Inquiry - Grow Educators',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #14b8a6 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0;">
            <h2 style="margin: 0;">Thank You, ${name}!</h2>
          </div>
          <div style="background: #ffffff; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e5e7eb; border-top: none;">
            <p>Thank you for choosing <strong>Grow Educators</strong>! We've received your inquiry for <strong>${course}</strong> and will contact you soon at <strong>${phone}</strong>.</p>
          </div>
        </div>
      `
    };
    await transporter.sendMail(adminMailOptions);
    if (email) await transporter.sendMail(studentMailOptions);
    res.status(200).json({ success: true, message: 'Inquiry submitted successfully.' });
  } catch (error) {
    console.error('Email send error:', error);
    res.status(500).json({ error: 'Failed to send inquiry.' });
  }
});

// ==================== SEED DEFAULT ADMIN ====================
async function seedAdmin() {
  try {
    const adminExists = await User.findOne({ role: 'super-admin' });
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      await User.create({
        name: 'Administrator',
        email: 'admin@groweducators.com',
        password: hashedPassword,
        role: 'super-admin',
      });
      console.log('Default admin created: admin@groweducators.com / admin123');
    }
  } catch (err) {
    // Ignore duplicate key errors during seeding
  }
}

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size too large (max 50MB)' });
    }
  }
  res.status(500).json({ error: error.message });
});

// Start server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API URL: http://localhost:${PORT}/api`);
  await seedAdmin();
});

module.exports = app;
