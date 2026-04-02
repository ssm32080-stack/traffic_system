from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
import pickle

app = Flask(__name__)
# Enable CORS so frontend (running locally) can talk to Flask backend
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_FILE = os.path.join(BASE_DIR, 'data', 'db.json')
MODEL_FILE = os.path.join(BASE_DIR, 'models', 'traffic_model.pkl')

def read_db():
    try:
        with open(DB_FILE, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {"emergencies": [], "accidents_24h": 0, "traffic_status": "Unknown", "signals": {}}

def write_db(data):
    with open(DB_FILE, 'w') as f:
        json.dump(data, f, indent=4)

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    if data and data.get('username') == 'admin' and data.get('password') == 'password':
        return jsonify({"success": True, "token": "dummy-token-123"})
    return jsonify({"success": False, "message": "Invalid credentials"}), 401

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    db = read_db()
    # Dynamic calculations based on emergency
    active_emergencies = len([e for e in db.get("emergencies", []) if e.get("status") == "Active"])
    
    return jsonify({
        "success": True,
        "active_emergencies": active_emergencies,
        "accidents_24h": db.get("accidents_24h", 0),
        "traffic_status": db.get("traffic_status", "Low"),
        "signals": db.get("signals", {})
    })

@app.route('/api/emergency', methods=['POST'])
def add_emergency():
    data = request.json
    db = read_db()
    
    new_emergency = {
        "id": len(db.get("emergencies", [])) + 1,
        "location": data.get("location", "Unknown"),
        "type": data.get("type", "Unknown"),
        "status": "Active"
    }
    
    if "emergencies" not in db:
        db["emergencies"] = []
    
    db["emergencies"].append(new_emergency)
    write_db(db)
    
    return jsonify({"success": True, "message": "Emergency recorded successfully"}), 201

@app.route('/api/signals', methods=['POST'])
def controls_signals():
    data = request.json
    db = read_db()
    action = data.get("action")
    
    if action == "EMERGENCY_CORRIDOR":
        # Override all junctions to Green
        if "signals" in db:
            for junction in db["signals"]:
                db["signals"][junction] = "Green"
        write_db(db)
        return jsonify({"success": True, "message": "Emergency Corridor Activated. All signals GREEN."})
    elif action == "SET_SIGNAL":
        junction = data.get("junction")
        state = data.get("state")
        if "signals" in db and junction in db["signals"]:
            db["signals"][junction] = state
            write_db(db)
            return jsonify({"success": True, "message": f"{junction} set to {state}."})
    return jsonify({"success": False, "message": "Invalid action"}), 400

@app.route('/api/predict_route', methods=['POST'])
def predict_route():
    data = request.json
    try:
        density = float(data.get("traffic_density", 0))
        distance = float(data.get("distance", 0))
        time = float(data.get("time", 0))
        
        # Load Model dynamically
        if not os.path.exists(MODEL_FILE):
            return jsonify({"success": False, "message": "ML Model not trained. Run train_model.py"}), 500
            
        with open(MODEL_FILE, 'rb') as f:
            model = pickle.load(f)
            
        # Warning suppression for feature names might happen but ok for dummy script
        import warnings
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            prediction = model.predict([[density, distance, time]])
            
        best_route = prediction[0]
        
        return jsonify({"success": True, "best_route": best_route})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
