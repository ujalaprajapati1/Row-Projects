import streamlit as st
import pandas as pd
import plotly.express as px
import os

from utils.pdf_reader import extract_text_from_pdf

from utils.extractor import (
    extract_skills
)

from utils.matcher import calculate_matching_score

st.title("📊 Analytics Dashboard")

resume_folder = "resumes"

files = os.listdir(resume_folder)

candidate_data = []

if files:

    for file in files:

        file_path = os.path.join(resume_folder, file)

        # Resume text
        text = extract_text_from_pdf(file_path)

        # Skills
        skills = extract_skills(text)

        # Score
        score, matched_skills, experience = calculate_matching_score(
            skills,
            text
        )

        # Status
        status = "Shortlisted"

        if score < 50:
            status = "Rejected"

        candidate_data.append({
            "Resume": file,
            "Skills": skills,
            "Score": score,
            "Experience": experience,
            "Status": status
        })

    # DataFrame
    df = pd.DataFrame(candidate_data)

    # =========================
    # TOP METRICS
    # =========================

    total_candidates = len(df)

    shortlisted = len(
        df[df["Status"] == "Shortlisted"]
    )

    rejected = len(
        df[df["Status"] == "Rejected"]
    )

    avg_score = round(df["Score"].mean(), 2)

    col1, col2, col3, col4 = st.columns(4)

    col1.metric("Total Candidates", total_candidates)
    col2.metric("Shortlisted", shortlisted)
    col3.metric("Rejected", rejected)
    col4.metric("Average Score", avg_score)

    st.divider()

    # =========================
    # SCORE DISTRIBUTION
    # =========================

    st.subheader("📈 Candidate Scores")

    fig_score = px.bar(
        df,
        x="Resume",
        y="Score"
    )

    st.plotly_chart(fig_score, use_container_width=True)

    # =========================
    # EXPERIENCE CHART
    # =========================

    st.subheader("💼 Experience Distribution")

    fig_exp = px.histogram(
        df,
        x="Experience"
    )

    st.plotly_chart(fig_exp, use_container_width=True)

    # =========================
    # TOP SKILLS
    # =========================

    all_skills = []

    for skills in df["Skills"]:
        all_skills.extend(skills)

    skill_df = pd.DataFrame(
        pd.Series(all_skills).value_counts()
    ).reset_index()

    skill_df.columns = ["Skill", "Count"]

    st.subheader("🛠 Top Skills")

    fig_skills = px.pie(
        skill_df,
        names="Skill",
        values="Count"
    )

    st.plotly_chart(fig_skills, use_container_width=True)

else:
    st.warning("No resumes uploaded")