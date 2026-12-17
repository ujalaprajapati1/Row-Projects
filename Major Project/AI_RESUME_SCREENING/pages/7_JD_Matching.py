import streamlit as st
import os
import json

from utils.pdf_reader import extract_text_from_pdf
from utils.extractor import extract_skills

st.title("📄 JD Matching System")

st.write("Upload Job Description PDF")

# Upload JD PDF
uploaded_jd = st.file_uploader(
    "Upload JD PDF",
    type=["pdf"]
)

# Create folder
os.makedirs("data", exist_ok=True)

if uploaded_jd:

    jd_path = os.path.join(
        "data",
        uploaded_jd.name
    )

    # Save JD
    with open(jd_path, "wb") as f:
        f.write(uploaded_jd.getbuffer())

    st.success("✅ JD Uploaded")

    # Extract text
    jd_text = extract_text_from_pdf(jd_path)

    # Extract skills
    jd_skills = extract_skills(jd_text)

    st.subheader("🛠 Extracted Skills")

    st.write(jd_skills)

    # Experience extraction
    experience = 0

    import re

    pattern = r'(\d+)\+?\s+(years|year)'

    matches = re.findall(
        pattern,
        jd_text.lower()
    )

    if matches:
        experience = int(matches[0][0])

    # Save HR Requirements
    hr_data = {
        "skills": ", ".join(jd_skills),
        "experience": experience,
        "education": "Any Graduate",
        "location": "",
        "keywords": ""
    }

    with open(
        "data/hr_requirements.json",
        "w"
    ) as f:

        json.dump(
            hr_data,
            f,
            indent=4
        )

    st.success(
        "✅ HR Requirements Auto Generated"
    )

    st.json(hr_data)