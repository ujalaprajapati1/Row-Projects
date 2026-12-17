import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { collection, doc, setDoc, getDocs, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { auth, db, firebaseConfig } from "../firebase/config.js";

// Initialize Secondary Auth to create users without signing out Admin
const secondaryApp = initializeApp(firebaseConfig, "Secondary");
const secondaryAuth = getAuth(secondaryApp);

document.addEventListener('DOMContentLoaded', () => {
    
    // UI Elements
    const addStudentModal = document.getElementById('addStudentModal');
    const addNewStudentBtn = document.getElementById('addNewStudentBtn');
    const closeAddStudentModal = document.getElementById('closeAddStudentModal');
    const cancelAddStudentBtn = document.getElementById('cancelAddStudentBtn');
    const addStudentForm = document.getElementById('addStudentForm');
    const saveStudentBtn = document.getElementById('saveStudentBtn');
    
    const studentsTableBody = document.getElementById('studentsTableBody');
    const toastContainer = document.getElementById('toastContainer');

    // Load Students
    if (studentsTableBody) {
        loadStudents();
    }

    // Modal Toggles
    if (addNewStudentBtn) {
        addNewStudentBtn.addEventListener('click', () => {
            addStudentModal.classList.add('show');
        });
    }

    function closeModal() {
        addStudentModal.classList.remove('show');
        addStudentForm.reset();
    }

    if (closeAddStudentModal) closeAddStudentModal.addEventListener('click', closeModal);
    if (cancelAddStudentBtn) cancelAddStudentBtn.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal();
    });

    // Add Student Submit
    if (saveStudentBtn) {
        saveStudentBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            
            if (!addStudentForm.checkValidity()) {
                addStudentForm.reportValidity();
                return;
            }

            const name = document.getElementById('addName').value.trim();
            const phone = document.getElementById('addPhone').value.trim();
            const email = document.getElementById('addEmail').value.trim();
            const password = document.getElementById('addPassword').value;
            const shift = document.getElementById('addShift').value;
            const seatNumber = document.getElementById('addSeat').value.trim();

            saveStudentBtn.disabled = true;
            saveStudentBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

            try {
                // Create user in Firebase Auth using Secondary App
                const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
                const uid = userCredential.user.uid;
                
                // Immediately sign out secondary app just to be safe
                await signOut(secondaryAuth);

                // Generate Membership ID (MKB + Year + 4 random digits)
                const date = new Date();
                const memId = 'MKB' + date.getFullYear().toString().substr(-2) + Math.floor(1000 + Math.random() * 9000);

                // Save to Firestore
                await setDoc(doc(db, 'users', uid), {
                    uid: uid,
                    name: name,
                    email: email,
                    phone: phone,
                    role: 'student',
                    status: 'active',
                    membershipId: memId,
                    shift: shift,
                    seatNumber: seatNumber || 'Unassigned',
                    createdAt: serverTimestamp()
                });

                showToast('Success', `Student ${name} added successfully!`, 'success');
                closeModal();
                loadStudents();

            } catch (error) {
                console.error("Error adding student:", error);
                showToast('Error', error.message, 'error');
            } finally {
                saveStudentBtn.disabled = false;
                saveStudentBtn.innerHTML = 'Save Student';
            }
        });
    }

    async function loadStudents() {
        try {
            const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
            const querySnapshot = await getDocs(q);
            
            studentsTableBody.innerHTML = '';
            
            let count = 0;
            querySnapshot.forEach((docSnap) => {
                const data = docSnap.data();
                if (data.role === 'student') {
                    count++;
                    const tr = document.createElement('tr');
                    
                    let statusBadge = '';
                    if (data.status === 'active') statusBadge = '<span class="badge badge-success">Active</span>';
                    else if (data.status === 'suspended') statusBadge = '<span class="badge badge-danger">Suspended</span>';
                    else statusBadge = `<span class="badge badge-warning">${data.status}</span>`;

                    tr.innerHTML = `
                        <td><strong>${data.membershipId || '-'}</strong></td>
                        <td>${data.name}</td>
                        <td>${data.phone || '-'}</td>
                        <td>${data.shift || '-'}</td>
                        <td>${data.seatNumber || 'Unassigned'}</td>
                        <td>${statusBadge}</td>
                        <td>
                            <button class="btn btn-sm" style="background:transparent; color:var(--gold-primary); padding:5px;" title="Edit" onclick="editStudent('${data.uid}')"><i class="fa-solid fa-pen-to-square"></i></button>
                            <button class="btn btn-sm" style="background:transparent; color:#ef4444; padding:5px;" title="Suspend/Delete" onclick="deleteStudent('${data.uid}')"><i class="fa-solid fa-trash"></i></button>
                        </td>
                    `;
                    studentsTableBody.appendChild(tr);
                }
            });

            if (count === 0) {
                studentsTableBody.innerHTML = '<tr><td colspan="7" class="text-center" style="padding: 30px; color: var(--text-muted);">No students found. Add one to get started.</td></tr>';
            }

            // Update stats
            const statTotalStudents = document.getElementById('statTotalStudents');
            if (statTotalStudents) statTotalStudents.innerText = count;

        } catch (error) {
            console.error("Error loading students:", error);
            studentsTableBody.innerHTML = '<tr><td colspan="7" class="text-center" style="color: #ef4444;">Failed to load data. Check console.</td></tr>';
        }
    }

    // Global Functions for inline onclick handlers
    window.editStudent = (uid) => {
        showToast('Info', 'Edit functionality coming soon!', 'info');
    };
    window.deleteStudent = (uid) => {
        showToast('Info', 'Delete functionality coming soon!', 'info');
    };

    function showToast(title, message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = 'fa-info-circle';
        if (type === 'success') icon = 'fa-check-circle';
        if (type === 'error') icon = 'fa-exclamation-circle';

        toast.innerHTML = `
            <div class="toast-icon"><i class="fa-solid ${icon}"></i></div>
            <div class="toast-content">
                <strong style="display:block; font-size: 0.95rem;">${title}</strong>
                <span style="font-size: 0.85rem; color: var(--text-muted);">${message}</span>
            </div>
        `;

        toastContainer.appendChild(toast);

        // Auto remove after 4 seconds
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 4000);
    }
});
