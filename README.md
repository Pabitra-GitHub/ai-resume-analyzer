🚀 Advanced AI Resume Analyzer & Career Coach
This project is an AI-powered tool designed to help candidates optimize their resumes for specific job descriptions. By leveraging the Gemini API and a user-friendly Gradio interface, the application acts as a strict Applicant Tracking System (ATS) and an expert technical recruiter to provide actionable feedback.

📁 Project Structure
This repository contains three main files representing different stages and utilities of the project:

test_models.py: A lightweight utility script used to verify your Gemini API key and list all available models that support content generation. It uses the legacy google.generativeai SDK.

appversion1.py (Missing from initial upload): The initial version of the AI Resume Analyzer. [Add a brief description here of what makes v1 different from v2, such as using older UI components or a different prompting structure].

appversion2.py: The current, advanced version of the application. It utilizes the new google.genai SDK, Gradio 6.0 features, and advanced JSON-structured prompting to deliver a comprehensive dashboard of career advice.

✨ Features (Version 2)
When a user uploads a PDF resume and pastes a Job Description (JD), the app generates:

📊 Overall ATS Match Score: A percentage score indicating how well the resume matches the JD.

🚩 Skill Gap Analysis: A breakdown of missing or weak skills required by the JD.

💡 High-Level Suggestions: Actionable advice to improve the overall structure and content of the resume.

🔬 Line-by-Line Critical Review: A deep dive into the 5-7 most critical lines affecting the ATS score, complete with positive/negative impact assessments and professional, copy-paste-ready rewrite suggestions.

📝 Auto-Cover Letter: A highly professional, tailored cover letter drafting bridging the candidate's experience to the target role.

🎯 Interview Prep: Anticipated interview questions tailored specifically to the target company's culture and the specific job description.

🛠️ Installation & Setup
Prerequisites
Ensure you have Python 3.8+ installed. You will also need a valid Google Gemini API Key.

1. Install Dependencies
Run the following command to install the required Python libraries:

Bash
pip install gradio google-genai pypdf
2. Configure Your API Key
For security reasons, do not hardcode your API key into the script. Set it as an environment variable in your terminal before running the app:

Windows:

DOS
set GEMINI_API_KEY=your_api_key_here
Mac/Linux:


export GEMINI_API_KEY="your_api_key_here"
(Note: You will need to modify appversion2.py to pull this key using import os and os.environ.get("GEMINI_API_KEY") instead of pasting it directly in the code).

💻 Usage
To test your API key and check available models, run:


python test_models.py
To launch the main web application, run:


python appversion2.py
Open the local URL provided in your terminal (usually http://127.0.0.1:7860).

Upload your PDF resume, paste the target Job Description, and optionally enter the Target Company name.

Click "🔍 Analyze Profile" and wait ~15-30 seconds for the AI to generate your personalized career report across the interactive tabs.

🔧 Technologies Used
Python: Core programming language.

Gradio (v6.0+): Framework for building the interactive web UI.

Google Gemini API (google.genai): The underlying Large Language Model providing the analysis and generation.

PyPDF: Used for extracting readable text from uploaded PDF resume files.
