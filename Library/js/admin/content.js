import { collection, addDoc, getDocs, doc, setDoc, getDoc, query, orderBy, serverTimestamp, deleteDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { db } from "../firebase/config.js";

document.addEventListener('DOMContentLoaded', () => {
    
    // Check if we are on the admin page
    if (!document.getElementById('settingsForm')) return;

    // ----- SETTINGS -----
    const settingsForm = document.getElementById('settingsForm');
    
    // Load Settings
    document.querySelector('[data-target="settings-section"]').addEventListener('click', loadSettings);
    
    async function loadSettings() {
        try {
            const settingsDoc = await getDoc(doc(db, "settings", "general"));
            if (settingsDoc.exists()) {
                const data = settingsDoc.data();
                document.getElementById('setLibraryName').value = data.libraryName || '';
                document.getElementById('setPhone').value = data.phone || '';
                document.getElementById('setTimings').value = data.timings || '';
            }
        } catch (err) {
            console.error("Error loading settings", err);
        }
    }

    if (settingsForm) {
        settingsForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('saveSettingsBtn');
            btn.disabled = true;
            btn.innerText = "Saving...";

            try {
                await setDoc(doc(db, "settings", "general"), {
                    libraryName: document.getElementById('setLibraryName').value,
                    phone: document.getElementById('setPhone').value,
                    timings: document.getElementById('setTimings').value,
                    updatedAt: serverTimestamp()
                }, { merge: true });
                showGlobalToast("Success", "Library settings updated.", "success");
            } catch (err) {
                showGlobalToast("Error", err.message, "error");
            } finally {
                btn.disabled = false;
                btn.innerText = "Save Settings";
            }
        });
    }

    // ----- NOTICES -----
    const addNoticeBtn = document.getElementById('addNoticeBtn');
    const noticesTableBody = document.getElementById('noticesTableBody');
    document.querySelector('[data-target="notices-section"]').addEventListener('click', loadNotices);

    if (addNoticeBtn) {
        addNoticeBtn.addEventListener('click', async () => {
            const title = prompt("Enter Notice Title:");
            if (!title) return;
            const message = prompt("Enter Notice Content:");
            if (!message) return;

            addNoticeBtn.disabled = true;
            try {
                await addDoc(collection(db, "notices"), {
                    title: title,
                    message: message,
                    date: serverTimestamp()
                });
                showGlobalToast("Success", "Notice added successfully.", "success");
                loadNotices();
            } catch (err) {
                showGlobalToast("Error", "Failed to add notice.", "error");
            } finally {
                addNoticeBtn.disabled = false;
            }
        });
    }

    async function loadNotices() {
        if (!noticesTableBody) return;
        try {
            const q = query(collection(db, "notices"), orderBy("date", "desc"));
            const snapshot = await getDocs(q);
            noticesTableBody.innerHTML = '';
            
            let count = 0;
            snapshot.forEach(docSnap => {
                count++;
                const data = docSnap.data();
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>${data.title}</strong></td>
                    <td>${data.message.substring(0, 50)}...</td>
                    <td>${data.date ? new Date(data.date.seconds * 1000).toLocaleDateString() : 'Just now'}</td>
                    <td>
                        <button class="btn btn-sm" style="color: #ef4444; background:transparent;" onclick="deleteNotice('${docSnap.id}')"><i class="fa-solid fa-trash"></i></button>
                    </td>
                `;
                noticesTableBody.appendChild(tr);
            });

            if (count === 0) {
                noticesTableBody.innerHTML = '<tr><td colspan="4" class="text-center">No notices published yet.</td></tr>';
            }
        } catch (err) {
            console.error(err);
        }
    }

    window.deleteNotice = async (id) => {
        if (!confirm("Delete this notice?")) return;
        try {
            await deleteDoc(doc(db, "notices", id));
            showGlobalToast("Success", "Notice deleted.", "success");
            loadNotices();
        } catch (err) {
            showGlobalToast("Error", "Failed to delete notice.", "error");
        }
    };

    function showGlobalToast(title, message, type) {
        const toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) return;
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
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
});
