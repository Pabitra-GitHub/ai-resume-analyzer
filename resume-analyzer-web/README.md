Smart Resume Coach
A modern, AI-powered resume analysis and interview preparation tool built with FastAPI, Google Gemini AI, and a stunning VisionOS-inspired liquid glass UI.

✨ Features
ATS Score Analysis: Get an instant match score between your resume and job description

Keyword Matching: See which keywords are found and which are missing

Skill Gap Identification: Learn what skills you need to develop

Line-by-Line Resume Fixes: Detailed section-by-section improvement suggestions with formal and professional rewrite options

AI-Generated Cover Letter: Beautiful, personalized cover letters in simple language

Interview Preparation: Multi-round interview guide (Aptitude, Technical, HR) with company-specific questions

Infinite Questions: Generate unlimited interview questions on demand

Document Validation: Automatically checks if uploaded file is actually a resume

Stunning UI: Apple VisionOS-inspired liquid glass design with smooth animations

📋 Prerequisites
Python 3.9 or higher (Download Python)

Google Gemini API Key (Get API Key)

Visual Studio Code (Download VS Code)

🛠️ Complete Setup Guide (Windows)
Step 1: Install Python
Go to python.org/downloads

Download the latest Python version (3.9+)

Run the installer

IMPORTANT: Check ✅ "Add Python to PATH" during installation

Click "Install Now"

Step 2: Install Visual Studio Code
Go to code.visualstudio.com

Download and run the VS Code installer

Follow the installation wizard

Launch VS Code after installation

Step 3: Install VS Code Extensions
Open VS Code

Click on the Extensions icon in the left sidebar (or press Ctrl+Shift+X)

Search and install these extensions:

Python (by Microsoft)

Pylance (by Microsoft)

Python Debugger (by Microsoft)

Step 4: Clone or Download the Project
Create a new folder on your computer (e.g., C:\Users\YourName\smart-resume-coach)

Create the following folder structure:

text
smart-resume-coach/
├── main.py
├── static/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── README.md
Copy the code files (main.py, index.html, style.css, script.js) into their respective locations

Step 5: Set Up Virtual Environment
Open VS Code

Go to File → Open Folder and select your smart-resume-coach folder

Open the integrated terminal: Terminal → New Terminal (or press `Ctrl+``)

Run these commands:

bash
# Create virtual environment
python -m venv venv

# Activate virtual environment (Windows)
venv\Scripts\activate

# Activate virtual environment (Mac/Linux)
# source venv/bin/activate
You should see (venv) appear in your terminal, indicating the virtual environment is active.

Step 6: Install Dependencies
Create a requirements.txt file in your project root with:

text
fastapi
uvicorn
pypdf
google-genai
python-multipart
Then install with:

bash
pip install -r requirements.txt
Or install each package individually:

bash
pip install fastapi uvicorn pypdf google-genai python-multipart
Step 7: Add Your API Key
Open main.py in VS Code

Find this line:

python
my_api_key = "YOUR_API_KEY_HERE"
Replace YOUR_API_KEY_HERE with your actual Google Gemini API key from aistudio.google.com/apikey

🚀 Running the Application
Make sure your virtual environment is activated ((venv) should show in terminal)

In the VS Code terminal, run:

bash
uvicorn main:app --reload
Wait for the server to start. You'll see:

text
INFO:     Uvicorn running on http://127.0.0.1:8000
Open your browser and go to: http://127.0.0.1:8000

Upload your resume PDF, paste the job description, optionally add company name, and click Analyze Resume!

📁 Project Structure
text
smart-resume-coach/
├── main.py              # FastAPI backend with AI logic
├── static/
│   ├── index.html       # Frontend HTML structure
│   ├── style.css        # Apple VisionOS liquid glass styling
│   └── script.js        # Client-side logic and API calls
├── requirements.txt     # Python dependencies
├── venv/                # Virtual environment (auto-created)
└── README.md            # This file
🔧 Troubleshooting
'uvicorn' command not found
Make sure your virtual environment is activated

Run: pip install uvicorn

'No module named pypdf'
Run: pip install pypdf

API key error
Check that your API key is correctly pasted in main.py

Ensure no extra spaces or quotes around the key

Port 8000 already in use
Close any other applications using port 8000

Or change the port in main.py:

python
uvicorn.run("main:app", host="127.0.0.1", port=8001, reload=True)
Resume upload fails
Only PDF files are accepted

Ensure the PDF contains extractable text (not scanned images)

🎨 UI Highlights
Liquid Glass Background: Animated, floating blobs with frosted glass effect

Apple-Style Buttons: Smooth hover animations and modern design

Tabbed Dashboard: Organized results in ATS, Fixes, Cover Letter, and Interview tabs

Responsive Design: Works on desktop and tablet screens

Dark Theme: Optimized for readability with high contrast

📝 Usage Tips
For best results: Use a detailed job description

Company name: Provide company name for interview preparation questions

Resume format: Use clean, text-based PDFs (avoid image-heavy resumes)

Iterate: Use the "Generate More Questions" button for unlimited interview prep

🔐 Security Notes
Never commit your API key to GitHub or public repositories

Add main.py to .gitignore if you're using version control

Consider using environment variables for production:

python
import os
my_api_key = os.getenv("GEMINI_API_KEY")
📄 License
This project is open source and available for personal and educational use.

🤝 Contributing
Feel free to fork this project, submit issues, or create pull requests for improvements!

📧 Support
If you encounter any issues:

Check the Troubleshooting section

Ensure all dependencies are installed correctly

Verify your API key is valid
