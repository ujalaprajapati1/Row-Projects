from flask import Flask, render_template, request
import os
from utils.parser import extract_text
from utils.analyzer import analyze_resume

app = Flask(__name__)
UPLOAD_FOLDER = "uploads"
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.route("/", methods=["GET", "POST"])
def index():
    result = None
    filename = None
    
    if request.method == "POST":
        file = request.files["resume"]
        
        if file and file.filename.endswith('.pdf'):
            filename = file.filename
            filepath = os.path.join(app.config["UPLOAD_FOLDER"], file.filename)
            file.save(filepath)
            
            text = extract_text(filepath)
            result = analyze_resume(text)
    
    return render_template("index.html", result=result, filename=filename)

if __name__ == "__main__":
    app.run(debug=True)