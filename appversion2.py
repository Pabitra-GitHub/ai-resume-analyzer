import gradio as gr
from google import genai
from google.genai import types
from pypdf import PdfReader
import json

# 👇 YAHAN APNI NAYI API KEY PASTE KAREIN 👇
my_api_key = "AQ.Ab8RN6ImgNUK6bNC32eq-_7ApUnyNW1qB9WLks8SkIkgChD6dQ"

# 1. NEW GEMINI SDK CLIENT INITIALIZATION
client = genai.Client(api_key=my_api_key)


def extract_text(pdf_file):
    if pdf_file is None:
        return ""
    try:
        reader = PdfReader(pdf_file.name)
        text = "".join([page.extract_text() for page in reader.pages])
        return text
    except Exception as e:
        print(f"PDF Error: {e}")
        return ""


def analyze_resume(pdf_file, jd_text, company_name):
    print("\n--- NEW ANALYSIS STARTED ---")
    if not pdf_file or not jd_text.strip():
        return (
            0,
            "⚠️ Please upload a resume and provide a job description.",
            "",
            "",
            "",
            "",
        )

    print("1. Extracting text from PDF...")
    resume_text = extract_text(pdf_file)

    if not resume_text:
        return 0, "Error: Could not read text from the PDF.", "", "", "", ""

    print("2. Connecting to Gemini API (Please wait)...")

    target_company = company_name.strip() if company_name.strip() else "Not provided"

    prompt = f"""
    You are an expert Technical Recruiter and a strict ATS (Applicant Tracking System).
    Analyze the provided resume against the job description.
    
    Resume: {resume_text}
    Job Description: {jd_text}
    Target Company: {target_company}
    
    You MUST respond with a valid JSON object containing EXACTLY these keys:
    {{
        "ats_score": (integer between 0 and 100),
        "skill_gap": (string, markdown formatted bulleted list of missing or weak skills),
        "suggestions": (string, markdown formatted actionable advice to improve the resume overall),
        "cover_letter": (string, a highly professional, well-structured cover letter bridging the candidate's experience to the JD. Ensure standard formatting with clear paragraphs.),
        "interview_prep": (string, IF Target Company is provided, give 4-5 interview questions specifically tailored to this company's interview culture and the JD. IF Target Company is 'Not provided', return EXACTLY: "⚠️ Company name not provided. Interview preparation skipped."),
        "line_by_line_review": [
            {{
                "section": (string),
                "excerpt": (string, short quote of the line),
                "impact": (string, "Positive", "Negative", or "Neutral"),
                "feedback": (string, short feedback on why this needs fixing),
                "suggested_rewrites": [
                    (string, "Highly enhanced, professional rewrite option 1 with quantifiable metrics if applicable"),
                    (string, "Highly enhanced, professional rewrite option 2 focusing on strong action verbs and direct impact")
                ]
            }}
        ]
    }}
    
    CRITICAL INSTRUCTION: 
    1. For the "line_by_line_review", ONLY provide a review for the 3 to 4 most critical lines that significantly impact the ATS score.
    2. The "suggested_rewrites" MUST be top-tier, highly polished options ready to be copy-pasted into a professional resume. No generic advice.
    3. Ensure the output is raw JSON, without markdown formatting blocks like ```json.
    """

    try:
        # 2. GENERATE CONTENT SYNTAX FOR google.genai
        # You can change the model as needed based on your requirements or API availability.
        response = client.models.generate_content(
            model="gemini-3.1-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                max_output_tokens=2000,
            ),
        )

        print("3. Response received from Gemini! Parsing data...")

        # 🛠️ FIX: JSON CLEANUP FOR RELIABLE PARSING
        raw_response = response.text.strip()
        if raw_response.startswith("```json"):
            raw_response = raw_response[7:]
        elif raw_response.startswith("```"):
            raw_response = raw_response[3:]
        if raw_response.endswith("```"):
            raw_response = raw_response[:-3]

        raw_response = raw_response.strip()

        # Parse the cleaned JSON
        data = json.loads(raw_response)

        line_review_md = ""
        for item in data.get("line_by_line_review", []):
            impact_emoji = (
                "✅"
                if item.get("impact") == "Positive"
                else "❌" if item.get("impact") == "Negative" else "➖"
            )
            line_review_md += f"### {item.get('section', 'Section')}\n"
            line_review_md += f"> *\"{item.get('excerpt', '')}\"*\n\n"
            line_review_md += (
                f"**Impact:** {impact_emoji} {item.get('impact', 'Neutral')}\n\n"
            )
            line_review_md += f"**Feedback & Fix:** {item.get('feedback', '')}\n\n"

            rewrites = item.get("suggested_rewrites", [])
            if len(rewrites) >= 2:
                line_review_md += f"**✨ Pro-Level Suggested Rewrites:**\n"
                line_review_md += f"1. {rewrites[0]}\n"
                line_review_md += f"2. {rewrites[1]}\n\n"

            line_review_md += "---\n"

        if not line_review_md:
            line_review_md = "No detailed review generated."

        print("4. Successfully finished analysis!\n")
        return (
            data.get("ats_score", 0),
            data.get("skill_gap", "No data"),
            data.get("suggestions", "No data"),
            data.get("cover_letter", "No data"),
            data.get("interview_prep", "No data"),
            line_review_md,
        )

    except json.JSONDecodeError as e:
        print(f"JSON Error: {e}")
        print(f"Raw Output: {response.text}")
        return (
            0,
            "Error: The model did not return valid JSON. Please try again.",
            "",
            "",
            "",
            "Data parsing error.",
        )
    except Exception as e:
        print(f"API Error: {e}")
        return 0, f"Error connecting to Gemini API: {str(e)}", "", "", "", ""


# 3. GRADIO BLOCKS INTERFACE
with gr.Blocks() as interface:
    gr.Markdown("# 🚀 Advanced AI Resume Analyzer & Career Coach")
    gr.Markdown(
        "Upload your resume and the target job description to get a fast ATS analysis."
    )

    with gr.Row():
        with gr.Column(scale=1):
            resume_input = gr.File(label="Upload Resume (PDF)", file_types=[".pdf"])
            jd_input = gr.Textbox(
                label="Job Description",
                lines=8,
                placeholder="Paste the job description here...",
            )
            company_input = gr.Textbox(
                label="Target Company Name (Optional)",
                placeholder="E.g., Google, Amazon... (Leave blank to skip interview prep)",
            )

            analyze_btn = gr.Button("🔍 Analyze Profile", variant="primary")

        with gr.Column(scale=2):
            with gr.Tabs():
                with gr.TabItem("📊 ATS Analysis"):
                    with gr.Row():
                        score_output = gr.Number(
                            label="Overall ATS Match Score (%)", interactive=False
                        )
                    with gr.Row():
                        with gr.Column():
                            gr.Markdown("### 🚩 Skill Gap Analysis")
                            gap_output = gr.Markdown()
                        with gr.Column():
                            gr.Markdown("### 💡 High-Level Suggestions")
                            suggestions_output = gr.Markdown()

                with gr.TabItem("🔬 Top Critical Lines Review"):
                    gr.Markdown("### Deep Dive Feedback (Top 3-4 Impacts)")
                    gr.Markdown(
                        "A detailed breakdown of the most important lines affecting your score with **ready-to-use professional rewrites**."
                    )
                    line_review_output = gr.Markdown()

                with gr.TabItem("📝 Auto-Cover Letter"):
                    # FIX: Removed 'show_copy_button=True' to prevent compatibility issues
                    cover_letter_output = gr.Textbox(
                        label="Tailored Cover Letter Draft", lines=22, interactive=True
                    )

                with gr.TabItem("🎯 Interview Prep"):
                    gr.Markdown("### Anticipated Interview Questions")
                    interview_output = gr.Markdown()

    analyze_btn.click(
        fn=analyze_resume,
        inputs=[resume_input, jd_input, company_input],
        outputs=[
            score_output,
            gap_output,
            suggestions_output,
            cover_letter_output,
            interview_output,
            line_review_output,
        ],
    )

if __name__ == "__main__":
    interface.launch(theme=gr.themes.Soft())
