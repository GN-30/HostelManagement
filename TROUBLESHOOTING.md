# Troubleshooting Guide

## If pages are showing "Failed to fetch" errors:

### Step 1: Check Backend is Running
1. Open a terminal
2. Navigate to backend folder: `cd backend`
3. Run: `mvn spring-boot:run`
4. Wait until you see: `Started HostelManagementApplication`
5. The backend should be running on `http://localhost:8080`

### Step 2: Check Browser Console
1. Open your browser's Developer Tools (F12)
2. Go to the "Console" tab
3. Look for any red error messages
4. Check the "Network" tab to see if API calls are failing

### Step 3: Test API Endpoints Directly
Open these URLs in your browser to test:
- `http://localhost:8080/api/hostels` - Should return `[]` or a list
- `http://localhost:8080/api/rooms` - Should return `[]` or a list
- `http://localhost:8080/api/students` - Should return `[]` or a list
- `http://localhost:8080/api/complaints` - Should return `[]` or a list
- `http://localhost:8080/api/attendance/date/2025-12-16` - Should return `[]` or a list
- `http://localhost:8080/api/room-assignments` - Should return `[]` or a list

If any of these show an error page, the backend has an issue.

### Step 4: Check Frontend is Running
1. Open a terminal
2. Navigate to frontend folder: `cd frontend`
3. Run: `npm run dev`
4. Should show something like: `Local: http://localhost:5173/`

### Step 5: Verify Database Connection
1. Open MySQL Workbench
2. Connect to your database
3. Check if tables exist:
   - `hostels`
   - `rooms`
   - `students`
   - `room_assignments`
   - `attendance_records`
   - `complaints`

### Step 6: Common Issues

**Issue: "Connection refused"**
- Backend is not running
- Solution: Start the backend

**Issue: "Failed to fetch"**
- Backend is not running or wrong URL
- Solution: Check backend is on port 8080

**Issue: "CORS error"**
- Backend CORS configuration issue
- Solution: Check SecurityConfig.java has `@CrossOrigin(origins = "*")`

**Issue: "500 Internal Server Error"**
- Backend has a runtime error
- Solution: Check backend terminal for error messages

**Issue: Empty arrays but no error**
- This is normal if no data exists yet
- Solution: Create some data (hostels, rooms, students, etc.)

### Step 7: Clear Browser Cache
1. Press `Ctrl + Shift + Delete` (Windows) or `Cmd + Shift + Delete` (Mac)
2. Clear cached images and files
3. Refresh the page with `Ctrl + F5` (hard refresh)

### Step 8: Check Logs
- Backend logs: Check the terminal where `mvn spring-boot:run` is running
- Frontend logs: Check browser console (F12)
- Look for any red error messages

## Quick Test Commands

### Test Backend API:
```bash
# Test hostels endpoint
curl http://localhost:8080/api/hostels

# Test rooms endpoint
curl http://localhost:8080/api/rooms

# Test students endpoint
curl http://localhost:8080/api/students
```

If these return JSON (even empty arrays `[]`), the backend is working.

## Still Not Working?

1. **Restart everything:**
   - Stop backend (Ctrl+C)
   - Stop frontend (Ctrl+C)
   - Restart backend: `cd backend && mvn spring-boot:run`
   - Restart frontend: `cd frontend && npm run dev`

2. **Check for compilation errors:**
   - In backend folder: `mvn clean compile`
   - Look for any errors

3. **Verify Java version:**
   - Run: `java -version`
   - Should be Java 21 (we configured for Java 21)

4. **Check MySQL is running:**
   - Open MySQL Workbench
   - Try to connect
   - If it fails, MySQL is not running

