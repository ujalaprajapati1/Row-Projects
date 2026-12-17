let isProcessing = false;

// Load uploaded PDFs on page load
document.addEventListener('DOMContentLoaded', () => {
    loadUploadedPDFs();
});

async function loadUploadedPDFs() {
    try {
        let response = await fetch('/get-pdfs');
        let data = await response.json();
        
        let pdfList = document.getElementById('pdfFilesList');
        pdfList.innerHTML = '';
        
        data.pdfs.forEach(pdf => {
            let li = document.createElement('li');
            li.innerHTML = `
                ${pdf}
                <button class="delete-pdf" onclick="deletePDF('${pdf}')">❌</button>
            `;
            pdfList.appendChild(li);
        });
    } catch (error) {
        console.error('Error loading PDFs:', error);
    }
}

async function uploadPDFs() {
    let files = document.getElementById('pdfUpload').files;
    
    if (files.length === 0) {
        alert('Please select PDF files first!');
        return;
    }
    
    let formData = new FormData();
    for (let file of files) {
        formData.append('files', file);
    }
    
    showTyping(true);
    
    try {
        let response = await fetch('/upload', {
            method: 'POST',
            body: formData
        });
        
        let data = await response.json();
        
        if (data.uploaded.length > 0) {
            addMessage(`✅ Uploaded: ${data.uploaded.join(', ')}`, 'bot');
            await loadUploadedPDFs();
        }
        if (data.errors.length > 0) {
            addMessage(`❌ Errors: ${data.errors.join(', ')}`, 'bot');
        }
    } catch (error) {
        addMessage('❌ Upload failed!', 'bot');
    } finally {
        showTyping(false);
        document.getElementById('pdfUpload').value = '';
    }
}

async function deletePDF(filename) {
    if (!confirm(`Delete ${filename}?`)) return;
    
    try {
        let response = await fetch(`/delete-pdf/${filename}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            addMessage(`✅ Deleted: ${filename}`, 'bot');
            await loadUploadedPDFs();
        }
    } catch (error) {
        addMessage('❌ Delete failed!', 'bot');
    }
}

async function processPDFs() {
    if (isProcessing) return;
    isProcessing = true;
    
    addMessage('🔥 Processing PDFs for AI... This may take a moment.', 'bot');
    showTyping(true);
    
    try {
        let response = await fetch('/process', {
            method: 'POST'
        });
        
        let data = await response.json();
        
        if (data.success) {
            addMessage(data.message, 'bot');
            // Enable chat
            document.getElementById('questionInput').disabled = false;
            document.getElementById('sendBtn').disabled = false;
            document.getElementById('voiceBtn').disabled = false;
            document.getElementById('status').innerHTML = '✅ AI Ready! Ask questions about your PDFs.';
            document.getElementById('status').style.color = '#10b981';
        } else {
            addMessage('❌ ' + data.message, 'bot');
        }
    } catch (error) {
        addMessage('❌ Processing failed!', 'bot');
    } finally {
        showTyping(false);
        isProcessing = false;
    }
}

async function askQuestion() {
    let questionInput = document.getElementById('questionInput');
    let question = questionInput.value.trim();
    
    if (!question) return;
    
    addMessage(question, 'user');
    questionInput.value = '';
    showTyping(true);
    
    try {
        let response = await fetch('/ask', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question: question })
        });
        
        let data = await response.json();
        
        let answerText = data.answer;
        if (data.confidence) {
            answerText += `\n\n📊 Confidence: ${Math.round(data.confidence * 100)}%`;
        }
        
        addMessage(answerText, 'bot');
    } catch (error) {
        addMessage('❌ Something went wrong. Please try again.', 'bot');
    } finally {
        showTyping(false);
    }
}

async function getSummary() {
    showTyping(true);
    
    try {
        let response = await fetch('/summary');
        let data = await response.json();
        
        addMessage(`📝 **Document Summary:**\n\n${data.summary}`, 'bot');
    } catch (error) {
        addMessage('❌ Could not generate summary.', 'bot');
    } finally {
        showTyping(false);
    }
}

async function clearChat() {
    let messages = document.getElementById('chatMessages');
    messages.innerHTML = `
        <div class="message bot">
            <div class="message-icon">🤖</div>
            <div class="message-content">
                Chat cleared! Ask me questions about your PDFs.
            </div>
        </div>
    `;
}

function addMessage(text, sender) {
    let messages = document.getElementById('chatMessages');
    let messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    let icon = sender === 'user' ? '👤' : '🤖';
    
    // Handle markdown-like formatting
    let formattedText = text.replace(/\n/g, '<br>');
    
    messageDiv.innerHTML = `
        <div class="message-icon">${icon}</div>
        <div class="message-content">
            ${formattedText}
        </div>
    `;
    
    messages.appendChild(messageDiv);
    messages.scrollTop = messages.scrollHeight;
}

function showTyping(show) {
    let indicator = document.getElementById('typingIndicator');
    if (show) {
        indicator.style.display = 'flex';
    } else {
        indicator.style.display = 'none';
    }
}

function startVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert('Voice input not supported in this browser!');
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    
    recognition.start();
    
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        document.getElementById('questionInput').value = transcript;
        askQuestion();
    };
    
    recognition.onerror = () => {
        addMessage('❌ Voice recognition failed. Please type your question.', 'bot');
    };
}

// Allow Enter key to send message
document.getElementById('questionInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        askQuestion();
    }
});