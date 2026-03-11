# 🛡️ AI-Based Online Examination Proctoring System

A professional, modern web application for conducting online examinations with AI-powered proctoring capabilities. Built for college projects demonstrating webcam monitoring, face detection simulation, and cheating detection systems.

![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)
![Flask](https://img.shields.io/badge/Flask-2.3+-green.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## 🎯 Features

### 1. Candidate Login Portal
- Professional, modern UI design
- Form validation with real-time feedback
- Exam selection dropdown
- Consent agreement for proctoring
- Camera permission handling

### 2. AI-Powered Exam Interface
- **Live Webcam Monitoring** - Real-time video feed with face detection overlay
- **Face Detection** - Detects presence/absence of candidate face
- **Gaze Tracking** - Monitors if candidate is looking away
- **Multiple Person Detection** - Alerts when multiple faces detected
- **Emotion Analysis** - Simulated emotion detection (Neutral, Focused, Nervous)

### 3. Cheating Detection System
- **Dynamic Risk Score** - Real-time cheating score calculation
- **Score Levels:**
  - 0-20: Normal (Green) ✅
  - 21-50: Suspicious (Yellow) ⚠️
  - 51+: Cheating (Red) 🚨
- **Circular Progress Meter** - Visual representation of risk score
- **Progress Bar** - Linear visualization of cheating level

### 4. Security Features
- Tab switching detection with warnings
- Right-click disabled
- Keyboard shortcuts blocked (Ctrl+C, Ctrl+V, F12, etc.)
- Sound alerts on violations
- Auto-submit on excessive violations

### 5. Result Dashboard
- Comprehensive exam report
- Candidate details
- Exam score with pass/fail status
- Cheating score analysis
- Violations list with timestamps
- Final status badge
- PDF report download

### 6. Admin Dashboard (Bonus)
- Overview statistics
- All exam sessions list
- Filter by status
- Search functionality
- Live sessions indicator

## 🚀 Quick Start

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)
- Modern web browser with webcam

### Installation

1. **Navigate to the project directory:**
```bash
cd "c:\Users\Chand\OneDrive\Desktop\ai project"
```

2. **Create a virtual environment (recommended):**
```bash
python -m venv venv
```

3. **Activate the virtual environment:**
```bash
# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

4. **Install dependencies:**
```bash
pip install -r requirements.txt
```

5. **Run the application:**
```bash
python app.py
```

6. **Open in browser:**
```
http://localhost:5000
```

## 📁 Project Structure

```
ai-proctoring-system/
├── app.py                      # Flask backend server
├── requirements.txt            # Python dependencies
├── README.md                   # Project documentation
├── static/
│   ├── css/
│   │   └── style.css          # Main stylesheet (2000+ lines)
│   └── js/
│       ├── login.js           # Login page functionality
│       ├── exam.js            # Exam & proctoring logic
│       ├── result.js          # Result page & PDF generation
│       └── admin.js           # Admin dashboard logic
└── templates/
    ├── index.html             # Login page
    ├── exam.html              # Exam interface
    ├── result.html            # Result display page
    └── admin.html             # Admin dashboard
```

## 🎨 UI/UX Features

- **Dark/Light Theme** - Toggle between themes
- **Modern Design** - Clean, professional interface
- **Responsive Layout** - Works on all screen sizes
- **Smooth Animations** - Elegant transitions and effects
- **Dashboard Cards** - Organized information display
- **Real-time Updates** - Live score and alert updates

## 🔧 Technical Stack

| Component | Technology |
|-----------|------------|
| Backend | Python Flask |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Webcam | WebRTC / getUserMedia API |
| Icons | Font Awesome 6 |
| Fonts | Google Fonts (Inter) |
| Charts | Custom CSS/JS Progress Bars |

## 📝 Demo Exams Available

1. **Python Programming Basics** (10 questions, 10 minutes)
2. **Web Development Fundamentals** (8 questions, 10 minutes)
3. **Data Science Essentials** (8 questions, 10 minutes)

## 🤖 AI Detection Simulation

The system simulates AI detection behaviors:

| Detection Type | Behavior |
|---------------|----------|
| Face Detection | Randomly triggers "no face" warnings |
| Gaze Tracking | Simulates "looking away" detection |
| Multiple Faces | Occasionally detects "multiple persons" |
| Emotion Analysis | Changes between Neutral, Focused, Confused, Nervous |

## 📊 Violation Scoring

| Violation | Points Added |
|-----------|-------------|
| Tab Switch | +10 |
| No Face Detected | +8 |
| Looking Away | +5 |
| Multiple Faces | +15 |
| Nervous Behavior | +3 |
| Camera Error | +10 |

## 🔒 Security Measures

- Camera permission verification
- Continuous face monitoring
- Tab visibility detection
- Keyboard shortcut blocking
- Context menu disabled
- Auto-submit on violations

## 📱 Responsive Breakpoints

- Desktop: > 1200px
- Laptop: 992px - 1200px
- Tablet: 768px - 992px
- Mobile: < 768px

## 🎓 For College Project Submission

This project demonstrates:
- Full-stack web development skills
- AI/ML concept simulation
- Modern UI/UX design principles
- Security implementation
- Real-time data handling
- Responsive web design

## 📄 License

This project is created for educational purposes. Feel free to use and modify for your college projects.

## 🤝 Contributing

This is a demonstration project. Feel free to fork and enhance!

## 📧 Support

For questions about this project, please create an issue in the repository.

---

**Note:** The AI detection features in this project are simulated for demonstration purposes. For production use, you would integrate actual ML models like TensorFlow.js face-api or similar libraries.

---

Made with ❤️ for College Projects
