/**
 * AI-Based Online Examination Proctoring System
 * Result Page JavaScript
 */

document.addEventListener('DOMContentLoaded', function () {
    // ============================================
    // Initialize Theme
    // ============================================

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    // ============================================
    // Apply Dynamic Styles from Data Attributes
    // ============================================

    const body = document.body;
    const examScore = body.dataset.examScore || 0;
    const cheatingScore = body.dataset.cheatingScore || 0;

    const barFill = document.querySelector('.bar-fill');
    const meterFill = document.querySelector('.meter-fill');

    if (barFill) {
        barFill.style.width = examScore + '%';
    }

    if (meterFill) {
        const dashArray = (cheatingScore / 100) * 440;
        meterFill.style.strokeDasharray = dashArray + ' 440';
    }

    // ============================================
    // Animate Score Meters on Load
    // ============================================

    // Delay animation for visual effect
    setTimeout(() => {
        // This adds a nice entrance animation
        document.querySelectorAll('.result-card').forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';

            setTimeout(() => {
                card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }, 100);

    // ============================================
    // Download Report (PDF Generation)
    // ============================================

    const downloadBtn = document.getElementById('downloadReport');

    downloadBtn.addEventListener('click', function () {
        generatePDFReport();
    });

    function generatePDFReport() {
        // Get report data from the page
        const candidateName = document.querySelector('.candidate-card .info-value')?.textContent || 'Unknown';
        const registerNumber = document.querySelectorAll('.candidate-card .info-value')[1]?.textContent || 'N/A';
        const email = document.querySelectorAll('.candidate-card .info-value')[2]?.textContent || 'N/A';
        const examName = document.querySelectorAll('.candidate-card .info-value')[3]?.textContent || 'N/A';
        const examDate = document.querySelectorAll('.candidate-card .info-value')[4]?.textContent || 'N/A';

        const examScore = document.querySelector('.main-score .score-number')?.textContent || '0%';
        const correctAnswers = document.querySelector('.detail-item .detail-value')?.textContent || '0';
        const totalQuestions = document.querySelectorAll('.detail-item .detail-value')[1]?.textContent || '0';

        const riskScore = document.querySelector('.risk-score')?.textContent || '0';
        const trustStatus = document.querySelector('.status-badge')?.textContent.trim() || 'Unknown';

        const violationCount = document.querySelector('.violation-count')?.textContent || '0';
        const violations = [];
        document.querySelectorAll('.violation-item').forEach(item => {
            violations.push({
                message: item.querySelector('.violation-message')?.textContent || '',
                time: item.querySelector('.violation-time')?.textContent || '',
                score: item.querySelector('.violation-score')?.textContent || ''
            });
        });

        const finalStatus = document.querySelector('.status-text h2')?.textContent.trim() || 'Unknown';

        // Create PDF content using HTML
        const pdfContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Examination Report - ${candidateName}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Arial, sans-serif;
            color: #1e293b;
            line-height: 1.6;
            padding: 40px;
            max-width: 800px;
            margin: 0 auto;
        }
        .header {
            text-align: center;
            padding-bottom: 20px;
            border-bottom: 3px solid #4f46e5;
            margin-bottom: 30px;
        }
        .header h1 {
            color: #4f46e5;
            font-size: 24px;
            margin-bottom: 5px;
        }
        .header p {
            color: #64748b;
            font-size: 14px;
        }
        .section {
            margin-bottom: 25px;
        }
        .section-title {
            background: #f1f5f9;
            padding: 10px 15px;
            font-weight: 600;
            font-size: 16px;
            color: #4f46e5;
            border-left: 4px solid #4f46e5;
            margin-bottom: 15px;
        }
        .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
        }
        .info-item {
            padding: 8px 0;
        }
        .info-label {
            color: #64748b;
            font-size: 13px;
        }
        .info-value {
            font-weight: 600;
            font-size: 15px;
        }
        .score-box {
            background: linear-gradient(135deg, #4f46e5, #7c3aed);
            color: white;
            text-align: center;
            padding: 30px;
            border-radius: 12px;
            margin-bottom: 20px;
        }
        .score-box .score {
            font-size: 48px;
            font-weight: 700;
        }
        .score-box .label {
            font-size: 14px;
            opacity: 0.9;
        }
        .trust-box {
            background: #f8fafc;
            padding: 20px;
            border-radius: 12px;
            text-align: center;
            border: 2px solid #e2e8f0;
        }
        .trust-score {
            font-size: 36px;
            font-weight: 700;
        }
        .trust-status {
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
            margin-top: 10px;
        }
        .trust-status.normal {
            background: #d1fae5;
            color: #10b981;
        }
        .trust-status.suspicious {
            background: #fef3c7;
            color: #f59e0b;
        }
        .trust-status.cheating {
            background: #fee2e2;
            color: #ef4444;
        }
        .violations-list {
            background: #f8fafc;
            border-radius: 8px;
            padding: 15px;
        }
        .violation-item {
            padding: 10px;
            border-bottom: 1px solid #e2e8f0;
            display: flex;
            justify-content: space-between;
        }
        .violation-item:last-child {
            border-bottom: none;
        }
        .final-status {
            text-align: center;
            padding: 25px;
            border-radius: 12px;
            margin-top: 30px;
        }
        .final-status.passed {
            background: #d1fae5;
            color: #10b981;
        }
        .final-status.failed {
            background: #dbeafe;
            color: #3b82f6;
        }
        .final-status.suspicious {
            background: #fef3c7;
            color: #f59e0b;
        }
        .final-status.disqualified {
            background: #fee2e2;
            color: #ef4444;
        }
        .final-status h2 {
            font-size: 24px;
        }
        .footer {
            margin-top: 40px;
            text-align: center;
            font-size: 12px;
            color: #94a3b8;
            border-top: 1px solid #e2e8f0;
            padding-top: 20px;
        }
        @media print {
            body {
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🛡️ Procter</h1>
        <p>Official Examination Report</p>
    </div>

    <div class="section">
        <div class="section-title">📋 Candidate Information</div>
        <div class="info-grid">
            <div class="info-item">
                <div class="info-label">Full Name</div>
                <div class="info-value">${candidateName}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Register Number</div>
                <div class="info-value">${registerNumber}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Email Address</div>
                <div class="info-value">${email}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Examination</div>
                <div class="info-value">${examName}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Date</div>
                <div class="info-value">${examDate}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Report Generated</div>
                <div class="info-value">${new Date().toLocaleString()}</div>
            </div>
        </div>
    </div>

    <div class="section">
        <div class="section-title">📊 Examination Performance</div>
        <div class="score-box">
            <div class="score">${examScore}</div>
            <div class="label">Overall Score</div>
            <div style="margin-top: 10px; font-size: 16px;">
                ${correctAnswers} out of ${totalQuestions} questions correct
            </div>
        </div>
    </div>

    <div class="section">
        <div class="section-title">🔒 Proctoring Analysis</div>
        <div class="trust-box">
            <div style="color: #64748b; font-size: 14px;">Risk Score</div>
            <div class="trust-score" style="color: ${parseInt(riskScore) <= 20 ? '#10b981' : parseInt(riskScore) <= 50 ? '#f59e0b' : '#ef4444'};">
                ${riskScore}
            </div>
            <div class="trust-status ${parseInt(riskScore) <= 20 ? 'normal' : parseInt(riskScore) <= 50 ? 'suspicious' : 'cheating'}">
                ${trustStatus}
            </div>
        </div>
    </div>

    <div class="section">
        <div class="section-title">⚠️ Violations Recorded (${violationCount})</div>
        ${violations.length > 0 ? `
        <div class="violations-list">
            ${violations.map(v => `
            <div class="violation-item">
                <span>${v.message}</span>
                <span style="color: #ef4444; font-weight: 600;">${v.score}</span>
            </div>
            `).join('')}
        </div>
        ` : '<p style="text-align: center; color: #10b981; padding: 20px;">✅ No violations recorded during the examination.</p>'}
    </div>

    <div class="final-status ${finalStatus.toLowerCase().includes('passed') ? 'passed' : finalStatus.toLowerCase().includes('failed') ? 'failed' : finalStatus.toLowerCase().includes('review') ? 'suspicious' : 'disqualified'}">
        <h2>${finalStatus}</h2>
    </div>

    <div class="footer">
        <p>This report is automatically generated by the AI-Based Proctoring System.</p>
        <p>© ${new Date().getFullYear()} Procter - All Rights Reserved</p>
    </div>
</body>
</html>
        `;

        // Create a new window and print
        const printWindow = window.open('', '_blank');
        printWindow.document.write(pdfContent);
        printWindow.document.close();

        // Wait for content to load then print
        printWindow.onload = function () {
            printWindow.print();
        };
    }

    // ============================================
    // Confetti Animation for Passed Status
    // ============================================

    const statusBanner = document.querySelector('.status-banner');
    if (statusBanner && statusBanner.classList.contains('passed')) {
        createConfetti();
    }

    function createConfetti() {
        const colors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#7c3aed'];
        const confettiCount = 50;

        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                left: ${Math.random() * 100}vw;
                top: -10px;
                border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
                animation: confetti-fall ${2 + Math.random() * 3}s linear forwards;
                z-index: 1000;
            `;
            document.body.appendChild(confetti);

            // Remove after animation
            setTimeout(() => confetti.remove(), 5000);
        }

        // Add keyframes if not exists
        if (!document.getElementById('confetti-styles')) {
            const style = document.createElement('style');
            style.id = 'confetti-styles';
            style.textContent = `
                @keyframes confetti-fall {
                    to {
                        transform: translateY(100vh) rotate(720deg);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
});
