import streamlit as st
import cv2
import numpy as np
import winsound

# Title
st.title("OpenCV Image Converter")

# Upload File
uploaded_file = st.file_uploader(
    "Upload an Image",
    type=['jpg', 'jpeg', 'bmp', 'png']
)

# Select Output Format
format_choice = st.selectbox(
    "Choose Output Format",
    ['jpg', 'jpeg', 'bmp', 'png']
)

# Check Upload
if uploaded_file is not None:

    # Convert uploaded file to bytes
    file_bytes = np.asarray(
        bytearray(uploaded_file.read()),
        dtype=np.uint8
    )

    # Read image using OpenCV
    image = cv2.imdecode(file_bytes, 1)

    # Show Image
    st.image(
        cv2.cvtColor(image, cv2.COLOR_BGR2RGB),
        caption="Uploaded Image"
    )

    # Convert Button
    if st.button("Convert Image"):

        # Encode Image
        success, encoded_image = cv2.imencode(
            f".{format_choice}",
            image
        )

        if success:

            # Beep Sound
            winsound.Beep(1000, 1000)

            st.success("Image Converted Successfully!")

            # Download Button
            st.download_button(
                label="Download Image",
                data=encoded_image.tobytes(),
                file_name=f"converted_image.{format_choice}",
                mime=f"image/{format_choice}"
            )
