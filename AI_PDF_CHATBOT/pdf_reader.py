from pypdf import PdfReader
import os

PDF_FOLDER = "pdfs"

def extract_text_from_pdfs():
    """Extract text from all PDFs in the pdfs folder"""
    all_text = ""
    
    # Create folder if not exists
    os.makedirs(PDF_FOLDER, exist_ok=True)
    
    for filename in os.listdir(PDF_FOLDER):
        if filename.endswith(".pdf"):
            filepath = os.path.join(PDF_FOLDER, filename)
            try:
                pdf = PdfReader(filepath)
                for page in pdf.pages:
                    text = page.extract_text()
                    if text:
                        all_text += text + "\n"
                print(f"✅ Extracted text from: {filename}")
            except Exception as e:
                print(f"❌ Error reading {filename}: {e}")
    
    return all_text

def get_pdf_list():
    """Return list of uploaded PDFs"""
    os.makedirs(PDF_FOLDER, exist_ok=True)
    return [f for f in os.listdir(PDF_FOLDER) if f.endswith(".pdf")]