# NGROK SETUP GUIDE FOR LOGIN ISSUES

## Problem
When using ngrok to test the application from other locations, login fails due to:
1. CORS policy blocking ngrok URLs
2. Missing credentials flag in requests
3. API URL not pointing to ngrok tunnel
4. Token not being sent properly across origins

## Solution

### Step 1: Backend Configuration (.env)
Create or update your `.backend/.env` file with:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=requirements_db
PORT=5000
NODE_ENV=development
JWT_SECRET=your_secure_jwt_secret_here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
UPLOAD_DIR=uploads
```

**Important**: Keep JWT_SECRET consistent for token verification.

### Step 2: Frontend Configuration (.env.local)
Create a `.env.local` file in the `frontend/` folder:

```
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 3: Using ngrok

**Terminal 1 - Start Backend:**
```bash
cd backend
npm install
npm start
```

**Terminal 2 - Expose Backend with ngrok:**
```bash
ngrok http 5000
```
You'll see output like:
```
Forwarding: https://abc123def456.ngrok.io -> http://localhost:5000
```

**Terminal 3 - Start Frontend:**
```bash
cd frontend
npm install
npm start
```

**Terminal 4 (Optional) - Access from another device:**
Simply navigate to your frontend URL from another machine

### Step 4: Frontend Configuration for ngrok

If you need to access the frontend from another device via ngrok:

**Terminal 3B - Expose Frontend (Optional):**
```bash
ngrok http 3000
```

Then update `frontend/.env.local` with the backend ngrok URL:
```
REACT_APP_API_URL=https://your-backend-ngrok-url.ngrok.io/api
```

### Step 5: Testing

1. Open frontend in browser (local or ngrok URL)
2. Try logging in with existing account credentials
3. Check browser console (F12) for API URL and network requests
4. Check backend console for CORS and authorization logs

### Troubleshooting

**If login still fails:**

1. Check backend console for errors
2. Open browser DevTools (F12) → Network tab
3. Try to login and inspect the `/auth/login` request
4. Check Response tab for error messages
5. Verify `REACT_APP_API_URL` is correct in frontend

**Common issues:**

- **"CORS error"**: Backend CORS now accepts all ngrok.io URLs
- **"No token provided"**: Make sure Authorization header is set
- **"Invalid token"**: Ensure JWT_SECRET matches in .env
- **Network timeout**: Increase timeout in frontend api.js (already set to 30s)

### Fixed Issues

✅ CORS now accepts ngrok URLs
✅ Axios credentials flag enabled
✅ Better error logging in Login component
✅ Increased request timeout from 10s to 30s
✅ Better error messages
