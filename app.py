from flask import Flask, render_template, request, jsonify, session
import json
import random
import time
from datetime import datetime
import os

app = Flask(__name__)
app.secret_key = 'your-secret-key-here'

# Sample data storage (in production, use a proper database)
users_db = {}
sessions_db = {}
medications_db = {
    'acetaminophen': {'name': 'Acetaminophen 500mg', 'price': 8.99, 'stock': 15, 'type': 'medication'},
    'ibuprofen': {'name': 'Ibuprofen 400mg', 'price': 9.99, 'stock': 12, 'type': 'medication'},
    'throat_lozenges': {'name': 'Throat Lozenges', 'price': 5.99, 'stock': 8, 'type': 'medication'},
    'bandages': {'name': 'Adhesive Bandages', 'price': 4.99, 'stock': 10, 'type': 'supply'},
    'thermometer': {'name': 'Digital Thermometer', 'price': 12.99, 'stock': 3, 'type': 'supply'},
    'hand_sanitizer': {'name': 'Hand Sanitizer', 'price': 3.99, 'stock': 5, 'type': 'supply'}
}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/start_session', methods=['POST'])
def start_session():
    session_id = f"session_{int(time.time())}"
    session['session_id'] = session_id
    sessions_db[session_id] = {
        'start_time': datetime.now().isoformat(),
        'vital_signs': {},
        'symptoms': [],
        'treatment_plan': {},
        'dispensed_items': []
    }
    return jsonify({'success': True, 'session_id': session_id})

@app.route('/scan_vitals', methods=['POST'])
def scan_vitals():
    session_id = session.get('session_id')
    if not session_id:
        return jsonify({'error': 'No active session'}), 400
    
    # Simulate vital signs scanning
    time.sleep(2)  # Simulate scanning time
    
    vital_signs = {
        'heart_rate': random.randint(60, 100),
        'blood_pressure': {
            'systolic': random.randint(110, 150),
            'diastolic': random.randint(70, 90)
        },
        'temperature': round(random.uniform(97.0, 99.5), 1),
        'oxygen_saturation': random.randint(95, 100),
        'timestamp': datetime.now().isoformat()
    }
    
    sessions_db[session_id]['vital_signs'] = vital_signs
    
    return jsonify({
        'success': True,
        'vital_signs': vital_signs
    })

@app.route('/analyze_symptoms', methods=['POST'])
def analyze_symptoms():
    session_id = session.get('session_id')
    if not session_id:
        return jsonify({'error': 'No active session'}), 400
    
    data = request.get_json()
    symptoms = data.get('symptoms', [])
    additional_info = data.get('additional_info', '')
    
    # Simulate AI analysis
    time.sleep(3)
    
    # Simple rule-based diagnosis
    primary_condition = "General Malaise"
    if 'fever' in [s.lower() for s in symptoms] and 'cough' in [s.lower() for s in symptoms]:
        primary_condition = "Common Cold/Flu"
    elif 'headache' in [s.lower() for s in symptoms]:
        primary_condition = "Tension Headache"
    elif any(injury in [s.lower() for s in symptoms] for injury in ['cut', 'bruise', 'sprain', 'burn']):
        primary_condition = "Minor Injury"
    
    analysis = {
        'primary_condition': primary_condition,
        'confidence': random.randint(80, 95),
        'severity': 'Mild' if len(symptoms) < 4 else 'Moderate',
        'recommendations': get_recommendations(symptoms),
        'vital_signs_analysis': analyze_vital_signs(session_id)
    }
    
    sessions_db[session_id]['symptoms'] = symptoms
    sessions_db[session_id]['analysis'] = analysis
    
    return jsonify({
        'success': True,
        'analysis': analysis
    })

@app.route('/generate_treatment', methods=['POST'])
def generate_treatment():
    session_id = session.get('session_id')
    if not session_id:
        return jsonify({'error': 'No active session'}), 400
    
    # Simulate treatment generation
    time.sleep(2)
    
    vital_signs = sessions_db[session_id].get('vital_signs', {})
    symptoms = sessions_db[session_id].get('symptoms', [])
    
    treatment_plan = generate_treatment_plan(vital_signs, symptoms)
    sessions_db[session_id]['treatment_plan'] = treatment_plan
    
    return jsonify({
        'success': True,
        'treatment_plan': treatment_plan
    })

@app.route('/get_medications')
def get_medications():
    return jsonify({
        'success': True,
        'medications': medications_db
    })

@app.route('/dispense_medication', methods=['POST'])
def dispense_medication():
    session_id = session.get('session_id')
    if not session_id:
        return jsonify({'error': 'No active session'}), 400
    
    data = request.get_json()
    medication_ids = data.get('medication_ids', [])
    
    # Simulate dispensing process
    time.sleep(3)
    
    dispensed_items = []
    total_cost = 0
    
    for med_id in medication_ids:
        if med_id in medications_db and medications_db[med_id]['stock'] > 0:
            medications_db[med_id]['stock'] -= 1
            dispensed_items.append({
                'id': med_id,
                'name': medications_db[med_id]['name'],
                'price': medications_db[med_id]['price']
            })
            total_cost += medications_db[med_id]['price']
    
    sessions_db[session_id]['dispensed_items'] = dispensed_items
    
    return jsonify({
        'success': True,
        'dispensed_items': dispensed_items,
        'total_cost': round(total_cost, 2)
    })

@app.route('/voice_command', methods=['POST'])
def voice_command():
    data = request.get_json()
    command = data.get('command', '').lower()
    
    responses = {
        'start health check': 'Starting health assessment. Please place your hand on the sensor pad.',
        'show my vital signs': 'Displaying your current vital signs on the screen.',
        'analyze symptoms': 'Opening symptom analysis. Please describe your symptoms.',
        'dispense medication': 'Opening medication dispenser. What medication do you need?',
        'emergency help': 'Contacting emergency services. Please stay calm.',
        'end session': 'Ending your session. Thank you for using the Automated Pharmacy Machine.'
    }
    
    response = responses.get(command, "I didn't understand that command. Please try again.")
    
    return jsonify({
        'success': True,
        'response': response,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/save_user_profile', methods=['POST'])
def save_user_profile():
    data = request.get_json()
    user_id = data.get('user_id') or f"user_{int(time.time())}"
    
    users_db[user_id] = {
        'name': data.get('name', ''),
        'age': data.get('age', 0),
        'email': data.get('email', ''),
        'phone': data.get('phone', ''),
        'emergency_contact': data.get('emergency_contact', ''),
        'allergies': data.get('allergies', []),
        'medications': data.get('medications', []),
        'medical_history': data.get('medical_history', []),
        'last_visit': datetime.now().isoformat()
    }
    
    return jsonify({
        'success': True,
        'user_id': user_id,
        'user_data': users_db[user_id]
    })

@app.route('/get_user_profile/<user_id>')
def get_user_profile(user_id):
    if user_id in users_db:
        return jsonify({
            'success': True,
            'user_data': users_db[user_id]
        })
    else:
        return jsonify({'error': 'User not found'}), 404

@app.route('/end_session', methods=['POST'])
def end_session():
    session_id = session.get('session_id')
    if session_id and session_id in sessions_db:
        sessions_db[session_id]['end_time'] = datetime.now().isoformat()
    
    session.clear()
    return jsonify({'success': True})

def get_recommendations(symptoms):
    recommendations = []
    symptom_list = [s.lower() for s in symptoms]
    
    if 'fever' in symptom_list:
        recommendations.append('Take fever reducer (acetaminophen/ibuprofen)')
    if 'headache' in symptom_list:
        recommendations.append('Rest in a quiet, dark room')
    if 'cough' in symptom_list:
        recommendations.append('Stay hydrated, consider cough suppressant')
    
    recommendations.extend([
        'Get adequate rest',
        'Monitor symptoms for 24-48 hours'
    ])
    
    return recommendations

def analyze_vital_signs(session_id):
    vital_signs = sessions_db[session_id].get('vital_signs', {})
    issues = []
    
    if vital_signs.get('temperature', 0) > 99.5:
        issues.append('Elevated temperature detected')
    if vital_signs.get('heart_rate', 0) > 100:
        issues.append('Elevated heart rate')
    
    return issues if issues else ['Vital signs within normal range']

def generate_treatment_plan(vital_signs, symptoms):
    has_fever = vital_signs.get('temperature', 0) > 99.5
    symptom_list = [s.lower() for s in symptoms]
    
    medications = []
    non_pharmacological = []
    follow_up = []
    
    if has_fever or 'fever' in symptom_list:
        medications.extend([
            {
                'name': 'Acetaminophen',
                'dosage': '500mg',
                'frequency': 'Every 6 hours',
                'duration': '3-5 days',
                'purpose': 'Reduce fever and pain',
                'warnings': ['Do not exceed 3000mg per day', 'Avoid alcohol'],
                'available': True
            },
            {
                'name': 'Ibuprofen',
                'dosage': '400mg',
                'frequency': 'Every 8 hours',
                'duration': '3-5 days',
                'purpose': 'Reduce fever and inflammation',
                'warnings': ['Take with food', 'Avoid if stomach issues'],
                'available': True
            }
        ])
        non_pharmacological.extend([
            'Increase fluid intake',
            'Rest in cool environment',
            'Use cool compresses'
        ])
    
    if 'headache' in symptom_list:
        non_pharmacological.append('Rest in quiet, dark room')
    
    # Add general recommendations
    medications.append({
        'name': 'Throat Lozenges',
        'dosage': '1 lozenge',
        'frequency': 'As needed',
        'duration': '2-3 days',
        'purpose': 'Soothe throat irritation',
        'warnings': ['Do not exceed 6 per day'],
        'available': True
    })
    
    non_pharmacological.extend([
        'Maintain adequate hydration (8-10 glasses water/day)',
        'Get 7-9 hours of sleep',
        'Eat nutritious, balanced meals'
    ])
    
    follow_up.extend([
        'Return if symptoms worsen',
        'Seek medical attention if fever exceeds 103°F',
        'Monitor symptoms for 48-72 hours'
    ])
    
    return {
        'category': 'Fever Management' if has_fever else 'General Wellness',
        'medications': medications,
        'non_pharmacological': non_pharmacological,
        'follow_up': follow_up
    }

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
