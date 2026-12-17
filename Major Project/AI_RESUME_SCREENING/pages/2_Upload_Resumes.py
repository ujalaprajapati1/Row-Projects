import streamlit as st
import os
import re

from utils.pdf_reader import extract_text_from_pdf
from utils.extractor import (
    extract_email,
    extract_phone
)

# =========================
# CONFIG
# =========================

UPLOAD_FOLDER = "resumes"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

st.title("📤 Upload Resumes")

st.write("Upload multiple PDF resumes")

# =========================
# FILE UPLOADER
# =========================

uploaded_files = st.file_uploader(
    "Choose Resume PDFs",
    type=["pdf"],
    accept_multiple_files=True
)

# =========================
# EXISTING DATA
# =========================

existing_emails = []
existing_phones = []

existing_files = os.listdir(UPLOAD_FOLDER)

for existing_file in existing_files:

    existing_path = os.path.join(
        UPLOAD_FOLDER,
        existing_file
    )

    try:

        text = extract_text_from_pdf(existing_path)

        email = extract_email(text)
        phone = extract_phone(text)

        existing_emails.append(email)
        existing_phones.append(phone)

    except Exception as e:

        st.warning(
            f"Could not read {existing_file}"
        )

# =========================
# PROCESS UPLOADS
# =========================

if uploaded_files:

    uploaded_count = 0
    duplicate_count = 0

    for file in uploaded_files:

        try:

            # =========================
            # CLEAN FILE NAME
            # =========================

            clean_name = re.sub(
                r'[^a-zA-Z0-9_.-]',
                '_',
                file.name
            )

            save_path = os.path.join(
                UPLOAD_FOLDER,
                clean_name
            )

            # =========================
            # SAVE FILE
            # =========================

            with open(save_path, "wb") as f:

                f.write(file.getbuffer())

            # =========================
            # EXTRACT DETAILS
            # =========================

            text = extract_text_from_pdf(save_path)

            email = extract_email(text)
            phone = extract_phone(text)

            # =========================
            # DUPLICATE CHECK
            # =========================

            is_duplicate = False

            if email != "Not Found":

                if email in existing_emails:
                    is_duplicate = True

            if phone != "Not Found":

                if phone in existing_phones:
                    is_duplicate = True

            # =========================
            # REMOVE DUPLICATES
            # =========================

            if is_duplicate:

                os.remove(save_path)

                duplicate_count += 1

            else:

                existing_emails.append(email)
                existing_phones.append(phone)

                uploaded_count += 1

        except Exception as e:

            st.error(
                f"Error processing {file.name}"
            )

    # =========================
    # SUCCESS MESSAGES
    # =========================

    st.success(
        f"✅ {uploaded_count} New Resumes Uploaded"
    )

    if duplicate_count > 0:

        st.warning(
            f"⚠️ {duplicate_count} Duplicate Resumes Removed"
        )

# =========================
# SHOW FILES
# =========================

st.subheader("📁 Uploaded Resumes")

files = os.listdir(UPLOAD_FOLDER)

if files:

    for file in files:

        st.write(f"📄 {file}")

else:

    st.info("No resumes uploaded yet")