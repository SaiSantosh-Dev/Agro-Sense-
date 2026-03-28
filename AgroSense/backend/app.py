"""
Agro Sense - Smart Crop Recommendation System
Backend Flask API with authentication and crop prediction.
"""
import pickle
import os
import sqlite3
import numpy as np
from datetime import datetime, timedelta
from flask import Flask, request, jsonify, session, make_response
from flask_cors import CORS
import bcrypt
import secrets
import hashlib
import time
import requests
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

groq_key = os.getenv("GROQ_API_KEY")
weather_key = os.getenv("OPENWEATHER_API_KEY")

client = Groq(api_key=groq_key)

with open("crop_profiles.json") as f:
    crop_profiles = json.load(f)


OPENWEATHER_API_KEY = weather_key

# Initialize Flask app
app = Flask(__name__)
app.secret_key = secrets.token_hex(32)  # Generate secret key for sessions

# Configure session for cross-origin requests
# For localhost with different ports, we need specific settings
app.config['SESSION_COOKIE_NAME'] = 'agrosense_session'
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'  # Lax works for same-site (localhost)
app.config['SESSION_COOKIE_SECURE'] = False  # False for localhost, True for HTTPS in production
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_PATH'] = '/'
app.config['SESSION_COOKIE_DOMAIN'] = None  # None allows localhost to work
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(hours=24)
app.config['SESSION_REFRESH_EACH_REQUEST'] = True  # Refresh session on each request

# Enable CORS so frontend can call this API
# Allow common localhost ports for development
CORS(app, 
     supports_credentials=True,  # Critical: allows cookies to be sent
     origins=[
         "http://localhost:5173", 
         "http://127.0.0.1:5173",
         "http://localhost:5174",
         "http://127.0.0.1:5174",
         "http://localhost:5175",
         "http://127.0.0.1:5175",
         "http://localhost:5176",
         "http://127.0.0.1:5176",
     ], 
     allow_headers=["Content-Type", "Authorization"], 
     methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
     expose_headers=["Content-Type", "Set-Cookie"],  # Expose Set-Cookie header
     allow_credentials=True)  # Explicitly allow credentials

# Load the trained model from the backend folder (same directory as this script).
# Use absolute path so it works no matter which directory you run the server from.
_BACKEND_DIR = os.path.abspath(os.path.dirname(__file__))
MODEL_PATH = os.path.join(_BACKEND_DIR, "model.pkl")
model = None


def load_model():
    """Load the pre-trained Random Forest model from model.pkl."""
    global model
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"model.pkl not found at {MODEL_PATH}. Please place your trained model there."
        )
    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    return model


# Database setup
DB_PATH = os.path.join(_BACKEND_DIR, "database.db")


def init_db():
    """Initialize SQLite database with users table."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()
    print("Database initialized successfully")


def get_db():
    """Get database connection."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


# Simple token storage (in-memory for now, could use Redis in production)
active_tokens = {}  # {token: {user_id, name, email, expires_at}}


def generate_token(user_id, name, email):
    """Generate a simple token for the user."""
    timestamp = str(time.time())
    token_string = f"{user_id}:{name}:{email}:{timestamp}"
    token = hashlib.sha256(token_string.encode()).hexdigest()
    expires_at = datetime.now() + timedelta(hours=24)
    active_tokens[token] = {
        "user_id": user_id,
        "name": name,
        "email": email,
        "expires_at": expires_at
    }
    return token


def verify_token(token):
    """Verify token and return user info if valid."""
    if not token:
        return None
    
    user_info = active_tokens.get(token)
    if not user_info:
        return None
    
    if datetime.now() > user_info["expires_at"]:
        del active_tokens[token]
        return None
    
    return user_info


def get_user_from_token():
    """Get current user from token in Authorization header."""
    auth_header = request.headers.get('Authorization', '')
    if not auth_header.startswith('Bearer '):
        return None
    
    token = auth_header.replace('Bearer ', '').strip()
    return verify_token(token)


# Initialize database on startup
init_db()

# Middleware to debug session issues
@app.before_request
def debug_session():
    """Debug session loading."""
    if request.endpoint and request.endpoint.startswith('api'):
        print(f"\n=== Request to {request.endpoint} ===")
        print(f"Cookies received: {list(request.cookies.keys())}")
        print(f"All cookies: {dict(request.cookies)}")
        print(f"Session before processing: {dict(session) if session else 'empty'}")
        print(f"Session permanent: {session.permanent if session else 'N/A'}")

@app.after_request
def add_cors_headers(response):
    """Add CORS headers and ensure cookies are sent."""
    # Get origin from request
    origin = request.headers.get('Origin')
    
    # Only add CORS headers for API endpoints
    if request.endpoint and request.endpoint.startswith('api'):
        # Ensure Set-Cookie header is not blocked
        set_cookie_header = response.headers.get('Set-Cookie', '')
        if set_cookie_header:
            print(f"✓ Response includes Set-Cookie header: {set_cookie_header[:100]}...")
        else:
            print("⚠ WARNING: No Set-Cookie header in response!")
        
        # Add CORS headers explicitly (only if origin matches allowed list)
        allowed_origins = [
            "http://localhost:5173", "http://127.0.0.1:5173",
            "http://localhost:5174", "http://127.0.0.1:5174",
            "http://localhost:5175", "http://127.0.0.1:5175",
            "http://localhost:5176", "http://127.0.0.1:5176",
        ]
        
        if origin in allowed_origins:
            response.headers['Access-Control-Allow-Origin'] = origin
            response.headers['Access-Control-Allow-Credentials'] = 'true'
            response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
            response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
            response.headers['Access-Control-Expose-Headers'] = 'Set-Cookie'
            print(f"✓ CORS headers set for origin: {origin}")
        else:
            print(f"⚠ Origin not in allowed list: {origin}")
    
    return response

# Load model at startup
print(f"Looking for model at: {MODEL_PATH}")
try:
    load_model()
    print("Model loaded successfully from model.pkl")
except FileNotFoundError as e:
    print(e)
    print("Server will start but /predict will return an error until model.pkl is added.")
except Exception as e:
    print(f"Failed to load model: {e}")
    print("Server will start but /predict will return an error.")

def get_weather(city=None, lat=None, lon=None):
    try:
        if lat and lon:
            url = f"http://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={OPENWEATHER_API_KEY}&units=metric"
        else:
            url = f"http://api.openweathermap.org/data/2.5/weather?q={city}&appid={OPENWEATHER_API_KEY}&units=metric"
        response = requests.get(url)
        data = response.json()

        if response.status_code != 200:
            return {"error": data.get("message", "Weather data not found")}

        return {
            "city": data.get("name", city),
            "temperature": data["main"]["temp"],
            "humidity": data["main"]["humidity"],
            "description": data["weather"][0]["description"],
            "wind_speed": data["wind"]["speed"]
        }
    except Exception as e:
        return {"error": str(e)}

def get_weather_forecast(lat=None, lon=None, city=None):
    try:
        if lat and lon:
            url = f"http://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={OPENWEATHER_API_KEY}&units=metric"
        else:
            url = f"http://api.openweathermap.org/data/2.5/forecast?q={city}&appid={OPENWEATHER_API_KEY}&units=metric"
        response = requests.get(url)
        data = response.json()
        
        if response.status_code != 200:
            return None, data.get("message", "Forecast data not found")
        
        return data, None
    except Exception as e:
        return None, str(e)


def generate_chatbot_response(user_message, user_context=None):
    try:
        context_text = ""

        if user_context:
            context_text = f"""
            Farmer Details:
            Soil Type: {user_context.get('soil_type')}
            Budget: ₹{user_context.get('budget')}
            Water Availability: {user_context.get('water_availability')}
            ML Recommended Crop: {user_context.get('ml_crop')}
            """

        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system",
                    "content": "You are AgroSense AI, a smart farming assistant. Give practical, real-world farming advice. Use farmer data if available. Keep answers simple and useful."
                },
                {
                    "role": "user",
                    "content": context_text + "\nUser Question: " + user_message
                }
            ]
        )

        return response.choices[0].message.content

    except Exception as e:
        print("CHATBOT ERROR:", e)
        return "⚠️ Backend error - check terminal"
    
@app.route("/api/predict", methods=["POST"])
def predict():
    """
    Accept soil and climate parameters, return recommended crops.
    Expects JSON: { N, P, K, temperature, humidity, ph, rainfall, soil_type, budget, water_availability }
    Requires authentication.
    """
    user_info = get_user_from_token()
    
    if not user_info:
        print("POST /api/predict - ERROR: Invalid or missing token")
        return jsonify({"error": "Authentication required"}), 401
    
    print(f"POST /api/predict - SUCCESS: User authenticated as {user_info['name']}")

    if model is None:
        return jsonify({
            "error": "Model not loaded. Ensure model.pkl is in backend folder."
        }), 503

    try:
        data = request.get_json()
        if data is None:
            return jsonify({"error": "Invalid or missing JSON body"}), 400

        # ML INPUTS
        N = float(data.get("N"))
        P = float(data.get("P"))
        K = float(data.get("K"))
        temperature = float(data.get("temperature"))
        humidity = float(data.get("humidity"))
        ph = float(data.get("ph"))
        rainfall = float(data.get("rainfall"))

        
        soil_type_input = data.get("soil_type")

     # Soil type mapping (real-world logic)
        soil_mapping = {
        "silty": "loamy",
        "peaty": "loamy",
        "chalky": "sandy",
        "laterite": "red",
        "alluvial": "loamy",
        "black": "clayey",
        "red": "sandy"
      }

    # Convert input soil to compatible type
        soil_type = soil_mapping.get(soil_type_input, soil_type_input)
        budget = float(data.get("budget", 0))
        water = data.get("water_availability")

        # ML Prediction (base crop)
        features = np.array([[N, P, K, temperature, humidity, ph, rainfall]])
        prediction = model.predict(features)
        base_crop = prediction[0] if hasattr(prediction, "__getitem__") else str(prediction)

        print(f"Base ML Prediction: {base_crop}")

        # MULTI-CROP LOGIC
        recommendations = []

        for crop, info in crop_profiles.items():

            # Soil filtering
            if soil_type not in info["soil_types"]:
                continue

            total_cost = info["crop_cost"] + info["fertilizer_cost"]

            # Budget filtering
            if total_cost > budget:
                continue

            # Water filtering
            if water == "low" and info["water_need"] == "high":
                continue

            net_profit = info["expected_profit"] - total_cost

            recommendations.append({
                "crop": crop,
                "total_cost": total_cost,
                "expected_profit": info["expected_profit"],
                "net_profit": net_profit,
                "water_need": info["water_need"]
            })

        # SORT by profit
        recommendations = sorted(recommendations, key=lambda x: x["net_profit"], reverse=True)

        # fallback if empty
        if not recommendations:
            return jsonify({
                "message": "No crops match your conditions. Try increasing budget or changing soil/water.",
                "recommendations": []
            })

        return jsonify({
            "base_crop": base_crop,
            "recommendations": recommendations[:3]
        })

    except (KeyError, TypeError, ValueError) as e:
        return jsonify({"error": f"Invalid input: {str(e)}"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# -------- WEATHER API ROUTE --------
@app.route("/api/weather", methods=["GET"])
def weather_coords():
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    if lat and lon:
        return jsonify(get_weather(lat=lat, lon=lon))
    return jsonify({"error": "Latitude and longitude required"}), 400

@app.route("/api/weather/<city>", methods=["GET"])
def weather(city):
    return jsonify(get_weather(city=city))

@app.route("/api/weather-alerts", methods=["GET"])
def weather_alerts_coords():
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    if not lat or not lon:
        return jsonify({"error": "Latitude and longitude required"}), 400
    return deliver_weather_alerts(lat=lat, lon=lon)

@app.route("/api/weather-alerts/<city>", methods=["GET"])
def weather_alerts_city(city):
    return deliver_weather_alerts(city=city)

def deliver_weather_alerts(lat=None, lon=None, city=None):
    forecast_data, error = get_weather_forecast(lat=lat, lon=lon, city=city)
    if error or not forecast_data:
        return jsonify({"error": error or "Could not fetch forecast"}), 400
        
    summary = []
    # Take one reading per day (every 8th 3-hour step) for a 5-day horizon
    for i in range(0, min(40, len(forecast_data['list'])), 8):
        item = forecast_data['list'][i]
        date = item['dt_txt'].split(' ')[0]
        temp = item['main']['temp']
        desc = item['weather'][0]['description']
        summary.append(f"Date: {date}, Temp: {temp}C, Weather: {desc}")
        
    summary_text = "\n".join(summary)
    prompt = f"Based on this 5-day weather forecast:\n{summary_text}\nGive a short, practical, and actionable farming advice (3-4 bullet points) on how to prepare for this weather in the upcoming days. Keep it straight to the point without filler."
    
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}]
        )
        return jsonify({
            "alerts": response.choices[0].message.content, 
            "city": forecast_data.get('city', {}).get('name', city)
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/soil-estimate", methods=["GET"])
def soil_estimate():
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    if not lat or not lon:
        return jsonify({"error": "Latitude and longitude required"}), 400
        
    prompt = f"""
    You are an expert agronomist AI. Based on the geographic coordinates Latitude: {lat}, Longitude: {lon}, 
    estimate the baseline regional agricultural soil properties.
    Output MUST be a valid JSON object ONLY, with exactly these keys:
    - "N" (Nitrogen level, float 0-140)
    - "P" (Phosphorus level, float 0-145)
    - "K" (Potassium level, float 0-205)
    - "ph" (pH level, float 0-14)
    - "rainfall" (Estimated rainfall metric for this region, float strictly between 50 and 250)
    - "soil_type" (must be exactly one of: "loamy", "clayey", "sandy", "silty", "peaty", "chalky", "alluvial", "black", "red", "laterite")
    
    Do not include any explanation, markdown formatting, or text outside the JSON object. Just the JSON raw text.
    """
    
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2
        )
        content = response.choices[0].message.content.strip()
        # Clean markdown if present
        if content.startswith("```json"):
            content = content[7:]
        if content.endswith("```"):
            content = content[:-3]
            
        estimation = json.loads(content.strip())
        return jsonify(estimation)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json()

    user_message = data.get("message")
    user_context = data.get("context", {})

    reply = generate_chatbot_response(user_message, user_context)

    return jsonify({"reply": reply})

@app.route("/api/crop-plan", methods=["POST"])
def crop_plan():
    data = request.get_json()
    crop = data.get("crop")
    if not crop:
        return jsonify({"error": "Crop is required"}), 400
        
    prompt = f"""
    Act as a Master Agronomist. Provide a step-by-step Cultivation Action Plan for growing {crop} given these exact conditions:
    - Nitrogen: {data.get('N')}
    - Phosphorus: {data.get('P')}
    - Potassium: {data.get('K')}
    - Temperature: {data.get('temperature')}
    - Humidity: {data.get('humidity')}
    - pH Level: {data.get('ph')}
    - Rainfall: {data.get('rainfall')} mm
    - Soil Type: {data.get('soil_type')}

    IMPORTANT INSTRUCTIONS FOR FORMATTING:
    - You must return ONLY raw HTML. No markdown, no css, no javascript, no html tag, head, or body tags. Just the inner HTML content.
    - Use <h3 class='text-xl font-bold text-agro-green-700 mt-4 mb-2'> for the main sections: "Soil & Field Preparation", "Watering/Irrigation Strategy", "Fertilizer Tips", and "Pests & Harvesting".
    - Use <ul class='list-disc pl-5 mb-4 space-y-1 text-gray-700'> for lists.
    - Use <li> for bullet points.
    - Use <strong class='text-gray-900'> for emphasis on key metrics.
    - Do NOT wrap your response in ```html format blocks. Start directly with an HTML tag.
    - The plan must be highly specifically actionable, addressing the unique gaps in soil nutrients provided.
    """
    
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.4
        )
        content = response.choices[0].message.content.strip()
        # Clean markdown if present
        if content.startswith("```html"):
            content = content[7:]
        if content.endswith("```"):
            content = content[:-3]
            
        return jsonify({"plan_html": content.strip()})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Authentication endpoints

@app.route("/api/register", methods=["POST", "OPTIONS"])
def register():
    """Register a new farmer account."""
    if request.method == "OPTIONS":
        return "", 200
    
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400
            
        name = data.get("name", "").strip()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not name or not email or not password:
            return jsonify({"error": "Name, email, and password are required"}), 400

        if len(password) < 6:
            return jsonify({"error": "Password must be at least 6 characters"}), 400

        conn = get_db()
        cursor = conn.cursor()

        # Check if email already exists
        cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
        if cursor.fetchone():
            conn.close()
            return jsonify({"error": "Email already registered"}), 400

        # Hash password
        hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())

        # Insert user
        cursor.execute(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            (name, email, hashed)
        )
        conn.commit()
        user_id = cursor.lastrowid
        conn.close()

        # Generate token instead of using session
        token = generate_token(user_id, name, email)
        
        print(f"Registration successful - Token generated for user_id={user_id}, name={name}")
        
        response = jsonify({
            "message": "Registration successful",
            "user": {"id": user_id, "name": name, "email": email},
            "token": token
        })
        return response, 201

    except sqlite3.Error as e:
        print(f"Database error: {e}")
        return jsonify({"error": "Database error occurred"}), 500
    except Exception as e:
        print(f"Registration error: {e}")
        return jsonify({"error": f"Registration failed: {str(e)}"}), 500


@app.route("/api/login", methods=["POST", "OPTIONS"])
def login():
    """Login farmer account."""
    if request.method == "OPTIONS":
        return "", 200
    
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400
            
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        print(f"Login attempt for email: {email}")  # Debug

        if not email or not password:
            return jsonify({"error": "Email and password are required"}), 400

        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, email, password FROM users WHERE email = ?", (email,))
        user = cursor.fetchone()
        conn.close()

        if not user:
            print(f"Login failed: User not found for email {email}")  # Debug
            return jsonify({"error": "Invalid email or password"}), 401

        # Verify password - handle both bytes and string formats
        stored_password = user["password"]
        if isinstance(stored_password, str):
            stored_password = stored_password.encode("utf-8")
        
        password_bytes = password.encode("utf-8")
        
        try:
            password_valid = bcrypt.checkpw(password_bytes, stored_password)
        except Exception as pw_error:
            print(f"Password check error: {pw_error}")  # Debug
            return jsonify({"error": "Invalid email or password"}), 401

        if not password_valid:
            print(f"Login failed: Invalid password for email {email}")  # Debug
            return jsonify({"error": "Invalid email or password"}), 401

        # Generate token instead of using session
        token = generate_token(user["id"], user["name"], user["email"])
        
        print(f"Login successful - Token generated for user_id={user['id']}, name={user['name']}")
        
        response = jsonify({
            "message": "Login successful",
            "user": {"id": user["id"], "name": user["name"], "email": user["email"]},
            "token": token
        })
        return response, 200

    except Exception as e:
        print(f"Login error: {e}")  # Debug
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Login failed: {str(e)}"}), 500


@app.route("/api/logout", methods=["POST"])
def logout():
    """Logout current user."""
    auth_header = request.headers.get('Authorization', '')
    if auth_header.startswith('Bearer '):
        token = auth_header.replace('Bearer ', '').strip()
        if token in active_tokens:
            del active_tokens[token]
    
    return jsonify({"message": "Logged out successfully"}), 200


@app.route("/api/user", methods=["GET"])
def get_user():
    """Get current logged-in user."""
    user_info = get_user_from_token()
    
    if not user_info:
        print("GET /api/user - ERROR: Invalid or missing token")
        return jsonify({"error": "Not authenticated"}), 401

    print(f"GET /api/user - SUCCESS: User authenticated as {user_info['name']}")
    return jsonify({
        "user": {
            "id": user_info["user_id"],
            "name": user_info["name"],
            "email": user_info["email"]
        }
    }), 200


@app.route("/api/user", methods=["PUT"])
def update_user():
    """Update user profile."""
    user_info = get_user_from_token()
    
    if not user_info:
        print("PUT /api/user - ERROR: Invalid or missing token")
        return jsonify({"error": "Not authenticated"}), 401
    
    user_id = user_info["user_id"]
    
    print(f"PUT /api/user - SUCCESS: User authenticated as {session.get('user_name', 'unknown')}")

    try:
        data = request.get_json()
        name = data.get("name", "").strip()

        if not name:
            return jsonify({"error": "Name is required"}), 400

        conn = get_db()
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE users SET name = ? WHERE id = ?",
            (name, user_id)
        )
        conn.commit()
        conn.close()

        # Update token info
        user_info["name"] = name

        return jsonify({
            "message": "Profile updated successfully",
            "user": {
                "id": user_info["user_id"],
                "name": user_info["name"],
                "email": user_info["email"]
            }
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/health", methods=["GET"])
def health():
    """Health check endpoint."""
    return jsonify({"status": "ok", "model_loaded": model is not None})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
