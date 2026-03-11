/**
 * AI-Based Online Examination Proctoring System
 * Admin Dashboard JavaScript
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
    // Calculate Statistics
    // ============================================

    function updateStats() {
        const rows = document.querySelectorAll('#sessionsTableBody tr[data-status]');
        let total = 0, passed = 0, suspicious = 0, disqualified = 0;

        rows.forEach(row => {
            const status = row.dataset.status;
            if (status) {
                total++;
                if (status === 'passed') passed++;
                else if (status === 'suspicious') suspicious++;
                else if (status === 'disqualified') disqualified++;
            }
        });

        document.getElementById('totalCandidates').textContent = total;
        document.getElementById('passedCount').textContent = passed;
        document.getElementById('suspiciousCount').textContent = suspicious;
        document.getElementById('disqualifiedCount').textContent = disqualified;
    }

    updateStats();

    // ============================================
    // Refresh Data
    // ============================================

    const refreshBtn = document.getElementById('refreshData');

    refreshBtn.addEventListener('click', function () {
        const icon = this.querySelector('i');
        icon.style.animation = 'spin 1s linear infinite';

        // Reload the page to get fresh data
        setTimeout(() => {
            window.location.reload();
        }, 500);
    });

    // ============================================
    // Filter Sessions
    // ============================================

    const statusFilter = document.getElementById('statusFilter');
    const searchInput = document.getElementById('searchInput');

    function filterTable() {
        const statusValue = statusFilter.value;
        const searchValue = searchInput.value.toLowerCase();

        const rows = document.querySelectorAll('#sessionsTableBody tr');

        rows.forEach(row => {
            const status = row.dataset.status || '';
            const text = row.textContent.toLowerCase();

            const statusMatch = statusValue === 'all' || status === statusValue;
            const searchMatch = !searchValue || text.includes(searchValue);

            row.style.display = (statusMatch && searchMatch) ? '' : 'none';
        });
    }

    statusFilter.addEventListener('change', filterTable);
    searchInput.addEventListener('input', filterTable);

    // ============================================
    // View Details (placeholder)
    // ============================================

    document.querySelectorAll('.btn-action.view').forEach(btn => {
        btn.addEventListener('click', function () {
            alert('Detailed view would open in a modal or new page.');
        });
    });

    // ============================================
    // Download Report (placeholder)
    // ============================================

    document.querySelectorAll('.btn-action.download').forEach(btn => {
        btn.addEventListener('click', function () {
            alert('Report download would be triggered here.');
        });
    });

    // ============================================
    // Sidebar Navigation
    // ============================================

    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');

    navItems.forEach(item => {
        item.addEventListener('click', function (e) {
            e.preventDefault();

            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');

            // In a real app, this would load different content
            // For demo, just show a message
            const section = this.querySelector('span').textContent;
            if (section !== 'Dashboard') {
                alert(`${section} section would load here.`);
            }
        });
    });

    // ============================================
    // Mobile Sidebar Toggle
    // ============================================

    // Add a mobile menu button dynamically
    const adminHeader = document.querySelector('.admin-header');
    const mobileMenuBtn = document.createElement('button');
    mobileMenuBtn.className = 'mobile-menu-btn';
    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
    mobileMenuBtn.style.cssText = `
        display: none;
        width: 40px;
        height: 40px;
        border-radius: 8px;
        background: var(--bg-tertiary);
        color: var(--text-primary);
        font-size: 1.25rem;
        cursor: pointer;
        border: none;
    `;

    // Show on mobile
    if (window.innerWidth <= 992) {
        mobileMenuBtn.style.display = 'flex';
        mobileMenuBtn.style.alignItems = 'center';
        mobileMenuBtn.style.justifyContent = 'center';
    }

    adminHeader.querySelector('.header-left').prepend(mobileMenuBtn);

    const sidebar = document.querySelector('.admin-sidebar');

    mobileMenuBtn.addEventListener('click', function () {
        sidebar.classList.toggle('open');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function (e) {
        if (window.innerWidth <= 992 &&
            !sidebar.contains(e.target) &&
            !mobileMenuBtn.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    });

    // Handle resize
    window.addEventListener('resize', function () {
        if (window.innerWidth <= 992) {
            mobileMenuBtn.style.display = 'flex';
            mobileMenuBtn.style.alignItems = 'center';
            mobileMenuBtn.style.justifyContent = 'center';
        } else {
            mobileMenuBtn.style.display = 'none';
            sidebar.classList.remove('open');
        }
    });

    // ============================================
    // Auto-refresh for Live Data
    // ============================================

    // In a real application, you would poll for new data
    // or use WebSockets for real-time updates

    setInterval(async () => {
        try {
            const response = await fetch('/api/sessions');
            const sessions = await response.json();

            // Update live sessions count or other real-time data
            const activeSessions = Object.values(sessions).filter(s => !s.submitted).length;

            if (activeSessions > 0) {
                const liveGrid = document.getElementById('liveGrid');
                liveGrid.innerHTML = `
                    <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: var(--success-color);">
                        <i class="fas fa-broadcast-tower" style="font-size: 2rem; margin-bottom: 1rem; display: block;"></i>
                        <p><strong>${activeSessions}</strong> active session(s)</p>
                    </div>
                `;
            }
        } catch (error) {
            console.log('Could not fetch live data');
        }
    }, 10000); // Check every 10 seconds

    // ============================================
    // Entrance Animations
    // ============================================

    document.querySelectorAll('.stat-card').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';

        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
});
