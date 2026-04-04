# Agro Sense – Smart Crop Intelligence Platform

A modern, full-stack web application that uses machine learning to provide intelligent crop recommendations for farmers.

## 🌾 Features

- **AI-Powered Predictions**: Random Forest model analyzes soil and climate data
- **User Authentication**: Secure registration and login system
- **Farmer Dashboard**: Easy-to-use interface for crop recommendations
- **Profile Management**: Update your account information
- **Modern UI**: Responsive design with agricultural theme
- **Multiple Pages**: Home, About, Contact, Login, Register, Dashboard, Profile

## 🏗️ Tech Stack

### Backend
- **Python 3.8+**
- **Flask** - Web framework
- **SQLite** - Database for user management
- **bcrypt** - Password hashing
- **scikit-learn** - Machine learning model
- **Flask-CORS** - Cross-origin resource sharing

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **React Router DOM** - Routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP client

## 📁 Project Structure

```
AgroSense/
├── backend/
│   ├── app.py              # Flask API server
│   ├── model.pkl           # Trained Random Forest model (add your model here)
│   ├── database.db         # SQLite database (auto-created)
│   ├── requirements.txt    # Python dependencies
│   └── run_server.bat      # Windows script to run backend
│
└── frontend/
    ├── src/
    │   ├── components/     # Reusable components (Navbar, Footer, etc.)
    │   ├── contexts/       # React contexts (AuthContext)
    │   ├── pages/          # Page components
    │   ├── services/       # API service
    │   ├── App.jsx         # Main app component
    │   └── main.jsx        # Entry point
    ├── package.json        # Node dependencies
    ├── vite.config.js      # Vite configuration
    └── tailwind.config.js  # Tailwind CSS configuration
```

## 🚀 Installation & Setup

### Prerequisites

- **Python 3.8+** installed
- **Node.js 16+** and **npm** installed
- Your trained **model.pkl** file

### Step 1: Backend Setup

1. **Navigate to backend folder:**
   ```bash
   cd AgroSense/backend
   ```

2. **Create virtual environment:**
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

4. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Add your model.pkl file:**
   - Copy your trained `model.pkl` file to `AgroSense/backend/` folder
   - The file should be named exactly `model.pkl`

6. **Start the backend server:**
   
   **Option A - Using batch file (Windows):**
   ```bash
   # Double-click run_server.bat or run:
   run_server.bat
   ```
   
   **Option B - Using Python directly:**
   ```bash
   python app.py
   ```
   
   The backend will run on **http://127.0.0.1:5000**

   You should see:
   ```
   Looking for model at: ...
   Model loaded successfully from model.pkl
   Database initialized successfully
   * Running on http://127.0.0.1:5000
   ```

### Step 2: Frontend Setup

1. **Navigate to frontend folder:**
   ```bash
   cd AgroSense/frontend
   ```

2. **Install Node dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

   The frontend will start a local development server.

   Open your browser and visit the URL displayed in your terminal.

## 🎯 Usage

### 1. Register an Account

- Open the application and navigate to the **Register** page (`/register`)
- Fill in your name, email, and password
- Click "Create Account"
- You'll be automatically logged in and redirected to the dashboard

### 2. Login

- Open the application and navigate to the **Login** page (`/login`)
- Enter your email and password
- Click "Sign In"

### 3. Get Crop Recommendations

- After logging in, go to the **Dashboard** page
- Enter your soil and climate parameters:
  - Nitrogen (N)
  - Phosphorus (P)
  - Potassium (K)
  - Temperature (°C)
  - Humidity (%)
  - pH Level
  - Rainfall (mm)
- Click "Get Crop Recommendation"
- View the recommended crop in the results panel

### 4. Update Profile

- Go to **Profile** page from the navigation menu
- Update your name
- Click "Update Profile"

## 🔌 API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user
- `GET /api/user` - Get current user
- `PUT /api/user` - Update user profile

### Predictions
- `POST /api/predict` - Get crop recommendation (requires authentication)

### Health
- `GET /health` - Health check endpoint

## 🛠️ Development

### Backend Development

The backend uses Flask with debug mode enabled. Changes to `app.py` will automatically reload the server.

### Frontend Development

The frontend uses Vite with hot module replacement. Changes to React components will automatically update in the browser.

### Building for Production

**Frontend:**
```bash
cd frontend
npm run build
```

The production build will be in `frontend/dist/`

## 📝 Notes

- **Database**: SQLite database (`database.db`) is automatically created in the backend folder on first run
- **Sessions**: User sessions are stored server-side using Flask sessions
- **CORS**: Backend is configured to accept requests from `http://localhost:5173` and `http://127.0.0.1:5173`
- **Model**: Ensure your `model.pkl` file is compatible with scikit-learn and expects 7 features in order: [N, P, K, temperature, humidity, ph, rainfall]

## 🐛 Troubleshooting

### Backend Issues

**"No module named 'flask'" or "No module named 'sklearn'"**
- Make sure you activated the virtual environment
- Run: `pip install -r requirements.txt`

**"Model not loaded"**
- Ensure `model.pkl` is in `AgroSense/backend/` folder
- Check that scikit-learn is installed: `pip install scikit-learn`
- Restart the backend server

**"Port 5000 already in use"**
- Stop any other application using port 5000
- Or change the port in `app.py`: `app.run(host="127.0.0.1", port=5001)`

### Frontend Issues

**"Cannot reach the server"**
- Make sure the backend is running on port 5000
- Check that both servers are running simultaneously

**"npm install fails"**
- Make sure Node.js 16+ is installed
- Try deleting `node_modules` and `package-lock.json`, then run `npm install` again

**"Module not found" errors**
- Run `npm install` again
- Make sure you're in the `frontend` directory

## 📄 License

This project is for educational and agricultural purposes.

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

**Agro Sense** – Empowering farmers with intelligent crop recommendations 🌾
