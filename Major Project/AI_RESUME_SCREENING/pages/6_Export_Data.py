import streamlit as st
import pandas as pd
import os

st.title("📤 Export Candidate Data")

csv_path = "data/shortlisted_candidates.csv"

# =========================
# CHECK FILE EXISTS
# =========================

if os.path.exists(csv_path):

    # Check empty file
    if os.path.getsize(csv_path) == 0:

        st.warning(
            "⚠ CSV file is empty"
        )

        st.info(
            "Go to Shortlisted Candidates page first"
        )

    else:

        try:

            # Read CSV
            df = pd.read_csv(csv_path)

            st.success(
                "✅ Candidate Data Loaded"
            )

            # Show table
            st.dataframe(
                df,
                use_container_width=True
            )

            # Download button
            with open(csv_path, "rb") as file:

                st.download_button(
                    label="⬇ Download CSV",
                    data=file,
                    file_name="shortlisted_candidates.csv",
                    mime="text/csv"
                )

        except Exception as e:

            st.error(
                "Error reading CSV file"
            )

            st.code(str(e))

else:

    st.warning(
        "⚠ CSV file not found"
    )

    st.info(
        "Please generate shortlisted candidates first"
    )