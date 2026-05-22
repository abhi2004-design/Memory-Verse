# 🧠 Digital Memory Timeline

## How to Run

### Step 1 — Set up backend .env
Copy `backend/.env.example` to `backend/.env` and fill in your real values:
```
MONGODB_URI=your mongodb connection string
JWT_SECRET=any long random string
CLOUDINARY_CLOUD_NAME=your cloudinary name
CLOUDINARY_API_KEY=your cloudinary key
CLOUDINARY_API_SECRET=your cloudinary secret
```

### Step 2 — Install & run backend
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:5000
```

### Step 3 — Install & run frontend
```bash
cd frontend
npm install
npm run dev
# Opens on http://localhost:5173
```

## Project Structure
```
backend/
  config/        → cloudinary.js, db.js
  controllers/   → auth.controller.js, memory.controller.js
  middleware/    → auth.middleware.js, errorHandler.js, validate.middleware.js
  models/        → User.js, Memory.js
  routes/        → auth.routes.js, memory.routes.js
  utils/         → generateToken.js
  server.js
  package.json

frontend/
  src/
    context/     → AuthContext.jsx
    components/  → Layout.jsx, LoadingSpinner.jsx
    pages/       → Login.jsx, Register.jsx, Timeline.jsx, Upload.jsx
    App.jsx
    main.jsx
    index.css
  index.html
  vite.config.js
  tailwind.config.js
  postcss.config.js
  package.json
```

## Features
- Register & Login with JWT
- Upload photos and videos (stored on Cloudinary)
- Write text notes
- Tag memories with moods & custom tags
- Filter and search memories
- Delete memories
