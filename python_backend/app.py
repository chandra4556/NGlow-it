from flask import Flask, jsonify, request
from flask_cors import CORS
import random

app = Flask(__name__)
CORS(app)

@app.route('/api/analyze', methods=['GET'])
def analyze_solar_efficiency():
    # This is where you would put complex Python-based solar logic
    # like PVSyst integrations, weather modeling, or ROI regression
    return jsonify({
        "efficiency_score": round(random.uniform(0.85, 0.98), 2),
        "recommended_tilt": 28.5,
        "shading_index": "Low",
        "roi_projection_years": 4.2,
        "annual_yield_estimate": "12,450 kWh"
    })

@app.route('/api/predict', methods=['POST'])
def predict_generation():
    data = request.json
    capacity = data.get('capacity', 10)
    # Simple simulation of a machine learning model result
    prediction = [round(capacity * 4.5 * (1 + random.uniform(-0.1, 0.1)), 2) for _ in range(7)]
    return jsonify({
        "forecast_days": 7,
        "daily_gen_prediction": prediction,
        "confidence_interval": 0.94
    })

if __name__ == '__main__':
    app.run(port=5000, debug=True)
