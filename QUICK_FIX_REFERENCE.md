# LOGIN FIX - QUICK REFERENCE

## ✅ What's Fixed

| Issue | Before | After |
|-------|--------|-------|
| CORS blocking ngrok | ❌ Not allowed | ✅ Auto-allows all ngrok.io |
| Credentials over CORS | ❌ Not sent | ✅ withCredentials: true |
| Error messages | ❌ Generic | ✅ Detailed + console logging |
| Request timeout | ❌ 10s (too short) | ✅ 30s |
| API URL visibility | ❌ Unknown | ✅ Logged to console |

---

## 🚀 Start Here

### Local Testing (No ngrok)
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend  
cd frontend
npm start

# Browser
http://localhost:3000
```

### Remote Testing (With ngrok)
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Expose Backend
ngrok http 5000
# Copy the HTTPS URL (e.g., https://abc123.ngrok.io)

# Terminal 3 - Frontend config
# Edit frontend/.env.local:
# REACT_APP_API_URL=https://abc123.ngrok.io/api

# Terminal 4 - Frontend
cd frontend
npm start

# Browser
http://localhost:3000
# Or access from another device using ngrok frontend URL
```

---

## 🔍 Debugging

### Check API URL
Open DevTools Console (F12) and look for:
```
API URL: http://localhost:5000/api
```

### Check Login Request
1. Open DevTools (F12)
2. Go to Network tab
3. Try to login
4. Find `/auth/login` request
5. Check Response tab for:
   - Success: `{"message": "Login successful", "data": {...}}`
   - Error: `{"message": "Error description"}`

### Check Backend Logs
Terminal where backend is running should show:
```
[TIMESTAMP] POST /api/auth/login - Origin: http://localhost:3000
```

### Check Token Saved
In DevTools Console:
```javascript
localStorage.getItem('token')   // Should show long string
localStorage.getItem('user')    // Should show JSON object
```

---

## ❌ Common Issues & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| "CORS error" | Origin not allowed | Use ngrok URL correctly, or check server CORS |
| "Login failed" | Wrong credentials or server error | Check email/password, verify user exists in DB |
| "No token provided" | Token not being sent | Check localStorage, refresh page |
| "Invalid token" | JWT_SECRET mismatch | Restart backend, clear localStorage, try again |
| "Network timeout" | Backend unreachable | Check backend is running, ngrok tunnel is active |
| "Invalid email or password" | User doesn't exist or password wrong | Verify in database or create user via register |

---

## 📋 Pre-Flight Checklist

- [ ] MySQL/XAMPP is running
- [ ] Backend started: `npm start` (shows ✓ markers)
- [ ] Database connected
- [ ] `.env` file exists in backend folder
- [ ] `.env.local` file exists in frontend folder
- [ ] JWT_SECRET is set in backend/.env
- [ ] REACT_APP_API_URL is set in frontend/.env.local
- [ ] User account exists in database (or create via register)
- [ ] For ngrok: ngrok tunnel is active and URL is correct

---

## 🔗 Related Files

- **Setup Guide**: See [NGROK_SETUP.md](NGROK_SETUP.md)
- **Troubleshooting**: See [LOGIN_TROUBLESHOOTING.md](LOGIN_TROUBLESHOOTING.md)  
- **Changes Summary**: See [LOGIN_FIXES_SUMMARY.md](LOGIN_FIXES_SUMMARY.md)

---

## 💡 Pro Tips

1. **Always check backend console first** - most issues show there
2. **Use browser DevTools Network tab** - see exact API response
3. **Keep ngrok terminal open** - shows tunnel status
4. **Different ngrok URL each time** - update frontend `.env.local` each time
5. **Localhost always works** - use local testing for development
6. **Clear cache often** - F12 → Application → Clear Site Data

---

## Test Login Endpoint

**Using PowerShell:**
```powershell
$body = @{
    email = "admin@example.com"
    password = "password123"
} | ConvertTo-Json

$response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body

$response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 5
```

**If successful:**
```json
{
  "message": "Login successful",
  "data": {
    "token": "eyJhbGc...",
    "user": {...}
  }
}
```

---

**Questions?** Check the troubleshooting guide or inspect browser/backend console logs.
