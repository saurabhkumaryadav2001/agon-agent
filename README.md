# Grow Educators - Full Stack Setup

Complete educational platform with file upload to database.

## 🎯 What's New

✅ **Database Storage**: All files (PDFs, videos, documents) are now stored in MongoDB with metadata  
✅ **File Upload**: Upload files directly from your computer  
✅ **Persistent Data**: Data survives page refreshes and browser restarts  
✅ **Full CRUD**: Create, Read, Update, Delete for all content types  

## 🌐 Live Demo

**Frontend**: https://xoj38r.vercel.app  
**Admin Panel**: https://xoj38r.vercel.app/admin

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)

### 1. Clone and Setup Frontend

```bash
# Install frontend dependencies
npm install

# Build for production
npm run build

# Or run locally
npm run dev
```

### 2. Setup Backend

```bash
# Navigate to server folder
cd server

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your MongoDB URI
MONGODB_URI=mongodb://localhost:27017/grow-educators
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/grow-educators

# Start server
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Configure Frontend API URL

Create `.env` file in root folder:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Access the App

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Admin: http://localhost:5173/admin

## 📊 Features

### Admin Panel
- 📚 **Courses**: Add, view, delete courses
- 📚 **Books**: Manage store inventory
- 📄 **Materials**: Upload PDFs, videos, documents to database
- 🎯 **Quizzes**: Create quizzes
- 👥 **Users**: Manage user accounts
- 📊 **Dashboard**: View statistics

### File Upload
- Upload PDFs, videos, documents
- Files stored on server with metadata in MongoDB
- View/download uploaded files
- Delete files (removes from server and database)

## 📤 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/materials | List all materials |
| POST | /api/materials | Upload new file |
| DELETE | /api/materials/:id | Delete file |
| GET | /api/courses | List courses |
| POST | /api/courses | Add course |
| GET | /api/stats | Dashboard stats |

## 🐳 Deploying Backend

### Option 1: Render.com (Free)

1. Push your code to GitHub
2. Go to https://render.com
3. Create new Web Service
4. Connect GitHub repo
5. Settings:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Root Directory**: `server`
6. Add Environment Variable: `MONGODB_URI` (from MongoDB Atlas)
7. Deploy!

### Option 2: Railway.app

1. Push code to GitHub
2. Go to https://railway.app
3. New Project → Deploy from GitHub
4. Add MongoDB plugin or use Atlas
5. Deploy!

### MongoDB Atlas Setup

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create new cluster (free tier)
3. Database Access → Create User
4. Network Access → Add IP (0.0.0.0/0 for all)
5. Clusters → Connect → Drivers → Node.js
6. Copy connection string

## 📁 Project Structure

```
grow-educators/
├── src/                    # Frontend React code
│   ├── pages/
│   │   ├── Admin.tsx      # Admin panel with API integration
│   └── ...
├── server/                 # Backend Node.js code
│   ├── index.js           # Express server with MongoDB
│   ├── package.json
│   └── uploads/           # Uploaded files stored here
├── dist/                   # Frontend build output
└── package.json
```

## 🔧 Troubleshooting

**"Cannot connect to backend"**
- Check if backend is running on port 5000
- Verify API_URL in frontend matches backend URL
- Check CORS is enabled in backend

**"MongoDB connection error"**
- Verify MongoDB is running locally
- Check connection string in .env
- For Atlas: Whitelist your IP address

**"File upload fails"**
- Check file size (max 50MB)
- Verify uploads folder exists in server/
- Check file type is allowed

## 📖 Environment Variables

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

### Backend (server/.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/grow-educators
NODE_ENV=development
```

## 🎨 Customization

### Change Upload Limit
Edit `server/index.js`:
```javascript
limits: { fileSize: 100 * 1024 * 1024 } // 100MB
```

### Add More File Types
Edit fileFilter in `server/index.js`:
```javascript
const allowedTypes = /pdf|mp4|mov|avi|doc|docx|ppt|pptx|xls|xlsx/;
```

### Use Cloud Storage
Uncomment Cloudinary code in `server/index.js` and add credentials to `.env`:
```env
CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx
```

## 📱 Connect Frontend to Deployed Backend

After deploying backend, update frontend:

1. Create `.env` in root:
```env
VITE_API_URL=https://your-backend-url.onrender.com/api
```

2. Rebuild and redeploy frontend to Vercel

## 🌐 Live URLs

| Service | URL |
|---------|-----|
| Frontend (Vercel) | https://xoj38r.vercel.app |
| Admin Panel | https://xoj38r.vercel.app/admin |
| Backend (local) | http://localhost:5000 |

## 🚀 Next Steps

1. ✅ Setup MongoDB (local or Atlas)
2. ✅ Start backend server
3. ✅ Configure frontend API URL
4. ✅ Test file upload in Admin → Materials
5. ✅ Deploy backend to Render/Railway
6. ✅ Update frontend with deployed backend URL
7. ✅ Redeploy frontend

## 📞 Support

For issues:
1. Check server logs: `npm run dev` in server folder
2. Check browser console for frontend errors
3. Verify MongoDB connection
4. Check network tab for API requests

Happy uploading! 🚀
