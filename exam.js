/**
 * AI-Based Online Examination Proctoring System
 * Exam Page JavaScript
 * Includes: Questions, Timer, Webcam Monitoring, AI Detection Simulation, Cheating Score
 */

document.addEventListener('DOMContentLoaded', function () {
    // ============================================
    // Configuration & State
    // ============================================

    const examData = document.getElementById('examData');
    const sessionId = examData.dataset.sessionId;
    const duration = parseInt(examData.dataset.duration) * 60; // Convert to seconds
    const questions = JSON.parse(examData.dataset.questions);

    let currentQuestion = 0;
    let answers = {};
    let violations = [];
    let cheatingScore = 0;
    let timeRemaining = duration;
    let tabSwitchCount = 0;
    let isSubmitted = false;

    // AI Detection states
    let faceDetected = false;
    let isLookingAway = false;
    let multipleFaces = false;
    let currentEmotion = 'Neutral';

    // ============================================
    // Initialize Theme
    // ============================================

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    // ============================================
    // Question Navigation
    // ============================================

    const questionsContainer = document.getElementById('questionsContainer');
    const questionNavigator = document.getElementById('questionNavigator');
    const questionCounter = document.getElementById('questionCounter');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    // Generate question navigation buttons
    function initQuestionNavigator() {
        questions.forEach((q, index) => {
            const btn = document.createElement('button');
            btn.className = 'nav-btn' + (index === 0 ? ' active' : '');
            btn.textContent = index + 1;
            btn.addEventListener('click', () => goToQuestion(index));
            questionNavigator.appendChild(btn);
        });
    }

    // Render all questions
    function renderQuestions() {
        questions.forEach((q, index) => {
            const card = document.createElement('div');
            card.className = 'question-card' + (index === 0 ? ' active' : '');
            card.id = `question-${index}`;

            const optionLetters = ['A', 'B', 'C', 'D'];

            card.innerHTML = `
                <span class="question-number">Question ${index + 1}</span>
                <p class="question-text">${q.question}</p>
                <div class="options-list">
                    ${q.options.map((opt, optIndex) => `
                        <label class="option-item" data-question="${index}" data-option="${optIndex}">
                            <input type="radio" name="question-${index}" value="${optIndex}">
                            <span class="option-marker">${optionLetters[optIndex]}</span>
                            <span class="option-text">${opt}</span>
                        </label>
                    `).join('')}
                </div>
            `;

            questionsContainer.appendChild(card);
        });

        // Add click listeners to options
        document.querySelectorAll('.option-item').forEach(option => {
            option.addEventListener('click', function () {
                const questionIndex = parseInt(this.dataset.question);
                const optionIndex = parseInt(this.dataset.option);

                // Update answer
                answers[questionIndex + 1] = optionIndex;

                // Update UI
                document.querySelectorAll(`[data-question="${questionIndex}"]`).forEach(opt => {
                    opt.classList.remove('selected');
                });
                this.classList.add('selected');

                // Update navigator
                const navBtns = questionNavigator.querySelectorAll('.nav-btn');
                navBtns[questionIndex].classList.add('answered');
            });
        });
    }

    // Navigate to specific question
    function goToQuestion(index) {
        // Update question cards
        document.querySelectorAll('.question-card').forEach((card, i) => {
            card.classList.toggle('active', i === index);
        });

        // Update navigator buttons
        questionNavigator.querySelectorAll('.nav-btn').forEach((btn, i) => {
            btn.classList.toggle('active', i === index);
        });

        // Update counter
        questionCounter.textContent = `Question ${index + 1} of ${questions.length}`;

        // Update navigation buttons
        prevBtn.disabled = index === 0;
        nextBtn.disabled = index === questions.length - 1;

        currentQuestion = index;
    }

    prevBtn.addEventListener('click', () => {
        if (currentQuestion > 0) {
            goToQuestion(currentQuestion - 1);
        }
    });

    nextBtn.addEventListener('click', () => {
        if (currentQuestion < questions.length - 1) {
            goToQuestion(currentQuestion + 1);
        }
    });

    // Initialize questions
    initQuestionNavigator();
    renderQuestions();

    // ============================================
    // Timer
    // ============================================

    const timerDisplay = document.getElementById('timerDisplay');
    const timerContainer = document.getElementById('timerContainer');

    function updateTimer() {
        if (isSubmitted) return;

        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;

        timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        // Update timer styling based on time remaining
        timerContainer.classList.remove('warning', 'danger');
        if (timeRemaining <= 60) {
            timerContainer.classList.add('danger');
        } else if (timeRemaining <= 180) {
            timerContainer.classList.add('warning');
        }

        if (timeRemaining <= 0) {
            // Auto-submit when time runs out
            submitExam();
        } else {
            timeRemaining--;
        }
    }

    const timerInterval = setInterval(updateTimer, 1000);

    // ============================================
    // Webcam & Real AI Face/Emotion Detection
    // ============================================

    const webcamVideo = document.getElementById('webcamVideo');
    const faceCanvas = document.getElementById('faceCanvas');
    const webcamOverlay = document.getElementById('webcamOverlay');
    const ctx = faceCanvas.getContext('2d');

    let videoStream = null;
    let detectionInterval = null;
    let modelsLoaded = false;
    let lastFacePosition = null;
    let noFaceFrames = 0;
    let lookingAwayFrames = 0;

    // Load face-api.js models
    async function loadFaceApiModels() {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/model/';

        try {
            addAlert('info', '🔄 Loading AI models...');

            await Promise.all([
                faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
                faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
            ]);

            modelsLoaded = true;
            addAlert('success', '✅ AI models loaded successfully');
            return true;
        } catch (error) {
            console.error('Error loading face-api models:', error);
            addAlert('warning', '⚠️ AI models failed to load - using fallback detection');
            return false;
        }
    }

    async function initWebcam() {
        try {
            videoStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                }
            });

            webcamVideo.srcObject = videoStream;
            webcamVideo.play();

            webcamVideo.onloadedmetadata = async () => {
                faceCanvas.width = webcamVideo.videoWidth;
                faceCanvas.height = webcamVideo.videoHeight;

                // Load AI models
                await loadFaceApiModels();

                webcamOverlay.classList.add('hidden');

                // Start real AI detection
                startRealDetection();
            };

        } catch (error) {
            console.error('Webcam error:', error);
            addAlert('warning', 'Camera access failed. Please enable webcam.');
            addViolation('camera_error', 'Camera access denied or failed', 10);
        }
    }

    // Real AI Face & Emotion Detection
    function startRealDetection() {
        // Initial status update
        updateDetectionStatus('faceDetection', 'checking', '');
        updateDetectionStatus('gazeDetection', 'checking', '');
        updateDetectionStatus('emotionDetection', 'checking', '');
        updateDetectionStatus('multiplePersons', 'checking', '');

        // Run detection every 500ms for smooth real-time updates
        detectionInterval = setInterval(runFaceDetection, 500);
    }

    async function runFaceDetection() {
        if (isSubmitted || !webcamVideo.videoWidth) return;

        try {
            let detections;

            if (modelsLoaded && typeof faceapi !== 'undefined') {
                // Real face-api.js detection
                detections = await faceapi
                    .detectAllFaces(webcamVideo, new faceapi.TinyFaceDetectorOptions({
                        inputSize: 320,
                        scoreThreshold: 0.5
                    }))
                    .withFaceLandmarks()
                    .withFaceExpressions();
            } else {
                // Fallback simulation if models didn't load
                detections = simulateFallbackDetection();
            }

            // Clear canvas
            ctx.clearRect(0, 0, faceCanvas.width, faceCanvas.height);

            // Process detections
            processDetections(detections);

        } catch (error) {
            console.error('Detection error:', error);
        }
    }

    function processDetections(detections) {
        const numFaces = detections.length;

        // ===== FACE DETECTION =====
        if (numFaces === 0) {
            noFaceFrames++;
            if (noFaceFrames >= 4) { // ~2 seconds of no face
                if (faceDetected) {
                    faceDetected = false;
                    updateDetectionStatus('faceDetection', 'danger', 'No Face');
                    addAlert('danger', '🚨 Face not detected! Please stay in frame.');
                    addViolation('no_face', 'Face not detected', 8);
                    playAlertSound();
                }
            }
        } else {
            if (!faceDetected && noFaceFrames >= 4) {
                addAlert('success', '✅ Face detected again');
            }
            noFaceFrames = 0;
            faceDetected = true;
            updateDetectionStatus('faceDetection', 'ok', 'Detected');
        }

        // ===== MULTIPLE FACES DETECTION =====
        if (numFaces > 1) {
            if (!multipleFaces) {
                multipleFaces = true;
                updateDetectionStatus('multiplePersons', 'danger', `${numFaces} Faces`);
                addAlert('danger', `🚨 ${numFaces} persons detected! This is a serious violation.`);
                addViolation('multiple_faces', `Multiple faces detected (${numFaces})`, 15);
                playAlertSound();
            }
        } else {
            if (multipleFaces) {
                addAlert('info', 'Multiple persons no longer detected');
            }
            multipleFaces = false;
            updateDetectionStatus('multiplePersons', 'ok', 'None');
        }

        // Process each detected face
        detections.forEach((detection, index) => {
            const box = detection.detection.box;
            const landmarks = detection.landmarks;
            const expressions = detection.expressions;

            // Draw face box
            drawFaceBoxReal(box, index === 0);

            // Only process primary face (index 0) for emotion and gaze
            if (index === 0) {
                // ===== EMOTION DETECTION =====
                if (expressions) {
                    processEmotions(expressions);
                }

                // ===== GAZE/LOOKING AWAY DETECTION =====
                if (landmarks) {
                    processGaze(box, landmarks);
                }
            }
        });
    }

    function processEmotions(expressions) {
        // Get dominant emotion
        const emotionMap = {
            neutral: 'Neutral',
            happy: 'Happy',
            sad: 'Sad',
            angry: 'Angry',
            fearful: 'Nervous',
            disgusted: 'Disgusted',
            surprised: 'Surprised'
        };

        let maxEmotion = 'neutral';
        let maxValue = 0;

        for (const [emotion, value] of Object.entries(expressions)) {
            if (value > maxValue) {
                maxValue = value;
                maxEmotion = emotion;
            }
        }

        const displayEmotion = emotionMap[maxEmotion] || 'Neutral';
        currentEmotion = displayEmotion;

        // Update UI with emotion and confidence
        const confidence = Math.round(maxValue * 100);
        const statusType = (maxEmotion === 'fearful' || maxEmotion === 'angry') ? 'warning' : 'ok';
        updateDetectionStatus('emotionDetection', statusType, `${displayEmotion} (${confidence}%)`);

        // Flag nervous/fearful behavior
        if (maxEmotion === 'fearful' && maxValue > 0.6) {
            addViolation('nervous_behavior', 'Nervous/anxious behavior detected', 3);
        }
    }

    function processGaze(box, landmarks) {
        const canvasWidth = faceCanvas.width;
        const canvasHeight = faceCanvas.height;

        // Get face center
        const faceCenterX = box.x + box.width / 2;
        const faceCenterY = box.y + box.height / 2;

        // Get nose position for more accurate gaze estimation
        const nose = landmarks.getNose();
        const leftEye = landmarks.getLeftEye();
        const rightEye = landmarks.getRightEye();

        // Calculate eye center
        const eyeCenterX = (leftEye[0].x + rightEye[3].x) / 2;
        const eyeCenterY = (leftEye[0].y + rightEye[3].y) / 2;

        // Check if looking away (face/eyes too far from center)
        const centerThresholdX = canvasWidth * 0.35;
        const centerThresholdY = canvasHeight * 0.35;

        const deviationX = Math.abs(faceCenterX - canvasWidth / 2);
        const deviationY = Math.abs(faceCenterY - canvasHeight / 2);

        // Also check face size (too small means far/looking away)
        const faceArea = box.width * box.height;
        const minFaceArea = (canvasWidth * canvasHeight) * 0.03; // Face should be at least 3% of frame

        const isLookingAwayNow = (deviationX > centerThresholdX ||
            deviationY > centerThresholdY ||
            faceArea < minFaceArea);

        if (isLookingAwayNow) {
            lookingAwayFrames++;
            if (lookingAwayFrames >= 6 && !isLookingAway) { // ~3 seconds
                isLookingAway = true;
                updateDetectionStatus('gazeDetection', 'warning', 'Looking Away');
                addAlert('warning', '⚠️ Looking away detected - Please focus on screen');
                addViolation('looking_away', 'Looking away from screen', 5);
            }
        } else {
            if (isLookingAway && lookingAwayFrames >= 6) {
                isLookingAway = false;
                updateDetectionStatus('gazeDetection', 'ok', 'Focused');
            }
            lookingAwayFrames = 0;
            if (!isLookingAway) {
                updateDetectionStatus('gazeDetection', 'ok', 'Focused');
            }
        }

        lastFacePosition = { x: faceCenterX, y: faceCenterY };
    }

    function drawFaceBoxReal(box, isPrimary) {
        const color = isPrimary ? '#10b981' : '#f59e0b';

        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.strokeRect(box.x, box.y, box.width, box.height);

        // Draw label
        ctx.fillStyle = color;
        ctx.fillRect(box.x, box.y - 25, isPrimary ? 110 : 100, 22);
        ctx.fillStyle = '#fff';
        ctx.font = '12px Inter, sans-serif';
        ctx.fillText(isPrimary ? `Face - ${currentEmotion}` : 'Extra Person', box.x + 5, box.y - 8);

        // Draw face landmarks dots (optional visual)
        if (isPrimary) {
            ctx.beginPath();
            ctx.arc(box.x + box.width / 2, box.y + box.height / 2, 3, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        }
    }

    // Fallback detection when models don't load
    function simulateFallbackDetection() {
        // Return simulated detection data
        const random = Math.random();

        if (random > 0.1) { // 90% of time, return a face
            return [{
                detection: {
                    box: {
                        x: faceCanvas.width / 2 - 75,
                        y: faceCanvas.height / 2 - 90,
                        width: 150,
                        height: 180
                    }
                },
                landmarks: createFakeLandmarks(),
                expressions: {
                    neutral: 0.7 + Math.random() * 0.2,
                    happy: Math.random() * 0.3,
                    sad: Math.random() * 0.1,
                    angry: Math.random() * 0.1,
                    fearful: Math.random() * 0.15,
                    disgusted: Math.random() * 0.05,
                    surprised: Math.random() * 0.1
                }
            }];
        }
        return [];
    }

    function createFakeLandmarks() {
        const cx = faceCanvas.width / 2;
        const cy = faceCanvas.height / 2;
        return {
            getNose: () => [{ x: cx, y: cy }],
            getLeftEye: () => [{ x: cx - 25, y: cy - 20 }],
            getRightEye: () => [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: cx + 25, y: cy - 20 }]
        };
    }

    function updateDetectionStatus(elementId, status, text) {
        const element = document.getElementById(elementId);
        const statusSpan = element.querySelector('.detection-status');

        statusSpan.className = 'detection-status ' + status;
        statusSpan.innerHTML = status === 'checking'
            ? '<i class="fas fa-spinner fa-spin"></i>'
            : text;
    }

    // Initialize webcam
    initWebcam();

    // ============================================
    // Cheating Score System
    // ============================================

    const cheatingScoreDisplay = document.getElementById('cheatingScore');
    const circularProgress = document.getElementById('circularProgress');
    const scoreBarFill = document.getElementById('scoreBarFill');
    const progressCircle = document.querySelector('.progress-ring-circle');

    function updateCheatingScore(points) {
        cheatingScore = Math.min(100, cheatingScore + points);

        // Update displays
        cheatingScoreDisplay.textContent = cheatingScore;

        // Update circular progress
        const circumference = 2 * Math.PI * 60; // radius = 60
        const offset = (cheatingScore / 100) * circumference;
        progressCircle.style.strokeDasharray = `${offset} ${circumference}`;

        // Update bar
        scoreBarFill.style.width = `${cheatingScore}%`;

        // Update colors based on score
        cheatingScoreDisplay.className = 'score-number';
        progressCircle.className = 'progress-ring-circle';
        scoreBarFill.className = 'score-bar-fill';

        if (cheatingScore >= 51) {
            cheatingScoreDisplay.classList.add('danger');
            progressCircle.classList.add('danger');
            scoreBarFill.classList.add('danger');
        } else if (cheatingScore >= 21) {
            cheatingScoreDisplay.classList.add('warning');
            progressCircle.classList.add('warning');
            scoreBarFill.classList.add('warning');
        }

        // Auto-submit if cheating score too high
        if (cheatingScore >= 80 && !isSubmitted) {
            addAlert('danger', '🚨 Maximum violations reached. Auto-submitting exam.');
            setTimeout(submitExam, 2000);
        }
    }

    // ============================================
    // Alerts System
    // ============================================

    const alertsContainer = document.getElementById('alertsContainer');
    const alertCount = document.getElementById('alertCount');
    let alertCounter = 0;

    function addAlert(type, message) {
        alertCounter++;
        alertCount.textContent = alertCounter;

        const alert = document.createElement('div');
        alert.className = `alert-item ${type}`;

        let icon;
        switch (type) {
            case 'success': icon = 'fa-check-circle'; break;
            case 'warning': icon = 'fa-exclamation-triangle'; break;
            case 'danger': icon = 'fa-exclamation-circle'; break;
            default: icon = 'fa-info-circle';
        }

        alert.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;

        alertsContainer.insertBefore(alert, alertsContainer.firstChild);

        // Keep only last 10 alerts
        while (alertsContainer.children.length > 10) {
            alertsContainer.removeChild(alertsContainer.lastChild);
        }
    }

    // ============================================
    // Violation Logging
    // ============================================

    function addViolation(type, message, scoreAdd) {
        const violation = {
            type: type,
            message: message,
            score_added: scoreAdd,
            timestamp: new Date().toISOString()
        };

        violations.push(violation);
        updateCheatingScore(scoreAdd);

        // Log to server
        fetch('/log_violation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                session_id: sessionId,
                ...violation
            })
        }).catch(console.error);
    }

    // ============================================
    // Tab Switch Detection
    // ============================================

    const tabWarningModal = document.getElementById('tabWarningModal');
    const tabWarningCount = document.getElementById('tabWarningCount');
    const closeTabWarning = document.getElementById('closeTabWarning');

    function handleVisibilityChange() {
        if (document.hidden && !isSubmitted) {
            tabSwitchCount++;
            tabWarningCount.textContent = tabSwitchCount;

            addAlert('danger', `🚨 Tab switch detected! Warning ${tabSwitchCount}/3`);
            addViolation('tab_switch', `Tab switching detected (${tabSwitchCount}/3)`, 10);
            playAlertSound();

            // Show warning modal when tab becomes visible again
        }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Show modal on focus (when coming back to tab)
    window.addEventListener('focus', function () {
        if (tabSwitchCount > 0 && !isSubmitted) {
            tabWarningModal.classList.add('active');

            if (tabSwitchCount >= 3) {
                addAlert('danger', '🚨 Maximum tab switches reached. Exam will be submitted.');
                setTimeout(() => {
                    tabWarningModal.classList.remove('active');
                    submitExam();
                }, 2000);
            }
        }
    });

    closeTabWarning.addEventListener('click', () => {
        tabWarningModal.classList.remove('active');
    });

    // Prevent right-click
    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        addAlert('warning', '⚠️ Right-click is disabled during exam');
    });

    // Prevent keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Prevent Ctrl+C, Ctrl+V, Ctrl+U, F12, etc.
        if ((e.ctrlKey && ['c', 'v', 'u', 'p', 's'].includes(e.key.toLowerCase())) ||
            e.key === 'F12' ||
            (e.ctrlKey && e.shiftKey && e.key === 'I')) {
            e.preventDefault();
            addAlert('warning', '⚠️ This action is not allowed during exam');
        }
    });

    // ============================================
    // Sound Alert
    // ============================================

    function playAlertSound() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        gainNode.gain.value = 0.3;

        oscillator.start();

        setTimeout(() => {
            oscillator.stop();
        }, 200);
    }

    // ============================================
    // Submit Exam
    // ============================================

    const submitExamBtn = document.getElementById('submitExamBtn');
    const submitModal = document.getElementById('submitModal');
    const answerSummary = document.getElementById('answerSummary');
    const cancelSubmit = document.getElementById('cancelSubmit');
    const confirmSubmit = document.getElementById('confirmSubmit');

    submitExamBtn.addEventListener('click', showSubmitModal);

    function showSubmitModal() {
        const answered = Object.keys(answers).length;
        const unanswered = questions.length - answered;

        answerSummary.innerHTML = `
            <p><strong>Answered:</strong> ${answered} questions</p>
            <p><strong>Unanswered:</strong> ${unanswered} questions</p>
            <p><strong>Cheating Score:</strong> ${cheatingScore}</p>
        `;

        submitModal.classList.add('active');
    }

    cancelSubmit.addEventListener('click', () => {
        submitModal.classList.remove('active');
    });

    confirmSubmit.addEventListener('click', submitExam);

    async function submitExam() {
        if (isSubmitted) return;
        isSubmitted = true;

        // Stop all intervals
        clearInterval(timerInterval);
        clearInterval(detectionInterval);

        // Stop webcam
        if (videoStream) {
            videoStream.getTracks().forEach(track => track.stop());
        }

        // Close modals
        submitModal.classList.remove('active');
        tabWarningModal.classList.remove('active');

        // Show loading
        document.body.innerHTML = `
            <div class="loading-overlay active">
                <div class="loader">
                    <div class="loader-spinner"></div>
                    <p>Submitting your exam...</p>
                </div>
            </div>
        `;

        try {
            const response = await fetch('/submit_exam', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_id: sessionId,
                    answers: answers,
                    violations: violations,
                    cheating_score: cheatingScore
                })
            });

            const data = await response.json();

            if (data.success) {
                window.location.href = data.redirect;
            } else {
                alert(data.message || 'Failed to submit exam');
                window.location.href = '/';
            }
        } catch (error) {
            console.error('Submit error:', error);
            alert('Error submitting exam. Please contact administrator.');
            window.location.href = '/';
        }
    }

    // Auto-submit warning at 1 minute
    setTimeout(() => {
        if (!isSubmitted && timeRemaining <= 60) {
            addAlert('warning', '⚠️ Less than 1 minute remaining!');
            playAlertSound();
        }
    }, (duration - 60) * 1000);

    // ============================================
    // Cleanup on page unload
    // ============================================

    window.addEventListener('beforeunload', function (e) {
        if (!isSubmitted) {
            e.preventDefault();
            e.returnValue = 'You have an ongoing exam. Are you sure you want to leave?';
        }
    });

    // Initial alert
    addAlert('info', '📝 Exam started. Good luck!');
});
