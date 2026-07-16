🚀 Advanced AI Resume Analyzer & Career Coach
An intelligent, high-speed ATS (Applicant Tracking System) simulator and career coaching tool built with Python, Gradio, and Google's Gemini 3.5 Flash.

This application takes a candidate's PDF resume and a target Job Description (JD), and provides a comprehensive, actionable analysis to help job seekers land their dream roles. It also includes company-specific interview preparation and ready-to-use resume rewrites.

✨ Features
📊 ATS Scoring: Get an overall match percentage based on strict ATS simulation.

🚩 Skill Gap Analysis: Quickly identify missing or weak skills compared to the JD.

🔬 Critical Line-by-Line Review: Analyzes the 5-7 most critical lines in your resume affecting your score and provides two highly-enhanced, pro-level rewrite options for easy copy-pasting.

📝 Auto-Cover Letter Generator: Generates a highly professional, well-structured cover letter tailored specifically to the JD and your experience.

🎯 Targeted Interview Prep: Enter a target company name (e.g., Google, Amazon) to generate customized interview questions based on the company culture and the job description.

⚡ Blazing Fast: Powered by gemini-3.5-flash for high-speed, deeply reasoned analysis.

🛠️ Tech Stack
Language: Python 3.x

UI Framework: Gradio 6.0+

AI Model: Google Gemini API (google-genai SDK)

PDF Parsing: pypdf

💻 Installation & Setup
Follow these steps to run the project on your local machine.

1. Clone the repository
Bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git
cd YOUR_REPOSITORY_NAME
(Note: Replace YOUR_USERNAME and YOUR_REPOSITORY_NAME with your actual GitHub details).

2. Create and activate a Virtual Environment
It is recommended to use a virtual environment to manage dependencies.

Windows:

Bash
python -m venv venv
venv\Scripts\activate
Mac/Linux:

Bash
python3 -m venv venv
source venv/bin/activate
3. Install Requirements
Install all the necessary Python packages using the requirements.txt file:

Bash
pip install -r requirements.txt
4. Setup your Gemini API Key
You need a free Google Gemini API key to run the AI engine.

Get your API key from Google AI Studio.

Open appversion2.py (or whatever your main script is named).

Find the my_api_key variable at the top of the file and paste your key:

Python
my_api_key = "YOUR_ACTUAL_API_KEY_HERE"
⚠️ SECURITY WARNING: NEVER upload your real API key to GitHub. If you are pushing your code to a public repository, make sure to remove your key from the code first, or use environment variables (.env).

5. Run the Application
Start the Gradio web server:

Bash
python appversion2.py
The terminal will provide a local URL (usually [http://127.0.0.1:7860](http://127.0.0.1:7860)). Click the link to open the app in your web browser!

🎯 How to Use
Upload your resume in .pdf format.

Paste the full Job Description into the text box.

(Optional) Enter the name of the Target Company to get customized interview questions.

Click "🔍 Analyze Profile" and wait ~15-30 seconds for the AI to process the data.

Browse the tabs to view your ATS Score, Skill Gaps, Cover Letter, and Line-by-Line rewrites.

🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page if you want to contribute.