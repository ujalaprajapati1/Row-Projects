import { collection, addDoc, getDocs, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { db } from "../firebase/config.js";

document.addEventListener('DOMContentLoaded', () => {
    const feesTableBody = document.getElementById('feesTableBody');
    if (!feesTableBody) return;

    const recordFeeBtn = document.getElementById('recordFeeBtn');
    
    // Auto-load fees
    document.querySelector('[data-target="fees-section"]').addEventListener('click', loadFees);

    if (recordFeeBtn) {
        recordFeeBtn.addEventListener('click', async () => {
            const uid = prompt("Enter Student UID (or Membership ID if mapped):");
            if (!uid) return;
            const amount = prompt("Enter Amount (e.g. 1000):");
            if (!amount || isNaN(amount)) return;
            const remarks = prompt("Enter Remarks (e.g. July Fee):");

            recordFeeBtn.disabled = true;
            recordFeeBtn.innerText = "Recording...";

            try {
                await addDoc(collection(db, "fees"), {
                    uid: uid,
                    amount: Number(amount),
                    status: 'paid',
                    remarks: remarks || 'Manual Payment',
                    date: serverTimestamp()
                });
                alert('Fee record added successfully.');
                loadFees();
            } catch (err) {
                console.error(err);
                alert('Failed to record fee.');
            } finally {
                recordFeeBtn.disabled = false;
                recordFeeBtn.innerText = "Record Fee Payment";
            }
        });
    }

    async function loadFees() {
        try {
            const q = query(collection(db, "fees"), orderBy("date", "desc"));
            const querySnapshot = await getDocs(q);
            
            feesTableBody.innerHTML = '';
            
            let count = 0;
            querySnapshot.forEach((docSnap) => {
                count++;
                const data = docSnap.data();
                
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${data.uid}</td>
                    <td>₹${data.amount}</td>
                    <td><span class="badge badge-success">Paid</span></td>
                    <td>${data.remarks}</td>
                    <td>${data.date ? new Date(data.date.seconds * 1000).toLocaleDateString() : 'Just now'}</td>
                `;
                feesTableBody.appendChild(tr);
            });

            if (count === 0) {
                feesTableBody.innerHTML = '<tr><td colspan="5" class="text-center">No fee records found.</td></tr>';
            }
        } catch (error) {
            console.error("Error loading fees:", error);
        }
    }
});
