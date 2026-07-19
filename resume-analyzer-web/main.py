from fastapi import FastAPI, File, UploadFile, Form
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
import uvicorn
from pypdf import PdfReader
from google import genai
from google.genai import types
import json
import io
import re

# 👇 PASTE YOUR API KEY HERE 👇
my_api_key = "AQ.Ab8RN6ImgNUK6bNC32eq-_7ApUnyNW1qB9WLks8SkIkgChD6dQ"

client = genai.Client(api_key=my_api_key)
app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/", response_class=HTMLResponse)
async def serve_frontend():
    with open("static/index.html", "r", encoding="utf-8") as f:
        return f.read()

@app.post("/api/analyze")
async def analyze_resume(
    resume: UploadFile = File(...),
    jd_text: str = Form(...),
    company_name: str = Form(default="Not provided")
):
    try:
        pdf_bytes = await resume.read()
        reader = PdfReader(io.BytesIO(pdf_bytes))
        resume_text = "".join([page.extract_text() for page in reader.pages if page.extract_text()])

        if not resume_text.strip():
            return {"error": "Could not extract text from the PDF."}

        prompt = f"""
        You are an expert Technical Recruiter and a strict ATS (Applicant Tracking System).
        Analyze the provided resume against the job description.
        
        Resume: {resume_text}
        Job Description: {jd_text}
        Target Company: {company_name}
        
        You MUST respond with a valid JSON object containing EXACTLY these keys:
        {{
            "ats_score": (integer between 0 and 100),
            "matched_keywords": ["keyword1", "keyword2", ...],
            "missing_keywords": ["keyword1", "keyword2", ...],
            "skill_gap": (string, markdown formatted bulleted list of missing or weak skills),
            "suggestions": (string, markdown formatted actionable advice to improve the resume overall),
            "cover_letter": (string, a highly professional, well-structured cover letter),
            "interview_prep": (string or null. IF Target Company is provided and is NOT 'Not provided', first provide a 2-3 sentence overview of the company details and culture based on your knowledge, followed by 4-5 interview questions specifically tailored to them and the JD. IF Target Company is 'Not provided', return null),
            "line_by_line_review": [
                {{
                    "section": (string),
                    "excerpt": (string),
                    "impact": (string, "Positive", "Negative", or "Neutral"),
                    "feedback": (string),
                    "suggested_rewrites": [(string), (string)]
                }}
            ]
        }}
        
        CRITICAL INSTRUCTION:
        1. Ensure the response contains isolated lists of matched and missing keywords.
        2. Output raw JSON only. Do not wrap in markdown formatting blocks.
        """

        response = client.models.generate_content(
            model='gemini-3.1-flash-lite',     
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                max_output_tokens=2500, 
            )
        )

        raw_response = response.text.strip()
        
        # Advanced Regex to extract only the JSON object, ignoring all other text
        json_match = re.search(r'\{.*\}', raw_response, re.DOTALL)
        
        if not json_match:
            return {"error": "Critical parse failure: No JSON object found in the AI response."}
            
        clean_json = json_match.group(0)
        data = json.loads(clean_json)
        
        return data

    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)