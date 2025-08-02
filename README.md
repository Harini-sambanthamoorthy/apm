# Automated Pharmacy Machine - Flask Application

A comprehensive Flask-based web application for an Automated Pharmacy Machine that provides fast and convenient healthcare for minor issues.

## Features

### 🏥 Health Monitoring
- Non-invasive vital signs monitoring (heart rate, blood pressure, temperature, oxygen saturation)
- Real-time sensor simulation with progress tracking
- Automated health status assessment with color-coded indicators

### 🧠 AI-Powered Diagnostics
- Symptom selection interface for common ailments and injuries
- Image upload simulation for injury assessment
- AI analysis with confidence scoring and severity assessment
- Personalized treatment recommendations based on vital signs

### 💊 Medication Dispensing
- Automated dispenser with real-time inventory tracking
- Multiple medication types and first-aid supplies
- Safety warnings and dosage information
- Dispensing progress simulation with visual feedback

### 👤 User Profile Management
- Secure patient data storage with HIPAA compliance simulation
- Medical history, allergies, and current medications tracking
- Emergency contact information
- Visit history and treatment records

### 🎤 Voice Interface
- Voice command recognition simulation
- Audio feedback system
- Hands-free operation for accessibility
- Conversation history tracking

### 🔒 Security Features
- Session management
- Encrypted data storage simulation
- HIPAA compliance indicators
- Privacy protection notices

## Installation

1. Clone the repository:
\`\`\`bash
git clone <repository-url>
cd automated-pharmacy-machine
\`\`\`

2. Create a virtual environment:
\`\`\`bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
\`\`\`

3. Install dependencies:
\`\`\`bash
pip install -r requirements.txt
\`\`\`

4. Run the application:
\`\`\`bash
python app.py
\`\`\`

5. Open your browser and navigate to:
\`\`\`
http://localhost:5000
\`\`\`

## Project Structure

\`\`\`
automated-pharmacy-machine/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── README.md             # Project documentation
├── templates/
│   └── index.html        # Main HTML template
└── static/
    ├── css/
    │   └── style.css     # Comprehensive CSS styles
    └── js/
        └── app.js        # JavaScript functionality
\`\`\`

## API Endpoints

### Session Management
- `POST /start_session` - Start a new user session
- `POST /end_session` - End the current session

### Health Monitoring
- `POST /scan_vitals` - Simulate vital signs scanning

### Symptom Analysis
- `POST /analyze_symptoms` - Analyze selected symptoms with AI

### Treatment Recommendations
- `POST /generate_treatment` - Generate personalized treatment plan

### Medication Dispenser
- `GET /get_medications` - Get available medications
- `POST /dispense_medication` - Dispense selected medications

### User Profile
- `POST /save_user_profile` - Save user profile data
- `GET /get_user_profile/<user_id>` - Retrieve user profile

### Voice Interface
- `POST /voice_command` - Process voice commands

## Usage

### Starting a Session
1. Click "Start Health Assessment" on the welcome screen
2. The system will create a new session and activate the main interface

### Health Monitoring
1. Navigate to the "Monitoring" tab
2. Click "Start Vital Signs Scan"
3. Wait for the scanning process to complete
4. Review your vital signs results

### Symptom Analysis
1. Go to the "Symptoms" tab
2. Select your symptoms from the available options
3. Optionally upload an image for injury assessment
4. Add any additional information
5. Click "Analyze Symptoms" to get AI-powered diagnosis

### Treatment Recommendations
1. Navigate to the "Treatment" tab
2. Click "Generate Treatment Plan"
3. Review recommended medications and treatments
4. Select medications you want to dispense

### Medication Dispensing
1. Go to the "Dispenser" tab
2. Select medications from the available inventory
3. Review your selection and total cost
4. Click "Dispense Selected Items"
5. Wait for the dispensing process to complete

### User Profile Management
1. Navigate to the "Profile" tab
2. Load a sample profile or create a new one
3. Edit your medical information, allergies, and emergency contacts
4. Save your profile for future sessions

### Voice Commands
1. Go to the "Voice" tab
2. Click the microphone button or say "Start Health Check"
3. Use voice commands like:
   - "Start health check"
   - "Show my vital signs"
   - "Analyze symptoms"
   - "Dispense medication"
   - "End session"

## Technical Details

### Frontend Technologies
- **HTML5**: Semantic markup with accessibility features
- **CSS3**: Responsive design with modern styling
- **JavaScript**: Interactive functionality and API communication
- **Font Awesome**: Icons for enhanced UI

### Backend Technologies
- **Flask**: Python web framework
- **Session Management**: Server-side session handling
- **JSON APIs**: RESTful API endpoints
- **In-memory Storage**: Simple data storage (replace with database in production)

### Key Features Implementation

#### Responsive Design
- Mobile-first approach
- Flexible grid layouts
- Touch-friendly interface
- Accessibility compliance

#### Real-time Simulation
- Progressive vital signs scanning
- Medication dispensing animation
- Voice recognition simulation
- Treatment plan generation

#### Security Considerations
- Session-based authentication
- Input validation
- CSRF protection ready
- Privacy notices and compliance indicators

## Customization

### Adding New Medications
Edit the `medications_db` dictionary in `app.py`:

```python
medications_db['new_medication'] = {
    'name': 'New Medication Name',
    'price': 15.99,
    'stock': 10,
    'type': 'medication'  # or 'supply'
}
