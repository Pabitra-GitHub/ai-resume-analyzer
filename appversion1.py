import gradio as gr
from google import genai
from pypdf import PdfReader
import os

# Configure your API Key using the new SDK
client = genai.Client(api_key="AQ.Ab8RN6ImgNUK6bNC32eq-_7ApUnyNW1qB9WLks8SkIkgChD6dQ")

def extract_text(pdf_file):
    if pdf_file is None:
        return ""
    reader = PdfReader(pdf_file.name)
    text = ""
    for page in reader.pages:
        text += page.extract_text()
    return text

def analyze_resume(pdf_file, jd_text):
    if not pdf_file or not jd_text.strip():
        return "Please upload a resume and provide a job description."
        
    resume_text = extract_text(pdf_file)
    
    prompt = f"""
    Analyze the resume against the job description.
    1. Provide an ATS score (0-100).
    2. List missing skills (Skill Gap Analysis).
    3. Provide actionable suggestions to improve the resume.
    4. Suggest potential job titles or industries based on the profile.
    
    Resume: {resume_text}
    Job Description: {jd_text}
    """
    
    try:
        # Updated to use the new google.genai syntax
        response = client.models.generate_content(
            model='gemini-3.1-flash-lite',
            contents=prompt
        )
        return response.text
    except Exception as e:
        return f"Error connecting to Gemini API: {str(e)}"

# Define the Gradio Interface
interface = gr.Interface(
    fn=analyze_resume,
    inputs=[
        gr.File(label="Upload your Resume (PDF)", file_types=[".pdf"]),
        gr.Textbox(label="Paste the Job Description", lines=5)
    ],
    outputs=gr.Markdown(label="Analysis Results"),
    title="AI Resume Analyzer",
    description="Upload your PDF resume and a target job description to get an ATS score, skill gap analysis, and tailored recommendations."
)

if __name__ == "__main__":
    interface.launch()