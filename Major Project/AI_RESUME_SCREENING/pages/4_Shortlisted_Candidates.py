import streamlit as st
import os
import pandas as pd
import base64

from utils.pdf_reader import extract_text_from_pdf

from utils.extractor import (
    extract_email,
    extract_phone,
    extract_skills
)

from utils.matcher import calculate_matching_score

# =========================
# PAGE TITLE
# =========================

st.title("🎯 Shortlisted Candidates")

resume_folder = "resumes"

# Create folder if not exists
os.makedirs(resume_folder, exist_ok=True)

files = os.listdir(resume_folder)

candidate_data = []

# =========================
# PROCESS RESUMES
# =========================

if files:

    for file in files:

        try:

            file_path = os.path.join(
                resume_folder,
                file
            )

            # Extract text
            text = extract_text_from_pdf(file_path)

            # Extract details
            email = extract_email(text)

            phone = extract_phone(text)

            skills = extract_skills(text)

            # Matching score
            score, matched_skills, experience = calculate_matching_score(
                skills,
                text
            )

            # Status
            status = "✅ Shortlisted"

            if score < 50:
                status = "❌ Rejected"

            # Save candidate data
            candidate_data.append({

                "Resume": file,

                "Email": email,

                "Phone": phone,

                "Skills": ", ".join(skills),

                "Matched Skills": ", ".join(matched_skills),

                "Experience": experience,

                "Score": score,

                "Status": status,

                "File Path": file_path
            })

        except Exception as e:

            st.error(f"Error processing {file}")

    # =========================
    # CREATE DATAFRAME
    # =========================

    df = pd.DataFrame(candidate_data)

    # =========================
    # FILTER SECTION
    # =========================

    st.sidebar.header("🔍 Filter Candidates")

    # Search skill
    skill_search = st.sidebar.text_input(
        "Search Skill"
    )

    # Minimum score
    min_score = st.sidebar.slider(
        "Minimum Score",
        0,
        100,
        50
    )

    # Status filter
    status_filter = st.sidebar.selectbox(
        "Select Status",
        [
            "All",
            "✅ Shortlisted",
            "❌ Rejected"
        ]
    )

    # Experience filter
    min_exp = st.sidebar.slider(
        "Minimum Experience",
        0,
        10,
        0
    )

    # =========================
    # APPLY FILTERS
    # =========================

    if skill_search:

        df = df[
            df["Skills"].str.contains(
                skill_search,
                case=False,
                na=False
            )
        ]

    # Score filter
    df = df[df["Score"] >= min_score]

    # Experience filter
    df = df[df["Experience"] >= min_exp]

    # Status filter
    if status_filter != "All":

        df = df[
            df["Status"] == status_filter
        ]

    # Sort by score
    df = df.sort_values(
        by="Score",
        ascending=False
    )

    # =========================
    # SAVE CSV
    # =========================

    os.makedirs("data", exist_ok=True)

    df.to_csv(
        "data/shortlisted_candidates.csv",
        index=False
    )

    # =========================
    # SHOW DATAFRAME
    # =========================

    st.dataframe(
        df,
        use_container_width=True
    )

    # =========================
    # RESUME PREVIEW
    # =========================

    st.subheader("📄 Resume Preview & Download")

    for index, row in df.iterrows():

        with st.expander(
            f"📄 {row['Resume']}"
        ):

            st.write(
                f"📧 Email: {row['Email']}"
            )

            st.write(
                f"📱 Phone: {row['Phone']}"
            )

            st.write(
                f"🛠 Skills: {row['Skills']}"
            )

            st.write(
                f"🎯 Score: {row['Score']}"
            )

            try:

                # Read PDF
                with open(
                    row["File Path"],
                    "rb"
                ) as pdf_file:

                    PDFbyte = pdf_file.read()

                # Download button
                st.download_button(
                    label="⬇ Download Resume",
                    data=PDFbyte,
                    file_name=row["Resume"],
                    mime="application/pdf"
                )

                # PDF Preview
                base64_pdf = base64.b64encode(
                    PDFbyte
                ).decode("utf-8")

                pdf_display = f"""
                <iframe
                    src="data:application/pdf;base64,{base64_pdf}"
                    width="100%"
                    height="500"
                    type="application/pdf">
                </iframe>
                """

                st.markdown(
                    pdf_display,
                    unsafe_allow_html=True
                )

            except Exception as e:

                st.warning(
                    "Preview not available"
                )

    # =========================
    # DOWNLOAD CSV
    # =========================

    csv = df.to_csv(
        index=False
    ).encode("utf-8")

    st.download_button(
        "⬇ Download CSV",
        csv,
        "filtered_candidates.csv",
        "text/csv"
    )

else:

    st.warning(
        "No resumes uploaded"
    )