import streamlit as st


# PAGE CONFIG


st.set_page_config(
    page_title="AI Resume Screening System",
    page_icon="📄",
    layout="wide",
    initial_sidebar_state="expanded"
)


# LOAD CSS


def load_css():

    with open("assets/style.css") as f:

        st.markdown(
            f"<style>{f.read()}</style>",
            unsafe_allow_html=True
        )

load_css()


# HERO SECTION


st.markdown("""
<div class="main-title">
🚀 AI Resume Screening System
</div>

<div class="subtitle">
Smart AI Powered ATS Platform For HR Teams
</div>
""", unsafe_allow_html=True)


# TOP METRICS


col1, col2, col3, col4 = st.columns(4)

with col1:
    st.markdown("""
    <div class="metric-card">
    <h2>500+</h2>
    <p>Resumes Processed</p>
    </div>
    """, unsafe_allow_html=True)

with col2:
    st.markdown("""
    <div class="metric-card">
    <h2>95%</h2>
    <p>Accuracy</p>
    </div>
    """, unsafe_allow_html=True)

with col3:
    st.markdown("""
    <div class="metric-card">
    <h2>10x</h2>
    <p>Faster Hiring</p>
    </div>
    """, unsafe_allow_html=True)

with col4:
    st.markdown("""
    <div class="metric-card">
    <h2>24/7</h2>
    <p>AI Screening</p>
    </div>
    """, unsafe_allow_html=True)

st.write("")


# FEATURE SECTION


col1, col2, col3 = st.columns(3)

with col1:

    st.markdown("""
    <div class="card">
    <h3>📤 Bulk Resume Upload</h3>
    <p>
    Upload hundreds of resumes together.
    </p>
    </div>
    """, unsafe_allow_html=True)

with col2:

    st.markdown("""
    <div class="card">
    <h3>🎯 Smart ATS Matching</h3>
    <p>
    AI automatically ranks best candidates.
    </p>
    </div>
    """, unsafe_allow_html=True)

with col3:

    st.markdown("""
    <div class="card">
    <h3>📊 Analytics Dashboard</h3>
    <p>
    Visual hiring insights & reports.
    </p>
    </div>
    """, unsafe_allow_html=True)

st.write("")


# BOTTOM SECTION


st.markdown("""
<div class="card">
<h2>🔥 Why HR Teams Love This Platform?</h2>

<ul>
<li>⚡ Fast Resume Screening</li>
<li>🤖 AI Based Candidate Ranking</li>
<li>📈 Advanced Hiring Analytics</li>
<li>📄 Resume Preview & Export</li>
<li>🛡 Duplicate Resume Detection</li>
<li>🎯 JD Based Smart Matching</li>
</ul>

</div>
""", unsafe_allow_html=True)