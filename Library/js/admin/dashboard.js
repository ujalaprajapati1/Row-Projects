import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { auth, db } from "../firebase/config.js";

document.addEventListener('DOMContentLoaded', () => {
    
    // Auth Check
    const authCheckLoader = document.getElementById('authCheckLoader');
    const adminNameDisplay = document.getElementById('adminNameDisplay');
    const adminAvatar = document.getElementById('adminAvatar');
    const manageAdminsNav = document.getElementById('manageAdminsNav');
    
    let currentAdmin = null;

    onAuthStateChanged(auth, async (user) => {
        if (user) {
            try {
                const userDocRef = doc(db, 'users', user.uid);
                const userDoc = await getDoc(userDocRef);
                
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    
                    if (userData.status !== 'active') {
                        throw new Error('Account suspended.');
                    }
                    
                    if (userData.role === 'admin' || userData.role === 'super_admin') {
                        // Access Granted
                        currentAdmin = userData;
                        adminNameDisplay.innerText = userData.name;
                        adminAvatar.innerText = userData.name.charAt(0).toUpperCase();
                        
                        if (userData.role === 'super_admin') {
                            manageAdminsNav.style.display = 'flex';
                        }
                        
                        authCheckLoader.style.display = 'none';
                        initDashboard();
                    } else {
                        // Not an admin
                        window.location.href = 'student.html';
                    }
                } else {
                    throw new Error('User data not found');
                }
            } catch (error) {
                console.error("Auth check failed:", error);
                await signOut(auth);
                window.location.href = 'login.html';
            }
        } else {
            // Not logged in
            window.location.href = 'login.html';
        }
    });

    // Logout Logic
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            await signOut(auth);
            window.location.href = 'login.html';
        });
    }

    // UI Logic (Sidebar, Theme, Profile Dropdown, Tabs)
    function initDashboard() {
        // Sidebar Toggle
        const sidebar = document.getElementById('sidebar');
        const toggleSidebarBtn = document.getElementById('toggleSidebarBtn');
        const closeSidebarBtn = document.getElementById('closeSidebarBtn');

        if (toggleSidebarBtn) {
            toggleSidebarBtn.addEventListener('click', () => {
                sidebar.classList.toggle('open');
            });
        }
        if (closeSidebarBtn) {
            closeSidebarBtn.addEventListener('click', () => {
                sidebar.classList.remove('open');
            });
        }

        // Theme Toggle (Dark/Light Mode)
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                document.body.classList.toggle('dark-mode');
                const isDark = document.body.classList.contains('dark-mode');
                themeToggle.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
                localStorage.setItem('mkb_theme', isDark ? 'dark' : 'light');
            });

            // Load saved theme
            const savedTheme = localStorage.getItem('mkb_theme');
            if (savedTheme === 'light') {
                document.body.classList.remove('dark-mode');
                themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
            }
        }

        // Profile Dropdown
        const profileTrigger = document.getElementById('profileTrigger');
        const profileDropdown = document.getElementById('profileDropdown');
        if (profileTrigger && profileDropdown) {
            profileTrigger.addEventListener('click', (e) => {
                e.stopPropagation();
                profileDropdown.classList.toggle('show');
            });
            document.addEventListener('click', () => {
                profileDropdown.classList.remove('show');
            });
        }

        // Section Tabs Navigation
        const navItems = document.querySelectorAll('.nav-item');
        const sections = document.querySelectorAll('.dashboard-section');

        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = item.getAttribute('data-target');
                
                if (!targetId) return;

                // Update active nav
                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');

                // Update active section
                sections.forEach(section => {
                    if (section.id === targetId) {
                        section.classList.add('active');
                    } else {
                        section.classList.remove('active');
                    }
                });

                // Close sidebar on mobile after clicking
                if (window.innerWidth <= 768) {
                    sidebar.classList.remove('open');
                }
            });
        });

        // Initialize Charts (Mock data for now)
        initCharts();
    }

    function initCharts() {
        const shiftCtx = document.getElementById('shiftChart');
        if (shiftCtx) {
            new Chart(shiftCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Morning', 'Evening', 'Full Day'],
                    datasets: [{
                        data: [45, 30, 25],
                        backgroundColor: ['#3b82f6', '#f59e0b', '#10b981'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'bottom' }
                    }
                }
            });
        }
    }
});
