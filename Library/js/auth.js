import { signInWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { auth, db } from "./firebase/config.js";

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const togglePassword = document.getElementById('togglePassword');
    const loginBtn = document.getElementById('loginBtn');
    const loginLoader = document.getElementById('loginLoader');
    const authError = document.getElementById('authError');
    const forgotPasswordBtn = document.getElementById('forgotPasswordBtn');

    // Toggle Password Visibility
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }

    // Handle Login Form Submission
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = emailInput.value.trim();
            const password = passwordInput.value;

            if (!email || !password) {
                showError('Please enter both email and password.');
                return;
            }

            setLoading(true);

            try {
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;

                // Fetch user role from Firestore
                const userDocRef = doc(db, 'users', user.uid);
                const userDoc = await getDoc(userDocRef);

                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    
                    // Check if account is disabled/suspended
                    if (userData.status === 'suspended' || userData.status === 'disabled') {
                        await auth.signOut();
                        showError('Your account has been suspended. Please contact the administrator.');
                        setLoading(false);
                        return;
                    }

                    // Redirect based on role
                    if (userData.role === 'admin' || userData.role === 'super_admin') {
                        window.location.href = 'admin.html';
                    } else if (userData.role === 'student') {
                        window.location.href = 'student.html';
                    } else {
                        showError('Invalid user role configuration.');
                        await auth.signOut();
                    }
                } else {
                    showError('User profile not found in database. Contact admin.');
                    await auth.signOut();
                }

            } catch (error) {
                console.error("Login Error:", error);
                let errorMessage = 'Authentication failed. Please try again.';
                
                if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                    errorMessage = 'Invalid email or password.';
                } else if (error.code === 'auth/too-many-requests') {
                    errorMessage = 'Too many failed attempts. Try again later.';
                } else if (error.code === 'auth/network-request-failed') {
                    errorMessage = 'Network error. Please check your internet connection.';
                }

                showError(errorMessage);
            } finally {
                setLoading(false);
            }
        });
    }

    // Handle Forgot Password
    if (forgotPasswordBtn) {
        forgotPasswordBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            const email = emailInput.value.trim();
            
            if (!email) {
                showError('Please enter your email address first to reset password.');
                emailInput.focus();
                return;
            }

            try {
                await sendPasswordResetEmail(auth, email);
                authError.style.display = 'flex';
                authError.style.backgroundColor = 'rgba(40, 167, 69, 0.1)';
                authError.style.borderColor = 'rgba(40, 167, 69, 0.3)';
                authError.style.color = '#28a745';
                authError.innerHTML = '<i class="fa-solid fa-check-circle"></i> Password reset email sent. Check your inbox.';
            } catch (error) {
                console.error("Reset Error:", error);
                showError('Failed to send reset email. Make sure the email is registered.');
            }
        });
    }

    // Check Auth State on Load to auto-redirect if already logged in
    onAuthStateChanged(auth, async (user) => {
        if (user && window.location.pathname.includes('login.html')) {
            // User is already logged in, check role and redirect
            setLoading(true);
            try {
                const userDocRef = doc(db, 'users', user.uid);
                const userDoc = await getDoc(userDocRef);
                
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    if (userData.status === 'active') {
                        if (userData.role === 'admin' || userData.role === 'super_admin') {
                            window.location.href = 'admin.html';
                        } else if (userData.role === 'student') {
                            window.location.href = 'student.html';
                        }
                    } else {
                        // Susupended, log them out
                        await auth.signOut();
                        setLoading(false);
                    }
                } else {
                    await auth.signOut();
                    setLoading(false);
                }
            } catch(e) {
                console.error("Auto-login error", e);
                setLoading(false);
            }
        }
    });

    // Helper Functions
    function showError(message) {
        if (authError) {
            authError.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> ${message}`;
            authError.style.display = 'flex';
            authError.style.backgroundColor = 'rgba(220, 53, 69, 0.1)';
            authError.style.borderColor = 'rgba(220, 53, 69, 0.3)';
            authError.style.color = '#ff6b6b';
        }
    }

    function setLoading(isLoading) {
        if (isLoading) {
            loginBtn.style.display = 'none';
            loginLoader.style.display = 'flex';
            emailInput.disabled = true;
            passwordInput.disabled = true;
        } else {
            loginBtn.style.display = 'flex';
            loginLoader.style.display = 'none';
            emailInput.disabled = false;
            passwordInput.disabled = false;
        }
    }
});
