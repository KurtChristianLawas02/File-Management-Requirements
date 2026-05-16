# LOGIN TROUBLESHOOTING GUIDE

## Quick Start with ngrok

### Prerequisites
- Node.js installed
- MySQL/XAMPP running
- ngrok installed (download from https://ngrok.com)

### Step-by-Step Instructions

#### 1. Backend Setup

```bash
cd backend
npm install
```

Create or verify `.env` file has these essentials:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=requirements_db
PORT=5000
NODE_ENV=development
JWT_SECRET=your_very_secure_secret_key_12345
JWT_EXPIRE=7d
```

Start backend:
```bash
npm start
```

You should see:
```
✓ Database connection established
✓ Database models synchronized
✓ Server running on http://localhost:5000
```

#### 2. Expose Backend with ngrok

In a new terminal:
```bash
ngrok http 5000
```

Copy the ngrok URL (looks like: `https://abc123.ngrok.io`)

#### 3. Frontend Setup

In a new terminal:
```bash
cd frontend
npm install
```

Create `.env.local` file in frontend folder:
```
REACT_APP_API_URL=http://localhost:5000/api
```

Start frontend:
```bash
npm start
```

#### 4. Testing Login

1. Open http://localhost:3000 in browser
2. Open Browser DevTools (F12)
3. Go to Console tab
4. Try logging in with test credentials

**Expected console output:**
```
API URL: http://localhost:5000/api
Attempting login for: admin@example.com
Login response: {...token..., ...user...}
Login successful!
```

#### 5. Accessing from Another Machine (via ngrok)

Once backend ngrok is running, get the ngrok URL.

**Option A: Frontend on local machine, Backend via ngrok**
- Update frontend `.env.local`:
  ```
  REACT_APP_API_URL=https://your-ngrok-url.ngrok.io/api
  ```
- Reload frontend (npm start if needed)
- Access frontend from http://localhost:3000

**Option B: Both via ngrok**
- Expose frontend: `ngrok http 3000` (in another terminal)
- Update `.env.local` with backend ngrok URL
- Reload frontend
- Access from the frontend ngrok URL

---

## Debugging Login Issues

### Issue: "Login failed"

**Check backend logs:**
```
[TIMESTAMP] POST /api/auth/login
```

Should show request received. If not, CORS issue.

**Check frontend console:**
- Network tab → auth/login request
- Look at Response tab for error details

### Issue: "CORS error"

**Already fixed!** Server now accepts:
- All `*.ngrok.io` domains
- Localhost (3000, 5000)
- Custom FRONTEND_URL from .env

If still blocked, check:
1. Browser console for exact error
2. Backend logs for CORS rejection
3. Verify `.env` FRONTEND_URL is set if using custom domain

### Issue: "Invalid token"

**Causes:**
1. JWT_SECRET mismatch between frontend and backend
2. Token expired (check JWT_EXPIRE)
3. Token not stored in localStorage

**Check:**
```javascript
// In browser console:
localStorage.getItem('token')  // Should show a long string
localStorage.getItem('user')   // Should show user JSON
```

### Issue: "Invalid email or password"

**Check:**
1. User exists in database
2. User account is active (is_active = true)
3. Password is correct
4. Email matches case (usually case-insensitive in DB)

**Test with:**
- Default admin if created during setup
- Manually check database: `SELECT * FROM users;`

### Issue: "Request timeout"

**Already fixed!** Timeout increased from 10s to 30s.

If still timing out:
1. Check backend is running
2. Check ngrok tunnel is active
3. Check network connection
4. Check browser DevTools Network tab for slow requests

---

## Network Inspection

### Test API directly

**Using curl (Windows PowerShell):**
```powershell
$body = @{
    email = "admin@example.com"
    password = "password123"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body
```

**Using curl (Terminal):**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'
```

Expected response:
```json
{
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOi...",
    "user": {
      "id": 1,
      "email": "admin@example.com",
      "role": "admin",
      ...
    }
  }
}
```

---

## Environment Variable Checklist

### Backend (.env required keys)
- [ ] DB_HOST
- [ ] DB_USER
- [ ] DB_PASSWORD
- [ ] DB_NAME
- [ ] JWT_SECRET (keep it secret!)
- [ ] PORT (default 5000)

### Frontend (.env.local keys)
- [ ] REACT_APP_API_URL (must point to backend)

---

## If Still Not Working

1. **Restart everything:**
   ```bash
   # Kill all node processes
   # Restart ngrok
   # Restart backend (npm start)
   # Restart frontend (npm start)
   ```

2. **Clear browser cache:**
   - F12 → Application → Clear Site Data
   - Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)

3. **Check database:**
   ```sql
   SELECT * FROM users LIMIT 1;
   ```

4. **Review logs:**
   - Backend console for errors
   - Frontend console for API errors
   - Browser Network tab for request/response details

5. **Check .env files exist:**
   - `backend/.env` (not .env.example)
   - `frontend/.env.local` (not .env.example)
