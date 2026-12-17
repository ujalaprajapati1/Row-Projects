import streamlit as st
import pandas as pd
import plotly.express as px

# =========================
# HERO SECTION
# =========================

st.markdown("""
<div class="main-title">
AI Resume Screening System
</div>

<div class="subtitle">
Next Generation AI Powered Hiring Platform
</div>
""", unsafe_allow_html=True)

st.write("")

# =========================
# TOP METRICS
# =========================

col1, col2, col3, col4 = st.columns(4)

with col1:
    st.markdown("""
    <div class="metric-card">
    <h1>120+</h1>
    <p>Total Candidates</p>
    </div>
    """, unsafe_allow_html=True)

with col2:
    st.markdown("""
    <div class="metric-card">
    <h1>75</h1>
    <p>Shortlisted</p>
    </div>
    """, unsafe_allow_html=True)

with col3:
    st.markdown("""
    <div class="metric-card">
    <h1>45</h1>
    <p>Rejected</p>
    </div>
    """, unsafe_allow_html=True)

with col4:
    st.markdown("""
    <div class="metric-card">
    <h1>95%</h1>
    <p>Matching Accuracy</p>
    </div>
    """, unsafe_allow_html=True)

st.write("")

# =========================
# AI WORKFLOW
# =========================

st.markdown("""
<div class="card">

<h2>AI Recruitment Workflow</h2>

<br>

1️⃣ Upload Resumes  
2️⃣ AI Extracts Candidate Data  
3️⃣ Smart ATS Matching  
4️⃣ Resume Ranking  
5️⃣ Auto Shortlisting  
6️⃣ Analytics & Export  

</div>
""", unsafe_allow_html=True)

st.write("")

# =========================
# CHARTS SECTION
# =========================

col1, col2 = st.columns(2)

# Hiring Funnel Chart

with col1:

    funnel_data = pd.DataFrame({
        "Stage": [
            "Applied",
            "Screened",
            "Interview",
            "Shortlisted"
        ],
        "Candidates": [120, 90, 60, 35]
    })

    fig = px.funnel(
        funnel_data,
        x="Candidates",
        y="Stage"
    )

    st.plotly_chart(
        fig,
        use_container_width=True
    )

# Skill Chart

with col2:

    skill_data = pd.DataFrame({
        "Skill": [
            "Python",
            "SQL",
            "ML",
            "Java",
            "React"
        ],
        "Count": [80, 65, 55, 40, 35]
    })

    fig2 = px.bar(
        skill_data,
        x="Skill",
        y="Count"
    )

    st.plotly_chart(
        fig2,
        use_container_width=True
    )

# =========================
# FEATURES SECTION
# =========================

st.markdown("""
<div class="card">

<h2>Platform Features</h2>

<br>

✅ Bulk Resume Upload  
✅ AI Resume Parsing  
✅ ATS Score Matching  
✅ Duplicate Detection  
✅ Resume Preview  
✅ JD Matching  
✅ Smart Filtering  
✅ Analytics Dashboard  
✅ CSV Export  

</div>
""", unsafe_allow_html=True)

st.write("")

# =========================
# RECENT ACTIVITY
# =========================

st.markdown("""
<div class="card">

<h2>Recent Activity</h2>

<br>

🟢 15 New Resumes Uploaded  
🟢 8 Candidates Shortlisted  
🟢 JD Matching Completed  
🟢 Analytics Report Generated  

</div>
""", unsafe_allow_html=True)

st.write("")

# =========================
# FOOTER
# =========================

st.markdown("""
<center>

<h3>
Built with ❤️ using Python & Streamlit
</h3>

</center>
""", unsafe_allow_html=True)