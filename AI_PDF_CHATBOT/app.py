from flask import Flask, render_template, request, jsonify
import os
from werkzeug.utils import secure_filename
from pdf_reader import extract_text_from_pdfs, get_pdf_list
from embeddings import process_pdfs_and_create_embeddings, load_embeddings, search_relevant_chunks
from rag_system import generate_answer, generate_summary

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
app.config['UPLOAD_FOLDER'] = 'pdfs'
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB max

# Create necessary folders
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs('embeddings', exist_ok=True)
os.makedirs('chat_history', exist_ok=True)

# Global variable to store chat history
chat_history = []

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() == 'pdf'

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/upload', methods=['POST'])
def upload_pdfs():
    """Handle PDF file uploads"""
    if 'files' not in request.files:
        return jsonify({'error': 'No files uploaded'}), 400
    
    files = request.files.getlist('files')
    uploaded = []
    errors = []
    
    for file in files:
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            uploaded.append(filename)
        elif file:
            errors.append(f"{file.filename} is not a PDF")
    
    return jsonify({
        'uploaded': uploaded,
        'errors': errors,
        'message': f"Uploaded {len(uploaded)} files successfully!"
    })

@app.route('/get-pdfs', methods=['GET'])
def get_uploaded_pdfs():
    """Get list of uploaded PDFs"""
    pdfs = get_pdf_list()
    return jsonify({'pdfs': pdfs})

@app.route('/process', methods=['POST'])
def process_pdfs():
    """Process PDFs and create embeddings"""
    success, message = process_pdfs_and_create_embeddings()
    return jsonify({'success': success, 'message': message})

@app.route('/ask', methods=['POST'])
def ask_question():
    """Answer question based on PDF content"""
    data = request.get_json()
    question = data.get('question', '')
    
    if not question:
        return jsonify({'error': 'No question provided'}), 400
    
    # Load embeddings and search
    embeddings, chunks = load_embeddings()
    
    if embeddings is None:
        return jsonify({
            'answer': "Please upload and process PDFs first!",
            'confidence': 0
        })
    
    # Search relevant chunks
    relevant_chunks, scores = search_relevant_chunks(question)
    
    # Generate answer
    result = generate_answer(question, relevant_chunks)
    
    # Save to chat history
    chat_history.append({
        'question': question,
        'answer': result['answer'],
        'confidence': result['confidence']
    })
    
    # Keep only last 50 chats
    while len(chat_history) > 50:
        chat_history.pop(0)
    
    # Save to file
    import json
    with open('chat_history/history.json', 'w', encoding='utf-8') as f:
        json.dump(chat_history, f, ensure_ascii=False, indent=2)
    
    return jsonify(result)

@app.route('/summary', methods=['GET'])
def get_summary():
    """Generate summary of uploaded PDFs"""
    _, chunks = load_embeddings()
    
    if chunks:
        summary = generate_summary(chunks)
        return jsonify({'summary': summary})
    
    return jsonify({'summary': 'No PDFs processed yet!'})

@app.route('/chat-history', methods=['GET'])
def get_chat_history():
    """Get chat history"""
    return jsonify({'history': chat_history})

@app.route('/clear-history', methods=['POST'])
def clear_history():
    """Clear chat history"""
    global chat_history
    chat_history = []
    return jsonify({'message': 'Chat history cleared!'})

@app.route('/delete-pdf/<filename>', methods=['DELETE'])
def delete_pdf(filename):
    """Delete a specific PDF"""
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    if os.path.exists(filepath):
        os.remove(filepath)
        return jsonify({'message': f'Deleted {filename}'})
    return jsonify({'error': 'File not found'}), 404

if __name__ == '__main__':
    app.run(debug=True, port=5000)