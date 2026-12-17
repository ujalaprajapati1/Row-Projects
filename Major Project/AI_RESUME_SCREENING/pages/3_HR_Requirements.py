import streamlit as st
import json
import os

st.title("🧑‍💼 HR Requirements")

st.write("Enter candidate requirements")

# Skills input
skills = st.text_input(
    "Required Skills (comma separated)",
    placeholder="Python, Machine Learning, SQL, Java"
)

# Experience
experience = st.number_input(
    "Minimum Experience (Years)",
    min_value=0,
    max_value=20,
    value=1
)

# Education
education = st.selectbox(
    "Minimum Education",
    [
        "BCA",
        "B.Tech",
        "MCA",
        "B.Sc",
        "M.Tech",
        "Any Graduate"
    ]
)

# Location
location = st.text_input(
    "Preferred Location",
    placeholder="Delhi, Mumbai, Remote"
)

# Additional keywords
keywords = st.text_area(
    "Additional Keywords",
    placeholder="Teamwork, Leadership, NLP, AWS"
)

# Save Button
if st.button("💾 Save Requirements"):

    hr_data = {
        "skills": skills,
        "experience": experience,
        "education": education,
        "location": location,
        "keywords": keywords
    }

    # Create data folder if not exists
    os.makedirs("data", exist_ok=True)

    # Save JSON
    with open("data/hr_requirements.json", "w") as f:
        json.dump(hr_data, f, indent=4)

    st.success("✅ HR Requirements Saved Successfully!")