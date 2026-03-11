"""
AI-Based Online Examination Proctoring System
Flask Backend Server
"""

from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from datetime import datetime, timedelta
import json
import os
import random
import string

app = Flask(__name__)
app.secret_key = 'proctoring_system_secret_key_2024'

# ============================================
# DEMO DATA - Questions and Exams
# ============================================

EXAMS = {
    'python_basics': {
        'name': 'Python Programming Basics',
        'duration': 10,  # minutes
        'questions': [
            {
                'id': 1,
                'question': 'What is the output of print(2 ** 3)?',
                'options': ['6', '8', '9', '5'],
                'correct': 1
            },
            {
                'id': 2,
                'question': 'Which of the following is used to define a function in Python?',
                'options': ['function', 'def', 'define', 'func'],
                'correct': 1
            },
            {
                'id': 3,
                'question': 'What is the correct file extension for Python files?',
                'options': ['.python', '.py', '.pt', '.pyt'],
                'correct': 1
            },
            {
                'id': 4,
                'question': 'Which data type is mutable in Python?',
                'options': ['String', 'Tuple', 'List', 'Integer'],
                'correct': 2
            },
            {
                'id': 5,
                'question': 'What keyword is used to create a class in Python?',
                'options': ['class', 'Class', 'define', 'struct'],
                'correct': 0
            },
            {
                'id': 6,
                'question': 'Which operator is used for floor division?',
                'options': ['/', '//', '%', '**'],
                'correct': 1
            },
            {
                'id': 7,
                'question': 'What is the output of len("Hello")?',
                'options': ['4', '5', '6', 'Error'],
                'correct': 1
            },
            {
                'id': 8,
                'question': 'Which method is used to add an element at the end of a list?',
                'options': ['add()', 'append()', 'insert()', 'extend()'],
                'correct': 1
            },
            {
                'id': 9,
                'question': 'What is the correct way to create a dictionary?',
                'options': ['[]', '()', '{}', '<>'],
                'correct': 2
            },
            {
                'id': 10,
                'question': 'Which function is used to get user input in Python?',
                'options': ['scan()', 'input()', 'read()', 'get()'],
                'correct': 1
            }
        ]
    },
    'web_development': {
        'name': 'Web Development Fundamentals',
        'duration': 10,
        'questions': [
            {
                'id': 1,
                'question': 'What does HTML stand for?',
                'options': ['Hyper Text Markup Language', 'Home Tool Markup Language', 'Hyperlinks Text Mark Language', 'Hyper Tool Multi Language'],
                'correct': 0
            },
            {
                'id': 2,
                'question': 'Which tag is used to create a hyperlink?',
                'options': ['<link>', '<a>', '<href>', '<url>'],
                'correct': 1
            },
            {
                'id': 3,
                'question': 'What does CSS stand for?',
                'options': ['Creative Style Sheets', 'Cascading Style Sheets', 'Computer Style Sheets', 'Colorful Style Sheets'],
                'correct': 1
            },
            {
                'id': 4,
                'question': 'Which property is used to change the background color?',
                'options': ['color', 'bgcolor', 'background-color', 'background'],
                'correct': 2
            },
            {
                'id': 5,
                'question': 'Inside which HTML element do we put JavaScript?',
                'options': ['<javascript>', '<js>', '<script>', '<scripting>'],
                'correct': 2
            },
            {
                'id': 6,
                'question': 'Which is the correct CSS syntax?',
                'options': ['body:color=black;', '{body;color:black;}', 'body {color: black;}', '{body:color=black;}'],
                'correct': 2
            },
            {
                'id': 7,
                'question': 'Which HTML attribute specifies an alternate text for an image?',
                'options': ['title', 'alt', 'src', 'longdesc'],
                'correct': 1
            },
            {
                'id': 8,
                'question': 'Which method is used to access an HTML element by id?',
                'options': ['getElementById()', 'getElement()', 'elementById()', 'findElement()'],
                'correct': 0
            }
        ]
    },
    'data_science': {
        'name': 'Data Science Essentials',
        'duration': 10,
        'questions': [
            {
                'id': 1,
                'question': 'Which library is primarily used for data manipulation in Python?',
                'options': ['NumPy', 'Pandas', 'Matplotlib', 'Scikit-learn'],
                'correct': 1
            },
            {
                'id': 2,
                'question': 'What is the primary use of Matplotlib?',
                'options': ['Data Cleaning', 'Machine Learning', 'Data Visualization', 'Web Scraping'],
                'correct': 2
            },
            {
                'id': 3,
                'question': 'What does NaN stand for in data science?',
                'options': ['Not a Number', 'Null and Void', 'New and Novel', 'None and Nothing'],
                'correct': 0
            },
            {
                'id': 4,
                'question': 'Which method is used to check for missing values in Pandas?',
                'options': ['isempty()', 'isnull()', 'missing()', 'check()'],
                'correct': 1
            },
            {
                'id': 5,
                'question': 'What is the purpose of train_test_split?',
                'options': ['To clean data', 'To divide data for training and testing', 'To create visualizations', 'To import data'],
                'correct': 1
            },
            {
                'id': 6,
                'question': 'Which algorithm is used for classification?',
                'options': ['Linear Regression', 'K-Means', 'Random Forest', 'PCA'],
                'correct': 2
            },
            {
                'id': 7,
                'question': 'What is overfitting?',
                'options': ['Model performs well on training data but poorly on new data', 'Model performs poorly on all data', 'Model is too simple', 'Model runs too fast'],
                'correct': 0
            },
            {
                'id': 8,
                'question': 'What does EDA stand for?',
                'options': ['Electronic Data Analysis', 'Exploratory Data Analysis', 'Enhanced Data Algorithm', 'Efficient Data Access'],
                'correct': 1
            }
        ]
    }
}

# Store exam sessions (in-memory for demo)
exam_sessions = {}

# ============================================
# ROUTES
# ============================================

@app.route('/')
def index():
    """Render the login page"""
    return render_template('index.html', exams=EXAMS)

@app.route('/start_exam', methods=['POST'])
def start_exam():
    """Start a new exam session"""
    data = request.json
    
    # Validate input
    if not all([data.get('name'), data.get('register_number'), 
                data.get('email'), data.get('exam_id')]):
        return jsonify({'success': False, 'message': 'All fields are required'})
    
    exam_id = data['exam_id']
    if exam_id not in EXAMS:
        return jsonify({'success': False, 'message': 'Invalid exam selected'})
    
    # Create session
    session_id = ''.join(random.choices(string.ascii_letters + string.digits, k=16))
    
    exam_sessions[session_id] = {
        'candidate': {
            'name': data['name'],
            'register_number': data['register_number'],
            'email': data['email']
        },
        'exam_id': exam_id,
        'start_time': datetime.now().isoformat(),
        'answers': {},
        'violations': [],
        'cheating_score': 0,
        'submitted': False
    }
    
    # Store session ID in Flask session
    session['exam_session_id'] = session_id
    session['candidate_name'] = data['name']
    
    return jsonify({
        'success': True, 
        'session_id': session_id,
        'redirect': url_for('exam')
    })

@app.route('/exam')
def exam():
    """Render the exam page"""
    session_id = session.get('exam_session_id')
    
    if not session_id or session_id not in exam_sessions:
        return redirect(url_for('index'))
    
    exam_data = exam_sessions[session_id]
    exam_info = EXAMS[exam_data['exam_id']]
    
    return render_template('exam.html', 
                         exam=exam_info,
                         candidate=exam_data['candidate'],
                         session_id=session_id)

@app.route('/submit_exam', methods=['POST'])
def submit_exam():
    """Submit exam and calculate results"""
    data = request.json
    session_id = data.get('session_id')
    
    if not session_id or session_id not in exam_sessions:
        return jsonify({'success': False, 'message': 'Invalid session'})
    
    exam_data = exam_sessions[session_id]
    
    if exam_data['submitted']:
        return jsonify({'success': False, 'message': 'Exam already submitted'})
    
    # Calculate score
    exam_info = EXAMS[exam_data['exam_id']]
    answers = data.get('answers', {})
    violations = data.get('violations', [])
    cheating_score = data.get('cheating_score', 0)
    
    correct_count = 0
    total_questions = len(exam_info['questions'])
    
    for q in exam_info['questions']:
        q_id = str(q['id'])
        if q_id in answers and answers[q_id] == q['correct']:
            correct_count += 1
    
    exam_score = round((correct_count / total_questions) * 100)
    
    # Update session data
    exam_data['answers'] = answers
    exam_data['violations'] = violations
    exam_data['cheating_score'] = cheating_score
    exam_data['exam_score'] = exam_score
    exam_data['correct_count'] = correct_count
    exam_data['total_questions'] = total_questions
    exam_data['submitted'] = True
    exam_data['end_time'] = datetime.now().isoformat()
    
    # Determine status
    if cheating_score >= 51:
        status = 'disqualified'
    elif cheating_score >= 21:
        status = 'suspicious'
    else:
        status = 'passed' if exam_score >= 40 else 'failed'
    
    exam_data['status'] = status
    
    return jsonify({
        'success': True,
        'redirect': url_for('result')
    })

@app.route('/result')
def result():
    """Render the result page"""
    session_id = session.get('exam_session_id')
    
    if not session_id or session_id not in exam_sessions:
        return redirect(url_for('index'))
    
    exam_data = exam_sessions[session_id]
    
    if not exam_data['submitted']:
        return redirect(url_for('exam'))
    
    exam_info = EXAMS[exam_data['exam_id']]
    
    return render_template('result.html',
                         exam=exam_info,
                         data=exam_data)

@app.route('/log_violation', methods=['POST'])
def log_violation():
    """Log a proctoring violation"""
    data = request.json
    session_id = data.get('session_id')
    
    if not session_id or session_id not in exam_sessions:
        return jsonify({'success': False})
    
    violation = {
        'type': data.get('type'),
        'message': data.get('message'),
        'timestamp': datetime.now().isoformat(),
        'score_added': data.get('score_added', 0)
    }
    
    exam_sessions[session_id]['violations'].append(violation)
    exam_sessions[session_id]['cheating_score'] += violation['score_added']
    
    return jsonify({'success': True})

@app.route('/admin')
def admin():
    """Admin dashboard - view all exam sessions"""
    return render_template('admin.html', sessions=exam_sessions, exams=EXAMS)

@app.route('/api/sessions')
def get_sessions():
    """Get all exam sessions for admin"""
    return jsonify(exam_sessions)

# ============================================
# RUN SERVER
# ============================================

if __name__ == '__main__':
    print("=" * 50)
    print("AI-Based Online Examination Proctoring System")
    print("=" * 50)
    print("Server running at: http://localhost:5000")
    print("Admin panel at: http://localhost:5000/admin")
    print("=" * 50)
    app.run(debug=True, port=5000)
