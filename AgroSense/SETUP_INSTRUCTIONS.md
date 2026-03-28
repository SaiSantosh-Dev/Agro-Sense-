# 🚀 Quick Start Guide – Agro Sense

Follow these steps to get Agro Sense running on your computer.

## ✅ Prerequisites Check

Before starting, make sure you have:

- ✅ **Python 3.8 or higher** installed
- ✅ **Node.js 16 or higher** installed (includes npm)
- ✅ Your trained **model.pkl** file ready

---

## 📦 Step-by-Step Setup

### Part 1: Backend Setup (5 minutes)

1. **Open Terminal/PowerShell** and navigate to the backend folder:
   ```bash
   cd "c:\Users\santo\Agro Sense\AgroSense\backend"
   ```

2. **Create Python virtual environment:**
   ```bash
   python -m venv venv
   ```

3. **Activate virtual environment:**
   
   **Windows:**
   ```bash
   venv\Scripts\activate
   ```
   
   **macOS/Linux:**
   ```bash
   source venv/bin/activate
   ```

4. **Install backend dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
   
   This installs: Flask, Flask-CORS, NumPy, scikit-learn, bcrypt

5. **Add your model.pkl file:**
   - Copy your trained `model.pkl` file to: `AgroSense\backend\model.pkl`
   - Make sure the filename is exactly `model.pkl`

6. **Start the backend server:**
   
   **Option A (Easiest - Windows):**
   - Double-click `run_server.bat` in the backend folder
   
   **Option B (Manual):**
   ```bash
   python app.py
   ```
   
   ✅ **Success indicators:**
   - You should see: `Model loaded successfully from model.pkl`
   - You should see: `Database initialized successfully`
   - You should see: `Running on http://127.0.0.1:5000`
   
   ⚠️ **Keep this terminal window open!** The backend must keep running.

---

### Part 2: Frontend Setup (5 minutes)

1. **Open a NEW Terminal/PowerShell window** (keep backend running in the first one)

2. **Navigate to frontend folder:**
   ```bash
   cd "c:\Users\santo\Agro Sense\AgroSense\frontend"
   ```

3. **Install frontend dependencies:**
   ```bash
   npm install
   ```
   
   This may take 2-5 minutes. It installs: React, Vite, React Router, Tailwind CSS, Axios

4. **Start the frontend development server:**
   ```bash
   npm run dev
   ```
   
   ✅ **Success indicators:**
   - You should see: `Local: http://localhost:5173`
   - The browser may automatically open
   - If not, manually open: **http://localhost:5173**

---

## 🎉 You're Ready!

Now you have:

- ✅ Backend running on **http://127.0.0.1:5000**
- ✅ Frontend running on **http://localhost:5173**

### What to do next:

1. **Open your browser** and go to: **http://localhost:5173**

2. **Create an account:**
   - Click "Register" in the navigation
   - Fill in your name, email, and password
   - Click "Create Account"

3. **Get crop recommendations:**
   - You'll be redirected to the Dashboard
   - Enter soil and climate values
   - Click "Get Crop Recommendation"
   - See your recommended crop!

---

## 🔄 Running Again Later

### To start the backend:
```bash
cd "c:\Users\santo\Agro Sense\AgroSense\backend"
venv\Scripts\activate
python app.py
```

Or double-click `run_server.bat`

### To start the frontend:
```bash
cd "c:\Users\santo\Agro Sense\AgroSense\frontend"
npm run dev
```

---

## ❗ Common Issues & Solutions

### Backend won't start

**Error: "No module named 'flask'"**
- Solution: Activate venv and run `pip install -r requirements.txt`

**Error: "No module named 'sklearn'"**
- Solution: Run `pip install scikit-learn`

**Error: "Model not loaded"**
- Solution: Make sure `model.pkl` is in `backend` folder and restart server

**Error: "Port 5000 already in use"**
- Solution: Close other apps using port 5000, or change port in `app.py`

### Frontend won't start

**Error: "Cannot find module"**
- Solution: Run `npm install` again in the frontend folder

**Error: "Cannot reach the server"**
- Solution: Make sure backend is running on port 5000

**Error: "npm install fails"**
- Solution: Make sure Node.js 16+ is installed

---

## 📞 Need Help?

Check the main `README.md` file for detailed documentation.

---

**Happy farming! 🌾**
