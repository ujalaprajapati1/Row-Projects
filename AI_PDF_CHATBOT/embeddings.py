from sentence_transformers import SentenceTransformer
import pickle
import os
import numpy as np
from pdf_reader import extract_text_from_pdfs

# Load embedding model
MODEL_NAME = 'all-MiniLM-L6-v2'
EMBEDDINGS_FILE = 'embeddings/vectors.pkl'

os.makedirs('embeddings', exist_ok=True)

# Load model once
model = SentenceTransformer(MODEL_NAME)

def create_chunks(text, chunk_size=500, chunk_overlap=50):
    """Break text into smaller overlapping chunks"""
    if not text:
        return []
    
    words = text.split()
    chunks = []
    
    for i in range(0, len(words), chunk_size - chunk_overlap):
        chunk = ' '.join(words[i:i + chunk_size])
        if chunk:
            chunks.append(chunk)
    
    return chunks

def generate_embeddings(chunks):
    """Convert text chunks to vector embeddings"""
    if not chunks:
        return None
    
    # Fix: Ensure chunks are strings and convert properly
    chunks = [str(chunk) for chunk in chunks]
    
    try:
        # Method 1: Simple encode
        embeddings = model.encode(chunks, show_progress_bar=False)
        return embeddings
    except Exception as e:
        print(f"Error in encode: {e}")
        # Method 2: Encode one by one
        embeddings = []
        for chunk in chunks:
            emb = model.encode([chunk], show_progress_bar=False)[0]
            embeddings.append(emb)
        return np.array(embeddings)

def save_embeddings(embeddings, chunks):
    """Save embeddings and chunks to file"""
    if embeddings is None or chunks is None:
        return False
    
    data = {
        'embeddings': embeddings,
        'chunks': chunks
    }
    with open(EMBEDDINGS_FILE, 'wb') as f:
        pickle.dump(data, f)
    return True

def load_embeddings():
    """Load saved embeddings"""
    if os.path.exists(EMBEDDINGS_FILE):
        with open(EMBEDDINGS_FILE, 'rb') as f:
            data = pickle.load(f)
        return data['embeddings'], data['chunks']
    return None, None

def process_pdfs_and_create_embeddings():
    """Main function - extract, chunk, embed all PDFs"""
    
    try:
        # Step 1: Extract text
        print("📄 Extracting text from PDFs...")
        all_text = extract_text_from_pdfs()
        
        if not all_text or len(all_text.strip()) < 10:
            return False, "No PDFs found or PDFs are empty! Please upload valid PDF files."
        
        # Step 2: Create chunks
        print("✂️ Creating text chunks...")
        chunks = create_chunks(all_text)
        
        if not chunks:
            return False, "Could not create chunks from PDFs."
        
        print(f"✅ Created {len(chunks)} chunks")
        
        # Step 3: Generate embeddings
        print("🧠 Generating embeddings...")
        embeddings = generate_embeddings(chunks)
        
        if embeddings is None:
            return False, "Failed to generate embeddings."
        
        # Step 4: Save
        save_embeddings(embeddings, chunks)
        
        return True, f"✅ Success! Processed {len(chunks)} chunks. Ready for questions!"
        
    except Exception as e:
        return False, f"❌ Error: {str(e)}"

def search_relevant_chunks(question, top_k=3):
    """Search for most relevant chunks based on question"""
    embeddings, chunks = load_embeddings()
    
    if embeddings is None or chunks is None:
        return None, None
    
    try:
        # Generate question embedding
        question_embedding = model.encode([str(question)], show_progress_bar=False)[0]
        
        # Calculate cosine similarity
        from numpy.linalg import norm
        similarities = np.dot(embeddings, question_embedding) / (norm(embeddings, axis=1) * norm(question_embedding) + 1e-8)
        
        # Get top k indices
        top_indices = similarities.argsort()[-top_k:][::-1]
        
        # Return top chunks and their similarity scores
        relevant_chunks = [chunks[i] for i in top_indices]
        scores = [float(similarities[i]) for i in top_indices]
        
        return relevant_chunks, scores
    except Exception as e:
        print(f"Search error: {e}")
        return None, None