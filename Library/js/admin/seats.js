import { collection, doc, setDoc, getDocs, updateDoc, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { db } from "../firebase/config.js";

document.addEventListener('DOMContentLoaded', () => {
    // Only execute if we are on the admin page (check for element)
    const seatsTableBody = document.getElementById('seatsTableBody');
    if (!seatsTableBody) return; // If seat table doesn't exist, exit.

    const generateSeatsBtn = document.getElementById('generateSeatsBtn');
    
    // Auto-load seats when section is activated (or initially)
    document.querySelector('[data-target="seats-section"]').addEventListener('click', loadSeats);
    
    if (generateSeatsBtn) {
        generateSeatsBtn.addEventListener('click', async () => {
            const numSeats = prompt("Enter total number of seats to generate (e.g., 50):");
            if (!numSeats || isNaN(numSeats)) return;
            
            generateSeatsBtn.disabled = true;
            generateSeatsBtn.innerText = "Generating...";
            
            try {
                for (let i = 1; i <= parseInt(numSeats); i++) {
                    const seatId = `A-${i.toString().padStart(2, '0')}`;
                    await setDoc(doc(db, "seats", seatId), {
                        seatId: seatId,
                        status: 'available', // available, reserved, occupied
                        shift: 'Any', // Can be specific later
                        assignedTo: null,
                        updatedAt: serverTimestamp()
                    });
                }
                showGlobalToast('Success', `${numSeats} seats generated successfully.`, 'success');
                loadSeats();
            } catch (err) {
                console.error("Error generating seats", err);
                showGlobalToast('Error', err.message, 'error');
            } finally {
                generateSeatsBtn.disabled = false;
                generateSeatsBtn.innerText = "Generate Seats Layout";
            }
        });
    }

    async function loadSeats() {
        try {
            const q = query(collection(db, "seats"), orderBy("seatId", "asc"));
            const querySnapshot = await getDocs(q);
            
            seatsTableBody.innerHTML = '';
            
            let count = 0;
            let available = 0;

            querySnapshot.forEach((docSnap) => {
                count++;
                const data = docSnap.data();
                
                if (data.status === 'available') available++;

                let statusBadge = '';
                if (data.status === 'available') statusBadge = '<span class="badge badge-success">Available</span>';
                else if (data.status === 'occupied') statusBadge = '<span class="badge badge-danger">Occupied</span>';
                else if (data.status === 'reserved') statusBadge = '<span class="badge badge-warning">Reserved</span>';

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>${data.seatId}</strong></td>
                    <td>${data.shift}</td>
                    <td>${statusBadge}</td>
                    <td>${data.assignedTo ? 'Student ID: ' + data.assignedTo : '-'}</td>
                    <td>
                        <button class="btn btn-sm" onclick="changeSeatStatus('${data.seatId}')" style="font-size:0.8rem;">Change Status</button>
                    </td>
                `;
                seatsTableBody.appendChild(tr);
            });

            if (count === 0) {
                seatsTableBody.innerHTML = '<tr><td colspan="5" class="text-center">No seats generated yet. Click "Generate Seats Layout".</td></tr>';
            }

            // Update stats
            const statAvailableSeats = document.getElementById('statAvailableSeats');
            if (statAvailableSeats) statAvailableSeats.innerText = available;

        } catch (error) {
            console.error("Error loading seats:", error);
        }
    }

    window.changeSeatStatus = async (seatId) => {
        const newStatus = prompt(`Change status for ${seatId} (Enter: available, occupied, reserved):`);
        if (!newStatus) return;
        
        const statusLower = newStatus.toLowerCase();
        if (!['available', 'occupied', 'reserved'].includes(statusLower)) {
            alert('Invalid status. Must be available, occupied, or reserved.');
            return;
        }

        try {
            await updateDoc(doc(db, "seats", seatId), {
                status: statusLower,
                updatedAt: serverTimestamp()
            });
            showGlobalToast('Updated', `Seat ${seatId} status changed to ${statusLower}.`, 'success');
            loadSeats();
        } catch (error) {
            console.error("Error updating seat", error);
            alert("Failed to update seat.");
        }
    };

    function showGlobalToast(title, message, type) {
        // Reuse toast logic from students.js if possible, or duplicate safely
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
