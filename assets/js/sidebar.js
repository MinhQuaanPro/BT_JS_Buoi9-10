/**
 * Sidebar Toggle Module
 * Xử lý hiệu ứng mở/đóng sidebar
 */

(function() {
    'use strict';

    let sidebar = null;
    let toggleBtn = null;
    let content = null;

    /**
     * Khởi tạo sidebar
     */
    function init() {
        sidebar = document.getElementById('sidebar');
        toggleBtn = document.getElementById('sidebarCollapse');
        content = document.getElementById('content');

        if (!sidebar || !toggleBtn) {
            console.warn('⚠️ Sidebar: Elements not found');
            return;
        }

        // Add event listener
        toggleBtn.addEventListener('click', handleToggle);

        // Setup hover effect
        setupHoverEffect();

        // Setup mobile handling
        setupMobileHandling();

        // Restore state
        restoreState();

        console.log('✅ Sidebar: Initialized');
    }

    /**
     * Xử lý toggle
     */
    function handleToggle(e) {
        e.preventDefault();
        
        const isCollapsed = sidebar.classList.toggle('collapsed');
        
        if (content) {
            content.classList.toggle('expanded', isCollapsed);
        }

        updateButtonUI(isCollapsed);
        saveState(isCollapsed);

        // Trigger resize
        window.dispatchEvent(new Event('resize'));
    }

    /**
     * Cập nhật UI button
     */
    function updateButtonUI(isCollapsed) {
        const icon = toggleBtn.querySelector('i');
        const btnText = toggleBtn.querySelector('.btn-text');

        if (icon) {
            if (isCollapsed) {
                icon.classList.remove('bi-list');
                icon.classList.add('bi-x-lg');
            } else {
                icon.classList.remove('bi-x-lg');
                icon.classList.add('bi-list');
            }
        }

        if (btnText) {
            btnText.textContent = isCollapsed ? 'Close' : 'Toggle Sidebar';
        }
    }

    /**
     * Setup hover effect
     */
    function setupHoverEffect() {
        if (window.innerWidth > 768) {
            sidebar.addEventListener('mouseenter', function() {
                if (this.classList.contains('collapsed')) {
                    this.classList.add('hover-expand');
                }
            });

            sidebar.addEventListener('mouseleave', function() {
                if (this.classList.contains('collapsed')) {
                    this.classList.remove('hover-expand');
                }
            });
        }
    }

    /**
     * Setup mobile handling
     */
    function setupMobileHandling() {
        const checkMobile = () => {
            const isMobile = window.innerWidth <= 768;
            
            if (isMobile) {
                sidebar.classList.add('mobile-mode');
            } else {
                sidebar.classList.remove('mobile-mode', 'mobile-show');
            }
        };

        checkMobile();
        
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(checkMobile, 150);
        });

        // Close on outside click (mobile)
        document.addEventListener('click', function(e) {
            if (window.innerWidth <= 768 && 
                sidebar.classList.contains('mobile-show')) {
                
                const isClickInside = sidebar.contains(e.target) || 
                                    toggleBtn.contains(e.target);
                
                if (!isClickInside) {
                    sidebar.classList.remove('mobile-show');
                }
            }
        });
    }

    /**
     * Save state to localStorage
     */
    function saveState(isCollapsed) {
        try {
            localStorage.setItem('sidebarCollapsed', JSON.stringify(isCollapsed));
        } catch (err) {
            console.warn('⚠️ Sidebar: Cannot save state', err);
        }
    }

    /**
     * Restore state from localStorage
     */
    function restoreState() {
        try {
            const saved = localStorage.getItem('sidebarCollapsed');
            
            if (saved !== null) {
                const isCollapsed = JSON.parse(saved);
                
                if (isCollapsed) {
                    sidebar.classList.add('collapsed');
                    if (content) content.classList.add('expanded');
                    updateButtonUI(true);
                }
            }
        } catch (err) {
            console.warn('⚠️ Sidebar: Cannot restore state', err);
        }
    }

    // Auto-init
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();