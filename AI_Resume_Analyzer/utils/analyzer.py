import re

def analyze_resume(text):
    # Initialize scores and findings
    scores = {
        "contact": 0,
        "experience": 0,
        "education": 0,
        "skills": 0,
        "format": 0
    }
    
    max_scores = {
        "contact": 10,
        "experience": 30,
        "education": 20,
        "skills": 20,
        "format": 20
    }
    
    findings = {
        "contact": [],
        "experience": [],
        "education": [],
        "skills": [],
        "format": []
    }
    
    suggestions = {
        "high_priority": [],
        "medium_priority": [],
        "additional": []
    }
    
    # ==================== CONTACT INFORMATION ====================
    contact_items = []
    
    # Email check
    if re.search(r"\S+@\S+", text):
        contact_items.append("Email address found")
        scores["contact"] += 2
    else:
        findings["contact"].append("Email address not found")
        suggestions["high_priority"].append("Add a professional email address")
    
    # Phone check
    if re.search(r"\d{10}", text) or re.search(r"\d{3}[-.]?\d{3}[-.]?\d{4}", text):
        contact_items.append("Phone number found")
        scores["contact"] += 2
    else:
        findings["contact"].append("Phone number not found")
        suggestions["medium_priority"].append("Add phone number with country code")
    
    # LinkedIn check
    if re.search(r"linkedin\.com/in/", text):
        contact_items.append("LinkedIn profile found")
        scores["contact"] += 2
    else:
        findings["contact"].append("LinkedIn profile not found")
        suggestions["medium_priority"].append("Add LinkedIn profile URL")
    
    # Location check
    if re.search(r"\b\w+,\s*\w{2}\b|\b\w+\s*,\s*\w+\s*,\s*\w{2}\b", text):
        contact_items.append("Location information found")
        scores["contact"] += 2
    else:
        findings["contact"].append("Location not specified")
    
    # Name check (usually at top, first few words)
    if len(text.split()) > 0:
        contact_items.append("Name identified at the top of resume")
        scores["contact"] += 2
    
    scores["contact"] = min(scores["contact"], max_scores["contact"])
    
    # ==================== WORK EXPERIENCE ====================
    exp_items = []
    
    # Experience section exists
    if re.search(r"experience|work history|employment", text):
        exp_items.append("Work experience section found")
        scores["experience"] += 5
    else:
        findings["experience"].append("No work experience section found")
        suggestions["high_priority"].append("Add a Work Experience section")
    
    # Job titles
    job_title_pattern = r"\b(?:developer|engineer|analyst|manager|lead|consultant|architect|specialist|associate)\b"
    if re.search(job_title_pattern, text, re.IGNORECASE):
        exp_items.append("Job titles identified")
        scores["experience"] += 5
    else:
        findings["experience"].append("No clear job titles found")
        suggestions["medium_priority"].append("Add professional job titles for each role")
    
    # Company names (common patterns)
    company_pattern = r"\b(?:inc|llc|ltd|corp|technologies|solutions|systems)\b"
    if re.search(company_pattern, text, re.IGNORECASE):
        exp_items.append("Company names identified")
        scores["experience"] += 5
    else:
        findings["experience"].append("Company names not clearly identified")
    
    # Employment dates (MM/YYYY pattern)
    date_pattern = r"\d{1,2}[/-]\d{4}"
    if re.search(date_pattern, text):
        exp_items.append("Employment dates found")
        scores["experience"] += 5
    else:
        findings["experience"].append("Employment dates not found or not in standard format. Include dates for each position (MM/YYYY - MM/YYYY)")
        suggestions["additional"].append("Work Experience - Employment dates: Add dates for each position (MM/YYYY - MM/YYYY)")
    
    # Accomplishments (action verbs)
    action_verbs = ["developed", "built", "created", "designed", "implemented", "managed", 
                    "led", "improved", "increased", "reduced", "achieved", "delivered"]
    verb_count = sum(1 for v in action_verbs if v in text)
    if verb_count >= 3:
        exp_items.append("Accomplishment statements found")
        scores["experience"] += 5
    else:
        findings["experience"].append("Limited accomplishment statements. Use action verbs")
    
    # Quantifiable metrics
    metric_pattern = r"\d+%|\$\d+|\d+\s*(?:million|thousand|k)\b"
    if re.search(metric_pattern, text):
        exp_items.append("Quantifiable metrics found")
        scores["experience"] += 5
    else:
        findings["experience"].append("No quantifiable metrics found. Add numbers to showcase achievements")
    
    scores["experience"] = min(scores["experience"], max_scores["experience"])
    
    # ==================== EDUCATION ====================
    edu_items = []
    
    if re.search(r"education|university|college|bachelor|master|b\.?tech|m\.?tech|b\.?sc|m\.?sc", text, re.IGNORECASE):
        edu_items.append("Education section found")
        scores["education"] += 4
    else:
        findings["education"].append("No education section found")
        suggestions["high_priority"].append("Add Education section")
    
    # Degree
    degree_pattern = r"\b(?:bachelor|master|b\.?tech|m\.?tech|b\.?sc|m\.?sc|ph\.?d|diploma)\b"
    if re.search(degree_pattern, text, re.IGNORECASE):
        edu_items.append("Degree information found")
        scores["education"] += 4
    else:
        findings["education"].append("Degree information missing")
    
    # Field of study
    field_pattern = r"\b(?:computer science|engineering|business|marketing|finance|data science|it|information technology)\b"
    if re.search(field_pattern, text, re.IGNORECASE):
        edu_items.append("Field of study found")
        scores["education"] += 4
    else:
        findings["education"].append("Field of study not specified")
    
    # Graduation year
    year_pattern = r"20\d{2}"
    if re.search(year_pattern, text):
        edu_items.append("Graduation year found")
        scores["education"] += 4
    else:
        findings["education"].append("Graduation year missing")
    
    # Institution name
    institution_pattern = r"\b(?:university|college|institute|school)\b"
    if re.search(institution_pattern, text, re.IGNORECASE):
        edu_items.append("Institution name found")
        scores["education"] += 4
    else:
        findings["education"].append("Institution name not found")
    
    scores["education"] = min(scores["education"], max_scores["education"])
    
    # ==================== SKILLS ====================
    skill_items = []
    
    if re.search(r"skills|technical skills|core competencies", text, re.IGNORECASE):
        skill_items.append("Skills section found")
        scores["skills"] += 4
    else:
        findings["skills"].append("No dedicated Skills section found")
        suggestions["high_priority"].append("Add a Skills section with relevant keywords")
    
    # Technical skills
    tech_skills = ["python", "java", "javascript", "sql", "html", "css", "react", "node", 
                   "aws", "azure", "docker", "git", "pandas", "numpy", "tensorflow"]
    found_tech = [s for s in tech_skills if s in text.lower()]
    if found_tech:
        skill_items.append(f"Technical skills found ({', '.join(found_tech[:3])})")
        scores["skills"] += 4
    else:
        findings["skills"].append("Limited technical skills found")
    
    # Soft skills
    soft_skills = ["communication", "leadership", "teamwork", "problem solving", "analytical", 
                   "project management", "critical thinking", "creative"]
    found_soft = [s for s in soft_skills if s in text.lower()]
    if found_soft:
        skill_items.append(f"Soft skills found ({found_soft[0]})")
        scores["skills"] += 4
    else:
        findings["skills"].append("Soft skills not emphasized")
    
    # Languages
    languages = ["english", "hindi", "spanish", "french", "german", "mandarin"]
    found_lang = [l for l in languages if l in text.lower()]
    if found_lang:
        skill_items.append(f"Languages found ({found_lang[0]})")
        scores["skills"] += 4
    else:
        findings["skills"].append("Languages section missing or incomplete")
    
    # Certifications
    cert_pattern = r"\b(?:certification|certified|certificate|scrum|pmp|aws certified)\b"
    if re.search(cert_pattern, text, re.IGNORECASE):
        skill_items.append("Certifications found")
        scores["skills"] += 4
    else:
        findings["skills"].append("No certifications mentioned")
    
    scores["skills"] = min(scores["skills"], max_scores["skills"])
    
    # ==================== FORMAT & READABILITY ====================
    format_items = []
    
    word_count = len(text.split())
    if 300 <= word_count <= 700:
        format_items.append("Resume length appears appropriate")
        scores["format"] += 4
    elif word_count < 200:
        format_items.append("Resume is too short. Add more content")
        suggestions["medium_priority"].append("Expand resume content to 300-700 words")
    elif word_count > 900:
        format_items.append("Resume is too long. Consider condensing")
        suggestions["medium_priority"].append("Shorten resume to 1-2 pages")
    
    # Bullet points
    bullet_count = text.count("\n-") + text.count("\n•") + text.count(". ")
    if bullet_count > 10:
        format_items.append("Bullet points found for easy readability")
        scores["format"] += 4
    else:
        findings["format"].append("Limited use of bullet points")
        suggestions["medium_priority"].append("Use bullet points to highlight achievements")
    
    # Section count
    sections = ["education", "experience", "skills", "projects", "certifications"]
    section_count = sum(1 for s in sections if s in text.lower())
    format_items.append(f"{section_count} distinct sections identified")
    scores["format"] += min(section_count, 4)
    
    # Consistent formatting (date formats)
    date_formats = re.findall(r"\d{1,2}[/-]\d{4}|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{4}", text.lower())
    if len(date_formats) > 1:
        format_items.append("Date formats appear consistent")
        scores["format"] += 4
    else:
        findings["format"].append("Date formats may be inconsistent")
    
    # Spacing check (dense text)
    if word_count > 500 and bullet_count < 15:
        findings["format"].append("Potential dense text blocks detected. Use spacing to separate information.")
        suggestions["additional"].append("Format & Readability - Spacing and layout: Use spacing to separate information")
    else:
        format_items.append("Good spacing and layout")
        scores["format"] += 4
    
    scores["format"] = min(scores["format"], max_scores["format"])
    
    # ==================== SUMMARY & PRIORITIES ====================
    total_score = sum(scores.values())
    
    # High Priority Issues (Critical)
    if scores["contact"] < 6:
        suggestions["high_priority"].append("Complete contact information (email, phone, LinkedIn)")
    if scores["experience"] < 15:
        suggestions["high_priority"].append("Improve work experience section with dates and accomplishments")
    if scores["education"] < 10:
        suggestions["high_priority"].append("Complete education details (degree, field, year, institution)")
    
    # Medium Priority
    if scores["skills"] < 10:
        suggestions["medium_priority"].append("Add more relevant skills (technical + soft skills)")
    if scores["format"] < 10:
        suggestions["medium_priority"].append("Improve resume formatting and readability")
    
    # If no high priority issues
    if not suggestions["high_priority"]:
        suggestions["high_priority"].append("No critical issues found. Your resume is well-structured for ATS!")
    
    if not suggestions["medium_priority"]:
        suggestions["medium_priority"].append("No medium priority improvements needed. Great job!")
    
    # Additional suggestions from findings
    for category, items in findings.items():
        for item in items:
            if "dates" in item.lower() or "spacing" in item.lower():
                if item not in suggestions["additional"]:
                    suggestions["additional"].append(item)
    
    # ==================== FINAL SCORE ====================
    total_score = min(total_score, 100)
    
    # Overall rating
    if total_score >= 80:
        overall = "Excellent! Your resume is very ATS-friendly 🎉"
    elif total_score >= 60:
        overall = "Good! Some improvements will help you stand out 📈"
    elif total_score >= 40:
        overall = "Needs work. Follow the suggestions below ⚠️"
    else:
        overall = "Major changes needed. Start with high priority items 🔴"
    
    return {
        "total_score": total_score,
        "overall": overall,
        "scores": scores,
        "max_scores": max_scores,
        "findings": {
            "contact": contact_items,
            "experience": exp_items,
            "education": edu_items,
            "skills": skill_items,
            "format": format_items
        },
        "warnings": findings,
        "suggestions": suggestions,
        "word_count": word_count,
        "bullet_count": bullet_count,
        "section_count": section_count
    }