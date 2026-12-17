# Simple rule-based AI (No LLM API needed)
import random

def generate_answer(question, relevant_chunks):
    """Generate answer from relevant PDF chunks"""
    
    if not relevant_chunks:
        return {
            'answer': "I couldn't find relevant information in the uploaded PDFs. Please make sure you've uploaded documents containing this information.",
            'confidence': 0.0
        }
    
    # Combine relevant context
    context = " ".join(relevant_chunks)
    
    # Analyze question type
    question_lower = question.lower()
    
    # Rule-based answer generation
    answer = ""
    confidence = 0.5
    
    # Keyword matching for better answers
    if any(word in question_lower for word in ['what', 'define', 'meaning']):
        # Extract sentences containing keywords
        words = question_lower.split()
        for chunk in relevant_chunks:
            for word in words:
                if len(word) > 3 and word in chunk.lower():
                    # Find sentence around the keyword
                    sentences = chunk.split('.')
                    for sent in sentences:
                        if word in sent.lower():
                            answer = sent.strip() + "."
                            confidence = 0.8
                            break
                    if answer:
                        break
            if answer:
                break
    
    if not answer:
        # Use first relevant chunk
        answer = relevant_chunks[0][:500] + "..." if len(relevant_chunks[0]) > 500 else relevant_chunks[0]
        confidence = 0.6
    
    # Add source info
    sources_info = f"\n\n📚 Source: Found in {len(relevant_chunks)} document sections"
    
    return {
        'answer': answer + sources_info,
        'confidence': round(confidence, 2),
        'sources': len(relevant_chunks)
    }

def generate_summary(all_chunks):
    """Generate a simple summary of uploaded PDFs"""
    if not all_chunks:
        return "No content available for summarization."
    
    # Take first 2000 chars from content
    content = " ".join(all_chunks)
    
    # Simple extractive summary (first few sentences)
    sentences = content.split('.')
    summary_sentences = sentences[:5]  # First 5 sentences
    
    summary = '. '.join(summary_sentences)
    
    return summary[:500] + "..." if len(summary) > 500 else summary