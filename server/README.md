# Grow Educators Backend API

This is the backend API server for Grow Educators that handles file uploads and database storage.

## Features

- **File Upload**: Upload PDFs, videos, and documents to the server
- **MongoDB Database**: Store all data persistently
- **REST API**: Full CRUD operations for Courses, Books, Materials, Quizzes, and Users
- **Static File Serving**: Access uploaded files via URLs

## Setup Instructions

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Setup MongoDB

Option A: Local MongoDB
- Install MongoDB Community Edition from https://www.mongodb.com/try/download/community
- Start MongoDB service

Option B: MongoDB Atlas (Cloud)
- Create account at https://www.mongodb.com/cloud/atlas
- Create a new cluster
- Get your connection string

### 3. Environment Variables

Create a `.env` file in the server folder:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/grow-educators
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/grow-educators
NODE_ENV=development
```

### 4. Start the Server

```bash
# Development mode with auto-reload
npm run dev

# OR Production mode
npm start
```

The server will start on `http://localhost:5000`

### 5. Test the API

Visit: http://localhost:5000/api/health

You should see: `{"status":"OK","message":"Server is running"}`

## API Endpoints

### Materials (File Upload)
- `GET /api/materials` - Get all materials
- `POST /api/materials` - Upload new material (multipart/form-data)
- `DELETE /api/materials/:id` - Delete material
- `GET /api/materials/:id/download` - Download file

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Add new course
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### Books
- `GET /api/books` - Get all books
- `POST /api/books` - Add new book
- `DELETE /api/books/:id` - Delete book

### Quizzes
- `GET /api/quizzes` - Get all quizzes
- `POST /api/quizzes` - Add new quiz
- `DELETE /api/quizzes/:id` - Delete quiz

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Add new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Stats
- `GET /api/stats` - Get dashboard statistics

## File Upload Example

```javascript
const formData = new FormData();
formData.append('title', 'Physics Notes');
formData.append('description', 'Chapter 1 notes');
formData.append('subject', 'Physics');
formData.append('type', 'PDF');
formData.append('file', fileInput.files[0]);

fetch('http://localhost:5000/api/materials', {
  method: 'POST',
  body: formData
});
```

## Deploying to Production

### Option 1: Render.com (Recommended - Free)

1. Push code to GitHub
2. Create account on https://render.com
3. Create new Web Service
4. Connect your GitHub repo
5. Set build command: `npm install`
6. Set start command: `npm start`
7. Add environment variables (MONGODB_URI from Atlas)
8. Deploy!

### Option 2: Railway.app

1. Push code to GitHub
2. Create account on https://railway.app
3. New Project → Deploy from GitHub
4. Add MongoDB plugin or use Atlas URI
5. Deploy!

### Option 3: Heroku

1. Install Heroku CLI
2. `heroku create your-app-name`
3. `git push heroku main`
4. Set config vars: `heroku config:set MONGODB_URI=your_uri`

## File Storage

Uploaded files are stored in the `/uploads` folder. In production, you should use:
- **Cloudinary** (configured in code)
- **AWS S3**
- **Google Cloud Storage**

To use Cloudinary, update the `.env`:
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## Important Notes

1. **CORS**: Frontend and backend must be on the same domain or CORS enabled (already configured)
2. **File Size Limit**: 50MB maximum per file
3. **Allowed Files**: PDF, MP4, MOV, AVI, DOC, DOCX, Images
4. **Database**: MongoDB stores file metadata, actual files stored on disk

## Troubleshooting

**MongoDB connection error?**
- Check if MongoDB is running locally
- Verify connection string in .env
- For Atlas: Whitelist your IP address

**File upload not working?**
- Check uploads folder exists
- Verify file size under 50MB
- Check file type is allowed

**CORS errors?**
- Backend must be running
- Check API_URL in frontend matches backend URL
