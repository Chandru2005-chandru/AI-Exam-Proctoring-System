/**
 * AI-Based Online Examination Proctoring System
 * Login Page JavaScript
 */

document.addEventListener('DOMContentLoaded', function () {
    // ============================================
    // Theme Toggle
    // ============================================

    const themeToggle = document.getElementById('themeToggle');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // Check for saved theme preference or use system preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);
    } else if (prefersDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
        updateThemeIcon('dark');
    }

    themeToggle.addEventListener('click', function () {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });

    function updateThemeIcon(theme) {
        const icon = themeToggle.querySelector('i');
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    // ============================================
    // Form Validation & Submission
    // ============================================

    const loginForm = document.getElementById('loginForm');
    const studentName = document.getElementById('studentName');
    const registerNumber = document.getElementById('registerNumber');
    const email = document.getElementById('email');
    const examSelect = document.getElementById('examSelect');
    const consentCheck = document.getElementById('consentCheck');

    // Real-time validation
    studentName.addEventListener('blur', validateName);
    registerNumber.addEventListener('blur', validateRegNumber);
    email.addEventListener('blur', validateEmail);

    function validateName() {
        const value = studentName.value.trim();
        const group = studentName.closest('.form-group');
        const error = document.getElementById('nameError');

        if (!value) {
            showError(group, error, 'Name is required');
            return false;
        }
        if (value.length < 3) {
            showError(group, error, 'Name must be at least 3 characters');
            return false;
        }
        clearError(group);
        return true;
    }

    function validateRegNumber() {
        const value = registerNumber.value.trim();
        const group = registerNumber.closest('.form-group');
        const error = document.getElementById('regError');

        if (!value) {
            showError(group, error, 'Register number is required');
            return false;
        }
        if (!/^[A-Za-z0-9]{5,15}$/.test(value)) {
            showError(group, error, 'Enter a valid register number (5-15 alphanumeric characters)');
            return false;
        }
        clearError(group);
        return true;
    }

    function validateEmail() {
        const value = email.value.trim();
        const group = email.closest('.form-group');
        const error = document.getElementById('emailError');

        if (!value) {
            showError(group, error, 'Email is required');
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            showError(group, error, 'Enter a valid email address');
            return false;
        }
        clearError(group);
        return true;
    }

    function validateExam() {
        const value = examSelect.value;
        const group = examSelect.closest('.form-group');
        const error = document.getElementById('examError');

        if (!value) {
            showError(group, error, 'Please select an examination');
            return false;
        }
        clearError(group);
        return true;
    }

    function showError(group, error, message) {
        group.classList.add('error');
        error.textContent = message;
        error.style.display = 'block';
    }

    function clearError(group) {
        group.classList.remove('error');
        const error = group.querySelector('.error-message');
        if (error) {
            error.style.display = 'none';
        }
    }

    // Form Submission
    loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        // Validate all fields
        const isNameValid = validateName();
        const isRegValid = validateRegNumber();
        const isEmailValid = validateEmail();
        const isExamValid = validateExam();

        if (!isNameValid || !isRegValid || !isEmailValid || !isExamValid) {
            return;
        }

        if (!consentCheck.checked) {
            alert('Please agree to the proctoring consent to continue.');
            return;
        }

        // Show webcam permission modal
        showWebcamModal();
    });

    // ============================================
    // Webcam Permission Modal
    // ============================================

    const webcamModal = document.getElementById('webcamModal');
    const allowWebcam = document.getElementById('allowWebcam');
    const cancelWebcam = document.getElementById('cancelWebcam');
    const loadingOverlay = document.getElementById('loadingOverlay');

    function showWebcamModal() {
        webcamModal.classList.add('active');
    }

    function hideWebcamModal() {
        webcamModal.classList.remove('active');
    }

    cancelWebcam.addEventListener('click', hideWebcamModal);

    allowWebcam.addEventListener('click', async function () {
        hideWebcamModal();
        showLoading();

        try {
            // Request camera permission
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                }
            });

            // Stop the stream (we just needed permission)
            stream.getTracks().forEach(track => track.stop());

            // Submit to server
            const response = await fetch('/start_exam', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: studentName.value.trim(),
                    register_number: registerNumber.value.trim(),
                    email: email.value.trim(),
                    exam_id: examSelect.value
                })
            });

            const data = await response.json();

            if (data.success) {
                // Redirect to exam page
                window.location.href = data.redirect;
            } else {
                hideLoading();
                alert(data.message || 'Failed to start exam. Please try again.');
            }

        } catch (error) {
            hideLoading();
            console.error('Camera error:', error);

            if (error.name === 'NotAllowedError') {
                alert('Camera permission was denied. Please allow camera access to take the exam.');
            } else if (error.name === 'NotFoundError') {
                alert('No camera found. Please connect a webcam to take the exam.');
            } else {
                alert('Failed to access camera. Please check your device and try again.');
            }
        }
    });

    function showLoading() {
        loadingOverlay.classList.add('active');
    }

    function hideLoading() {
        loadingOverlay.classList.remove('active');
    }

    // Close modal on outside click
    webcamModal.addEventListener('click', function (e) {
        if (e.target === webcamModal) {
            hideWebcamModal();
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            hideWebcamModal();
        }
    });

    // ============================================
    // Input Animations
    // ============================================

    const inputs = document.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('focus', function () {
            this.closest('.form-group').classList.add('focused');
        });

        input.addEventListener('blur', function () {
            this.closest('.form-group').classList.remove('focused');
        });
    });

    // Add entrance animation
    document.querySelector('.login-container').style.opacity = '0';
    document.querySelector('.login-container').style.transform = 'translateY(20px)';

    setTimeout(() => {
        document.querySelector('.login-container').style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        document.querySelector('.login-container').style.opacity = '1';
        document.querySelector('.login-container').style.transform = 'translateY(0)';
    }, 100);
});
